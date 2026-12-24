import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { BASE_STORES, MemoryAdapter, openStorage } from '../../src/storage/adapter';
import { Store } from '../../src/storage/store';
import { cloneWithNewIds, makeBackup, parseBackup } from '../../src/storage/backup';
import { buildDemo } from '../../src/demo/dataset';
import { openDB } from 'idb';
import type { ProjectData } from '../../src/domain/types';
import { loadEgyptologyProject } from '../../src/demo/egyptology';

const { data, texts } = buildDemo();
let n = 0;

for (const kind of ['IndexedDB', 'memory'] as const) {
  describe(`store on ${kind}`, () => {
    let store: Store;
    const name = () => `t${n}`;
    beforeEach(async () => {
      n++;
      store = new Store(kind === 'memory' ? new MemoryAdapter() : await openStorage(name()));
      await store.init();
      await store.installProject(structuredClone(data), structuredClone(texts));
    });
    const d = () => store.getState().data!;

    it('installs and reads back a whole project', async () => {
      expect(d().claims).toHaveLength(data.claims.length);
      expect(await store.sourceTexts(data.project.id)).toHaveLength(texts.length);
      if (kind === 'IndexedDB') {
        const again = new Store(await openStorage(name()));
        await again.init();
        expect(again.getState().data!.relations).toHaveLength(data.relations.length);
      }
    });
    it('deleting a claim leaves no dangling links, and undo restores everything', async () => {
      const before = structuredClone(d());
      const undo = await store.removeClaims(['dc25', 'dc11']);
      const json = JSON.stringify({ r: d().relations, v: d().controversies, k: d().concepts, g: d().gaps });
      expect(json).not.toMatch(/"dc25"|"dc11"/);
      await undo();
      const sort = (x: { id: string }[]) => [...x].sort((a, b) => a.id.localeCompare(b.id));
      for (const c of ['claims', 'relations', 'controversies', 'concepts', 'gaps'] as const) expect(sort(d()[c])).toEqual(sort(before[c]));
    });
    it('deleting a publication removes its text and undo brings it back', async () => {
      const source = d().sources.find((s) => s.publicationId === 'dbbenn')!;
      const undo = await store.removePublications(['dbbenn']);
      expect(await store.sourceText(source.id)).toBeUndefined();
      expect(d().claims.some((c) => c.publicationId === 'dbbenn')).toBe(false);
      await undo();
      expect((await store.sourceText(source.id))?.pages.length).toBeGreaterThan(0);
    });
    it('deleting a project removes all its records', async () => {
      await store.deleteProject(data.project.id);
      expect(store.getState().data).toBeNull();
      expect(await store.sourceTexts(data.project.id)).toHaveLength(0);
    });
  });
}

describe('project files', () => {
  const json = JSON.stringify(makeBackup(data, texts));
  it('round-trips without loss', () => {
    const b = parseBackup(json);
    expect(b.data.claims).toEqual(data.claims);
    expect(b.sourceTexts).toEqual(texts);
  });
  it('a copy has new ids and consistent links', () => {
    const c = cloneWithNewIds(parseBackup(json));
    const ids = new Set(c.data.claims.map((x) => x.id));
    expect(ids.has('dc25')).toBe(false);
    for (const r of c.data.relations) { expect(ids.has(r.from)).toBe(true); expect(ids.has(r.to)).toBe(true); }
    for (const m of c.data.notes.flatMap((x) => [...x.body.matchAll(/\[\[claim:(\w+)\]\]/g)])) expect(ids.has(m[1]!)).toBe(true);
    expect(c.data.claims[0]!.quotation).toBe(data.claims[0]!.quotation);
  });
  it('refuses foreign, damaged and newer files with a reason', () => {
    expect(() => parseBackup('nope')).toThrow(/not valid JSON/);
    expect(() => parseBackup('{"a":1}')).toThrow(/not a Historiograph/);
    expect(() => parseBackup(JSON.stringify({ ...JSON.parse(json), version: 99 }))).toThrow(/newer version/);
    expect(() => parseBackup(JSON.stringify({ ...JSON.parse(json), data: { ...data, claims: [null] } }))).toThrow(/damaged/);
  });
});

describe('data from version 1.0', () => {
  it('a database of version 1 gains the new collections and keeps every record', async () => {
    const old = await openDB('v1', 1, { upgrade(db) {
      for (const s of ['projects', ...BASE_STORES, 'sourceTexts', 'files', 'settings']) { const o = db.createObjectStore(s, { keyPath: 'id' }); if (s !== 'projects' && s !== 'settings') o.createIndex('projectId', 'projectId'); }
    } });
    await old.put('projects', data.project);
    for (const s of BASE_STORES) for (const r of data[s]) await old.put(s, r);
    old.close();
    const store = new Store(await openStorage('v1'));
    await store.init();
    await store.openProject(data.project.id);
    const d = store.getState().data!;
    for (const s of BASE_STORES) expect(d[s]).toHaveLength(data[s].length);
    expect([d.ancientSources, d.names]).toEqual([[], []]);
  });
  it('a project without new material is still written as version 1, without the new sections', () => {
    const b = JSON.parse(JSON.stringify(makeBackup({ ...data, ancientSources: [], names: [] }, texts)));
    expect(b.version).toBe(1);
    expect(Object.keys(b.data)).not.toEqual(expect.arrayContaining(['ancientSources']));
    expect(parseBackup(JSON.stringify(b)).data.names).toEqual([]);
  });
});

describe('primary sources and names in the store', async () => {
  const { data: rl, texts: rlTexts } = await loadEgyptologyProject('religion');
  const open = async () => { const s = new Store(new MemoryAdapter()); await s.init(); await s.installProject(structuredClone(rl), structuredClone(rlTexts)); return s; };
  const sorted = (d: ProjectData) => Object.fromEntries((['claims', 'relations', 'names', 'ancientSources', 'concepts'] as const).map((k) => [k, [...d[k]].sort((a, b) => a.id.localeCompare(b.id))]));
  it('deleting a source, a name, a claim or a publication leaves no dangling link, and undo restores all', async () => {
    const store = await open(), d = () => store.getState().data!, before = sorted(structuredClone(d()));
    const source = rl.claims.flatMap((c) => c.sourceRefs ?? [])[0]!.sourceId, name = rl.names.find((n) => n.links.length)!.links[0]!.to;
    const c = rl.ancientSources.flatMap((s) => s.passages.flatMap((p) => p.cruxes.flatMap((x) => x.options))).find((o) => o.claimId)!;
    for (const [id, remove] of [[source, () => store.removeAncientSource(source)], [name, () => store.removeName(name)], [c.claimId!, () => store.removeClaims([c.claimId!])], [c.publicationId!, () => store.removePublications([c.publicationId!])]] as const) {
      const undo = await remove();
      expect([id, JSON.stringify(sorted(d())).includes(`"${id}"`)]).toEqual([id, false]);
      await undo();
      expect(sorted(structuredClone(d()))).toEqual(before);
    }
  });
});
