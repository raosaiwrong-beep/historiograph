import type { ArgumentStep, CaseEvidence, Foundation, ID, ProjectData, Rating, ResearchCase } from '../domain/types';
import { ratingOf } from './cases';

/** A foundation and everything it rests on in turn. Circles are followed once. */
export function closure(foundations: Foundation[], ids: ID[] = []): Set<ID> {
  const by = new Map(foundations.map((f) => [f.id, f])), out = new Set<ID>(), todo = [...ids];
  for (let id = todo.pop(); id; id = todo.pop()) if (!out.has(id) && by.has(id)) { out.add(id); todo.push(...by.get(id)!.restsOn); }
  return out;
}

export interface Use { case: ResearchCase; evidence?: CaseEvidence; step?: ArgumentStep; /** Answers that this piece favours, or the answer the step belongs to. */ answers: ID[]; /** Rests on it only by way of another foundation. */ indirect: boolean }

/** Every piece of evidence and every step of an argument that would lose its force without this foundation. */
export function usesOf(data: ProjectData, id: ID): Use[] {
  const out: Use[] = [];
  const rests = (ids?: ID[]) => (ids?.includes(id) ? 'direct' : closure(data.foundations, ids).has(id) ? 'indirect' : null);
  for (const c of data.cases) {
    for (const e of c.evidence) { const r = rests(e.restsOn); if (r) out.push({ case: c, evidence: e, indirect: r === 'indirect', answers: c.hypotheses.filter((h) => e.ratings[h.id] === 'favours').map((h) => h.id) }); }
    for (const h of c.hypotheses) for (const step of h.argument?.steps ?? []) { const r = rests(step.restsOn); if (r) out.push({ case: c, step, indirect: r === 'indirect', answers: [h.id] }); }
  }
  return out;
}

export interface Basis { evidence: CaseEvidence[]; /** What holds the group together. */ foundations: ID[]; passages: ID[] }

/**
 * Sorts the evidence of a case into groups that do not share a foundation or a passage.
 * Two pieces in one group are not two witnesses. That two pieces stand in different
 * groups means only that no link between them has been recorded.
 */
export function basesOf(data: ProjectData, c: ResearchCase): Basis[] {
  const parent = c.evidence.map((_, i) => i), root = (i: number): number => (parent[i] === i ? i : (parent[i] = root(parent[i]!)));
  const keys = c.evidence.map((e) => [...closure(data.foundations, e.restsOn), ...e.sourceRefs.flatMap((r) => (r.passageId ? [r.passageId] : []))]);
  const first = new Map<ID, number>(), shared = new Set<ID>();
  keys.forEach((list, i) => list.forEach((k) => { const j = first.get(k); if (j === undefined) first.set(k, i); else { shared.add(k); parent[root(i)] = root(j); } }));
  const known = new Set(data.foundations.map((f) => f.id)), groups = new Map<number, Basis>();
  c.evidence.forEach((e, i) => {
    const g = groups.get(root(i)) ?? groups.set(root(i), { evidence: [], foundations: [], passages: [] }).get(root(i))!;
    g.evidence.push(e);
    for (const k of keys[i]!) if (shared.has(k)) { const list = known.has(k) ? g.foundations : g.passages; if (!list.includes(k)) list.push(k); }
  });
  return [...groups.values()].sort((a, b) => b.evidence.length - a.evidence.length);
}

/** Ratings for and against an answer once some foundations are set aside: evidence resting on them no longer counts. */
export function tallyWithout(data: ProjectData, c: ResearchCase, hypothesis: ID, aside: ID[], own = false): Record<Rating, number> & { dropped: number } {
  const n = { favours: 0, compatible: 0, against: 0, silent: 0, dropped: 0 };
  for (const e of c.evidence) { if (isDropped(data, e.restsOn, aside)) n.dropped++; else n[ratingOf(e, hypothesis, own)]++; }
  return n;
}
export const isDropped = (data: ProjectData, restsOn: ID[] | undefined, aside: ID[]): boolean => { if (!aside.length || !restsOn?.length) return false; const all = closure(data.foundations, restsOn); return aside.some((id) => all.has(id)); };

/** Steps of an argument that no longer stand: those resting on what is set aside, and whatever is drawn from them. */
export function fallenSteps(data: ProjectData, steps: ArgumentStep[], evidence: CaseEvidence[], aside: ID[]): Set<ID> {
  const out = new Set<ID>(), lost = new Set(evidence.filter((e) => isDropped(data, e.restsOn, aside)).map((e) => e.id));
  for (const s of steps) if (isDropped(data, s.restsOn, aside) || (s.evidenceIds.length > 0 && s.evidenceIds.every((e) => lost.has(e))) || s.from.some((x) => out.has(x))) out.add(s.id);
  return out;
}

export interface Shared { kind: 'passage' | 'finding' | 'page'; id: ID; locator?: string; uses: { case: ResearchCase; evidence: CaseEvidence }[] }

/**
 * Passages, findings and pages that several pieces of evidence point to. These links come
 * from the references alone, so they show dependence that nobody has written down.
 */
export function sharedGrounds(data: ProjectData): Shared[] {
  const found = new Map<string, Shared>();
  for (const c of data.cases) for (const e of c.evidence) {
    const keys: Omit<Shared, 'uses'>[] = [
      ...e.sourceRefs.flatMap((r) => (r.passageId ? [{ kind: 'passage' as const, id: r.passageId }] : [])),
      ...e.findingIds.map((id) => ({ kind: 'finding' as const, id })),
      ...e.refs.flatMap((r) => (r.publicationId && r.locator ? [{ kind: 'page' as const, id: r.publicationId, locator: r.locator }] : [])),
    ];
    for (const k of keys) { const name = `${k.kind} ${k.id} ${k.locator ?? ''}`, s = found.get(name) ?? found.set(name, { ...k, uses: [] }).get(name)!; if (!s.uses.some((u) => u.evidence.id === e.id)) s.uses.push({ case: c, evidence: e }); }
  }
  return [...found.values()].filter((s) => s.uses.length > 1).sort((a, b) => b.uses.length - a.uses.length);
}
