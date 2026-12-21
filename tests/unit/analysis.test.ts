import { describe, expect, it } from 'vitest';
import { positionViews, proposeControversies } from '../../src/analysis/controversies';
import { findGaps } from '../../src/analysis/gaps';
import { similarPairs } from '../../src/analysis/similarity';
import { layoutGenealogy, neighbourhood } from '../../src/analysis/genealogy';
import { makeTimeScale } from '../../src/analysis/timeScale';
import { buildDemo } from '../../src/demo/dataset';
import { claim, project, pub, relation } from './helpers';

const { data: demo } = buildDemo();
const small = project({
  publications: [pub('a', 1846), pub('b', 1871), pub('c', 1882)],
  claims: [claim('1', 'a', 'Philosophy came from Egypt.'), claim('2', 'b', 'Philosophy arose in Greece.'), claim('3', 'c', 'Greek philosophy was independent of Egypt.')],
  relations: [relation('r1', '2', '1', 'contradicts'), relation('r2', '3', '2', 'supports')],
});

describe('controversies', () => {
  it('puts opposing claims in different positions and allies together', () => {
    const [v] = proposeControversies(small);
    const of = (id: string) => v!.positions.findIndex((p) => p.claimIds.includes(id));
    expect(of('1')).not.toBe(of('2'));
    expect(of('2')).toBe(of('3'));
    expect(v!.origin).toBe('heuristic');
  });
  it('proposes nothing without opposition', () => {
    expect(proposeControversies(project({ ...small, relations: [relation('r', '3', '2', 'supports')] }))).toEqual([]);
  });
  it('derives proponents, evidence and counterarguments from the claims', () => {
    const views = positionViews(demo.controversies[0]!, demo);
    expect(views.length).toBe(demo.controversies[0]!.positions.length);
    expect(JSON.stringify(views)).toMatch(/Rawlinson/);
  });
});

describe('research gaps', () => {
  const gaps = findGaps(demo);
  it('always explains reasoning, limits and a next step, and never claims originality', () => {
    expect(gaps.length).toBeGreaterThan(5);
    for (const g of gaps) {
      expect(g.reasoning.length).toBeGreaterThan(40);
      expect(g.limitations.length).toBeGreaterThan(40);
      expect(g.nextStep.length).toBeGreaterThan(10);
      expect(g.origin).toBe('heuristic');
      expect(`${g.title} ${g.reasoning}`).not.toMatch(/\bnovel\b|\boriginal contribution\b|no one has/i);
    }
  });
  it('stops reporting an unanswered objection once it is answered', () => {
    const has = (d: typeof small) => findGaps(d).some((g) => g.key === 'unanswered:1');
    expect(has(small)).toBe(true);
    expect(has(project({ ...small, relations: [...small.relations, relation('r3', '1', '2', 'criticizes')] }))).toBe(false);
  });
  it('has stable, unique keys so that dismissals last', () => {
    expect(new Set(gaps.map((g) => g.key)).size).toBe(gaps.length);
    expect(findGaps(demo).map((g) => g.key)).toEqual(gaps.map((g) => g.key));
  });
  it('is empty for an empty project', () => expect(findGaps(project())).toEqual([]));
});

describe('similarity', () => {
  it('gives the shared terms behind each suggestion and skips related pairs', () => {
    const related = new Set(demo.relations.flatMap((r) => [`${r.from}|${r.to}`, `${r.to}|${r.from}`]));
    for (const s of similarPairs(demo)) {
      expect(s.terms.length + s.concepts.length).toBeGreaterThan(0);
      expect(related.has(`${s.from}|${s.to}`)).toBe(false);
    }
  });
});

describe('genealogy layout', () => {
  for (const o of ['across', 'down'] as const) it(`places every claim once, in date order, without overlap (${o})`, () => {
    const l = layoutGenealogy(demo, new Set(demo.claims.map((c) => c.id)), demo.relations, o);
    expect(l.nodes).toHaveLength(demo.claims.length);
    expect(l.edges).toHaveLength(demo.relations.length);
    for (const a of l.nodes) for (const b of l.nodes) if (a !== b) expect(a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h).toBe(false);
    const sorted = [...l.columns].sort((a, b) => (o === 'across' ? a.x - b.x : a.y - b.y)).map((c) => c.pub.year ?? 9999);
    expect(sorted).toEqual([...sorted].sort((a, b) => a - b));
  });
  it('draws two relations between the same claims as two separate lines', () => {
    for (const o of ['across', 'down'] as const) {
      const l = layoutGenealogy(small, new Set(['1', '2', '3']), [...small.relations, relation('r9', '2', '1', 'supports')], o);
      const paths = l.edges.filter((e) => e.relation.to === '1').map((e) => e.path);
      expect(new Set(paths).size).toBe(2);
      const all = layoutGenealogy(demo, new Set(demo.claims.map((c) => c.id)), demo.relations, o).edges.map((e) => e.path);
      expect(new Set(all).size).toBe(all.length);
    }
  });
  it('never runs a line behind a claim it does not concern', () => {
    const l = layoutGenealogy(demo, new Set(demo.claims.map((c) => c.id)), demo.relations, 'across');
    let checked = 0;
    for (const e of l.edges) for (const m of e.path.matchAll(/ ([-\d.]+),([-\d.]+)L([-\d.]+),([-\d.]+)/g)) {
      const [x1, y, x2] = [Number(m[1]), Number(m[2]), Number(m[3])];
      checked++;
      for (const n of l.nodes) if (Math.min(x1, x2) < n.x + n.w && Math.max(x1, x2) > n.x) expect(y > n.y && y < n.y + n.h).toBe(false);
    }
    expect(checked).toBeGreaterThan(20);
  });
  it('limits a neighbourhood by distance', () => {
    expect([...neighbourhood('1', small.relations, 1)].sort()).toEqual(['1', '2']);
    expect([...neighbourhood('1', small.relations, 2)].sort()).toEqual(['1', '2', '3']);
  });
});

describe('time scale', () => {
  it('is monotonic, and leaves out long empty intervals only when asked', () => {
    const years = [-430, -375, 230, 1846, 1871, 1921];
    const s = makeTimeScale(years, { compress: true });
    const xs = years.map((y) => s.x(y));
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
    expect(s.breaks.length).toBeGreaterThan(0);
    expect(makeTimeScale(years, { compress: false }).breaks).toHaveLength(0);
    for (const x of xs) { expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThanOrEqual(1); }
  });
  it('copes with one date', () => expect(Number.isFinite(makeTimeScale([1900]).x(1900))).toBe(true));
});
