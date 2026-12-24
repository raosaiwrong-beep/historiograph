import type {
  Claim, Collection, CollectionRecord, Concept, Connection, Controversy, Gap, ID, Project, ProjectData, Publication, Relation, SourceText, StoredFile,
} from '../domain/types';
import { newId, now } from '../domain/util';
import { FOUNDATION_STORES, RECORD_STORES, RESEARCH_STORES, type StorageAdapter, type StoreName, type StoredRecord, type WriteBatch } from './adapter';

export interface AppState {
  ready: boolean;
  persistent: boolean;
  projects: Project[];
  data: ProjectData | null;
}

export type Change =
  | { [C in Collection]: { op: 'put'; in: C; value: CollectionRecord[C] } }[Collection]
  | { op: 'delete'; in: Collection; id: ID };

const LAST_PROJECT = 'last-project';

const emptyData = (project: Project): ProjectData => ({
  project, publications: [], sources: [], annotations: [], claims: [], relations: [], concepts: [], controversies: [], gaps: [], notes: [], ancientSources: [], names: [], cases: [], findings: [], connections: [], tables: [], foundations: [],
});

/**
 * Holds the open project in memory and writes every change through to storage.
 * React subscribes with useSyncExternalStore; nothing here depends on React.
 */
export class Store {
  private listeners = new Set<() => void>();
  private channel: BroadcastChannel | null = null;
  private state: AppState;
  private db: StorageAdapter;

  constructor(db: StorageAdapter) {
    this.db = db;
    this.state = { ready: false, persistent: db.persistent, projects: [], data: null };
    if (db.persistent && typeof BroadcastChannel !== 'undefined') {
      this.channel = new BroadcastChannel('historiograph');
      this.channel.onmessage = () => void this.reload();
    }
  }

  subscribe = (fn: () => void): (() => void) => { this.listeners.add(fn); return () => this.listeners.delete(fn); };
  getState = (): AppState => this.state;
  private set(patch: Partial<AppState>) { this.state = { ...this.state, ...patch }; this.listeners.forEach((l) => l()); }
  private announce() { this.channel?.postMessage('changed'); }

  async init(): Promise<void> {
    const projects = await this.db.all<Project>('projects');
    const last = await this.getSetting<ID>(LAST_PROJECT);
    this.set({ projects: sortProjects(projects) });
    const target = projects.find((p) => p.id === last) ?? this.state.projects[0];
    if (target) await this.openProject(target.id);
    this.set({ ready: true });
  }

  private async load(id: ID): Promise<ProjectData | null> {
    const project = await this.db.get<Project>('projects', id);
    if (!project) return null;
    const lists = await Promise.all(RECORD_STORES.map((s) => this.db.byProject<StoredRecord>(s, id)));
    const data = emptyData(project);
    RECORD_STORES.forEach((s, i) => { (data[s] as StoredRecord[]) = lists[i]!; });
    return data;
  }

  async openProject(id: ID): Promise<void> {
    const data = await this.load(id);
    if (!data) return;
    this.set({ data });
    await this.setSetting(LAST_PROJECT, id);
  }

  /** Another tab changed something: read everything again. */
  private async reload() {
    const projects = sortProjects(await this.db.all<Project>('projects'));
    const id = this.state.data?.project.id;
    this.set({ projects, data: id ? await this.load(id) : null });
  }

  async createProject(input: Pick<Project, 'title' | 'question' | 'description' | 'discipline' | 'modules'>): Promise<Project> {
    const t = now();
    const project: Project = { ...input, id: newId('p'), questions: [], createdAt: t, updatedAt: t };
    await this.db.write({ puts: [{ store: 'projects', value: project }] });
    this.set({ projects: sortProjects([...this.state.projects, project]) });
    await this.openProject(project.id);
    this.announce();
    return project;
  }

  async updateProject(patch: Partial<Project>): Promise<void> {
    const data = this.require();
    const project = { ...data.project, ...patch, id: data.project.id, updatedAt: now() };
    await this.db.write({ puts: [{ store: 'projects', value: project }] });
    this.set({ data: { ...this.require(), project }, projects: sortProjects(this.state.projects.map((p) => (p.id === project.id ? project : p))) });
    this.announce();
  }

  async deleteProject(id: ID): Promise<void> {
    const deletes: WriteBatch['deletes'] = [{ store: 'projects', id }];
    for (const store of [...RECORD_STORES, 'sourceTexts', 'files'] as StoreName[])
      for (const r of await this.db.byProject<StoredRecord>(store, id)) deletes.push({ store, id: r.id });
    await this.db.write({ deletes });
    const projects = this.state.projects.filter((p) => p.id !== id);
    this.set({ projects, data: this.state.data?.project.id === id ? null : this.state.data });
    if (!this.state.data && projects[0]) await this.openProject(projects[0].id);
    this.announce();
  }

  /**
   * Applies changes atomically and returns a function that reverses them.
   * `extra` carries bulky records (texts, files) that are not kept in memory.
   */
  async commit(changes: Change[], extra: WriteBatch = {}): Promise<() => Promise<void>> {
    const before = this.require();
    const inverse: Change[] = [];
    const puts: NonNullable<WriteBatch['puts']> = [];
    const deletes: NonNullable<WriteBatch['deletes']> = [];
    const maps = new Map<Collection, Map<ID, StoredRecord>>();
    const mapFor = (c: Collection) => {
      let m = maps.get(c);
      if (!m) maps.set(c, (m = new Map((before[c] as StoredRecord[]).map((r) => [r.id, r]))));
      return m;
    };
    for (const ch of changes) {
      const m = mapFor(ch.in);
      const id = ch.op === 'put' ? ch.value.id : ch.id;
      const previous = m.get(id);
      if (previous) inverse.unshift({ op: 'put', in: ch.in, value: previous } as Change);
      else if (ch.op === 'put') inverse.unshift({ op: 'delete', in: ch.in, id });
      if (ch.op === 'put') { m.set(id, ch.value); puts.push({ store: ch.in, value: ch.value }); }
      else { m.delete(id); deletes.push({ store: ch.in, id }); }
    }
    // Keep copies of bulky records about to be removed so that undo is complete.
    const extraInverse: WriteBatch = { puts: [], deletes: (extra.puts ?? []).map((p) => ({ store: p.store, id: p.value.id })) };
    for (const d of extra.deletes ?? []) {
      const value = await this.db.get<StoredRecord>(d.store, d.id);
      if (value) extraInverse.puts!.push({ store: d.store, value });
    }
    // Later writes to the same record win, so drop deletes that a put supersedes and vice versa.
    const finalPuts = puts.filter((p, i) => mapFor(p.store as Collection).has(p.value.id) && !puts.slice(i + 1).some((q) => q.store === p.store && q.value.id === p.value.id));
    const finalDeletes = deletes.filter((d) => !mapFor(d.store as Collection).has(d.id));
    await this.db.write({ puts: [...finalPuts, ...(extra.puts ?? [])], deletes: [...finalDeletes, ...(extra.deletes ?? [])] });

    const current = this.require();
    if (current.project.id === before.project.id) {
      const next = { ...current };
      for (const [c, m] of maps) (next[c] as StoredRecord[]) = [...m.values()];
      this.set({ data: next });
    }
    this.announce();
    return async () => { await this.commit(inverse, extraInverse); };
  }

  put<C extends Collection>(collection: C, ...values: CollectionRecord[C][]): Promise<() => Promise<void>> {
    return this.commit(values.map((value) => ({ op: 'put', in: collection, value }) as Change));
  }

  /** Writes a whole project, replacing any project with the same id. */
  async installProject(data: ProjectData, texts: SourceText[], files: StoredFile[] = []): Promise<void> {
    const id = data.project.id;
    if (await this.db.get('projects', id)) {
      const deletes: WriteBatch['deletes'] = [];
      for (const store of [...RECORD_STORES, 'sourceTexts', 'files'] as StoreName[])
        for (const r of await this.db.byProject<StoredRecord>(store, id)) deletes.push({ store, id: r.id });
      await this.db.write({ deletes });
    }
    const puts: WriteBatch['puts'] = [{ store: 'projects', value: data.project }];
    for (const s of RECORD_STORES) for (const value of (data[s] ?? []) as StoredRecord[]) puts.push({ store: s, value });
    for (const value of texts) puts.push({ store: 'sourceTexts', value });
    for (const value of files) puts.push({ store: 'files', value });
    await this.db.write({ puts });
    this.set({ projects: sortProjects([...this.state.projects.filter((p) => p.id !== id), data.project]) });
    await this.openProject(id);
    this.announce();
  }

  sourceText = (id: ID): Promise<SourceText | undefined> => this.db.get('sourceTexts', id);
  sourceTexts = (projectId: ID): Promise<SourceText[]> => this.db.byProject('sourceTexts', projectId);
  file = (id: ID): Promise<StoredFile | undefined> => this.db.get('files', id);
  async getSetting<T>(id: string): Promise<T | undefined> { return (await this.db.get<{ id: ID; value: T }>('settings', id))?.value; }
  setSetting = (id: string, value: unknown): Promise<void> =>
    this.db.write({ puts: [{ store: 'settings', value: { id, value } as StoredRecord }] });

  private require(): ProjectData {
    if (!this.state.data) throw new Error('No project is open.');
    return this.state.data;
  }

  // ---- Referential integrity: removing a record never leaves dangling links ----

  removePublications(ids: ID[]): Promise<() => Promise<void>> {
    const d = this.require();
    const gone = new Set(ids);
    const claims = d.claims.filter((c) => gone.has(c.publicationId));
    const sources = d.sources.filter((s) => gone.has(s.publicationId));
    const goneClaims = new Set(claims.map((c) => c.id));
    const changes: Change[] = [
      ...this.detachClaims(goneClaims),
      ...d.claims.filter((c) => !goneClaims.has(c.id) && c.evidence.some((e) => e.publicationId && gone.has(e.publicationId)))
        .map((c): Change => ({ op: 'put', in: 'claims', value: { ...c, evidence: c.evidence.map((e) => (e.publicationId && gone.has(e.publicationId) ? { ...e, publicationId: undefined } : e)) } })),
      ...d.annotations.filter((a) => gone.has(a.publicationId)).map((a): Change => ({ op: 'delete', in: 'annotations', id: a.id })),
      ...sources.map((s): Change => ({ op: 'delete', in: 'sources', id: s.id })),
      ...this.detachFromSourcesAndNames(goneClaims, gone),
      ...ids.map((id): Change => ({ op: 'delete', in: 'publications', id })),
    ];
    return this.commit(changes, { deletes: sources.flatMap((s) => [{ store: 'sourceTexts' as const, id: s.id }, { store: 'files' as const, id: s.id }]) });
  }

  removeClaims(ids: ID[]): Promise<() => Promise<void>> {
    const gone = new Set(ids);
    return this.commit([...this.detachClaims(gone), ...this.detachFromSourcesAndNames(gone, new Set())]);
  }

  /** Clears references to deleted claims and publications inside original sources and names. */
  private detachFromSourcesAndNames(goneClaims: Set<ID>, gonePubs: Set<ID>): Change[] {
    const d = this.require();
    // Drops `publicationId` and `claimId` values, and entries of `claimIds`, that point at a deleted record.
    const clean = <T>(value: T): T => {
      if (Array.isArray(value)) return value.map(clean) as T;
      if (!value || typeof value !== 'object') return value;
      return Object.fromEntries(Object.entries(value).map(([k, v]) => {
        if (k === 'publicationId' && gonePubs.has(v as ID)) return [k, undefined];
        if (k === 'claimId' && goneClaims.has(v as ID)) return [k, undefined];
        if (k === 'claimIds') return [k, (v as ID[]).filter((id) => !goneClaims.has(id))];
        return [k, clean(v)];
      })) as T;
    };
    const affected = (r: unknown) => { const t = JSON.stringify(r); return [...goneClaims, ...gonePubs].some((id) => t.includes(`"${id}"`)); };
    return [
      ...d.ancientSources.filter(affected).map((v): Change => ({ op: 'put', in: 'ancientSources', value: clean(v) })),
      ...d.names.filter(affected).map((v): Change => ({ op: 'put', in: 'names', value: clean(v) })),
      ...this.detachFromResearch([...goneClaims, ...gonePubs]),
    ];
  }

  /**
   * Clears every reference to deleted records inside cases, findings, connections,
   * comparisons and foundations. A connection that loses one of its two ends is deleted.
   */
  private detachFromResearch(ids: ID[]): Change[] {
    const d = this.require(), gone = new Set(ids);
    const scrub = (v: unknown): unknown => {
      if (Array.isArray(v)) return v.filter((x) => !(typeof x === 'string' && gone.has(x)) && !(x && typeof x === 'object' && gone.has((x as { sourceId?: ID }).sourceId ?? ''))).map(scrub);
      if (!v || typeof v !== 'object') return v;
      return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, typeof x === 'string' && gone.has(x) ? undefined : scrub(x)]));
    };
    const affected = (r: unknown) => { const t = JSON.stringify(r); return ids.some((id) => t.includes(`"${id}"`)); };
    return [...RESEARCH_STORES, ...FOUNDATION_STORES].flatMap((s) => (d[s] as StoredRecord[]).filter((r) => !gone.has(r.id) && affected(r)).map((r): Change => {
      const ends = s === 'connections' ? [(r as Connection).from.id, (r as Connection).to.id] : [];
      return ends.some((e) => gone.has(e)) ? { op: 'delete', in: s, id: r.id } : { op: 'put', in: s, value: scrub(r) } as Change;
    }));
  }

  /** Deletes a case, a finding, a connection, a comparison or a foundation. */
  removeResearch(store: (typeof RESEARCH_STORES | typeof FOUNDATION_STORES)[number], id: ID): Promise<() => Promise<void>> {
    return this.commit([...this.detachFromResearch([id]), { op: 'delete', in: store, id }]);
  }

  removeAncientSource(id: ID): Promise<() => Promise<void>> {
    const d = this.require();
    return this.commit([
      ...d.claims.filter((c) => c.sourceRefs?.some((r) => r.sourceId === id)).map((c): Change => ({ op: 'put', in: 'claims', value: { ...c, sourceRefs: c.sourceRefs!.filter((r) => r.sourceId !== id) } })),
      ...d.relations.filter((r) => r.promptedBy?.sourceId === id).map((r): Change => ({ op: 'put', in: 'relations', value: { ...r, promptedBy: undefined } })),
      ...d.names.filter((n) => n.sourceIds.includes(id) || n.roles.some((r) => r.sourceId === id))
        .map((n): Change => ({ op: 'put', in: 'names', value: { ...n, sourceIds: n.sourceIds.filter((x) => x !== id), roles: n.roles.map((r) => (r.sourceId === id ? { ...r, sourceId: undefined } : r)) } })),
      ...this.detachFromResearch([id]),
      { op: 'delete', in: 'ancientSources', id },
    ]);
  }

  removeName(id: ID): Promise<() => Promise<void>> {
    const d = this.require();
    return this.commit([
      ...d.claims.filter((c) => c.nameIds?.includes(id)).map((c): Change => ({ op: 'put', in: 'claims', value: { ...c, nameIds: c.nameIds!.filter((x) => x !== id) } })),
      ...d.names.filter((n) => n.id !== id && n.links.some((l) => l.to === id)).map((n): Change => ({ op: 'put', in: 'names', value: { ...n, links: n.links.filter((l) => l.to !== id) } })),
      ...this.detachFromResearch([id]),
      { op: 'delete', in: 'names', id },
    ]);
  }

  private detachClaims(gone: Set<ID>): Change[] {
    if (!gone.size) return [];
    const d = this.require();
    const keep = (list: ID[]) => list.filter((id) => !gone.has(id));
    const touches = (list: ID[]) => list.some((id) => gone.has(id));
    return [
      ...d.relations.filter((r) => gone.has(r.from) || gone.has(r.to)).map((r): Change => ({ op: 'delete', in: 'relations', id: r.id })),
      ...d.controversies.filter((c) => c.positions.some((p) => touches(p.claimIds)))
        .map((c): Change => ({ op: 'put', in: 'controversies', value: { ...c, positions: c.positions.map((p) => ({ ...p, claimIds: keep(p.claimIds) })) } })),
      ...d.concepts.filter((c) => c.attestations.some((a) => touches(a.claimIds)))
        .map((c): Change => ({ op: 'put', in: 'concepts', value: { ...c, attestations: c.attestations.map((a) => ({ ...a, claimIds: keep(a.claimIds) })) } })),
      ...d.gaps.filter((g) => touches(g.claimIds)).map((g): Change => ({ op: 'put', in: 'gaps', value: { ...g, claimIds: keep(g.claimIds) } })),
      ...[...gone].map((id): Change => ({ op: 'delete', in: 'claims', id })),
    ];
  }

  removeConcept(id: ID): Promise<() => Promise<void>> {
    const d = this.require();
    return this.commit([
      ...d.claims.filter((c) => c.conceptIds.includes(id)).map((c): Change => ({ op: 'put', in: 'claims', value: { ...c, conceptIds: c.conceptIds.filter((x) => x !== id) } })),
      ...this.detachFromResearch([id]),
      { op: 'delete', in: 'concepts', id },
    ]);
  }

  removeSource(id: ID): Promise<() => Promise<void>> {
    const d = this.require();
    return this.commit([
      ...d.annotations.filter((a) => a.anchor.sourceId === id).map((a): Change => ({ op: 'delete', in: 'annotations', id: a.id })),
      ...d.claims.filter((c) => c.anchor?.sourceId === id).map((c): Change => ({ op: 'put', in: 'claims', value: { ...c, anchor: undefined } })),
      { op: 'delete', in: 'sources', id },
    ], { deletes: [{ store: 'sourceTexts', id }, { store: 'files', id }] });
  }
}

const sortProjects = (list: Project[]): Project[] => [...list].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

export type { Claim, Concept, Controversy, Gap, Publication, Relation };
