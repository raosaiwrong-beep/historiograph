import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { openDB } from 'idb';
import { ratingOf, separates, tally } from '../../src/analysis/cases';
import { buildDemo } from '../../src/demo/dataset';
import { EGYPTOLOGY_PROJECTS, loadEgyptologyProject } from '../../src/demo/egyptology';
import type { CaseEvidence, ProjectData, ResearchCase } from '../../src/domain/types';
import { companions, countByPeriod, loadCorpus, readCorpus, runQuery, searchLemmas, textsWith } from '../../src/egyptology/corpus';
import { casesCsv, connectionsCsv, DEFAULT_REPORT, findingsCsv, markdownReport } from '../../src/export/reports';
import { ADDED_STORES, BASE_STORES, FOUNDATION_STORES, MemoryAdapter, openStorage, RESEARCH_STORES } from '../../src/storage/adapter';
import { formatNeeded, makeBackup, parseBackup } from '../../src/storage/backup';
import { Store } from '../../src/storage/store';
// @ts-expect-error a script without types
import { encode } from '../../scripts/corpus-code.mjs';

const all = await Promise.all(EGYPTOLOGY_PROJECTS.map(async (p) => ({ ...p, ...(await loadEgyptologyProject(p.key)) })));
const corpus = await loadCorpus();
const maths = all.find((p) => p.key === 'maths')!;

describe('word index', () => {
  // Four texts: 0 and 1 Old Kingdom, 2 and 3 New Kingdom.
  const small = readCorpus(JSON.stringify({ source: 's', periods: ['OK', 'NK'], words: [4, 3], dates: ['d'], places: ['p'], types: ['t'], texts: [[5, 'A', 0, 0, 0, 0], [6, 'B', 0, 0, 0, 0], [7, 'C', 1, 0, 0, 0], [9, 'D', 1, 0, 0, 0]], lemmas: [['100', 'mꜣꜥ.t', 'Maat; Recht'], ['200', 'jt', 'Gerste'], ['300', 'mꜣꜥ', 'wahr']], lines: [encode(0), `${encode(0)}!${encode(1)}`, encode(1), `${encode(0)}${encode(2)}`] }));
  it('unpacks the texts of a word', () => expect(small.lemmas.map((l) => l.texts)).toEqual([[0, 1, 3], [1, 2], [3]]));
  it('finds words by transliteration with or without the dot, by meaning and by number', () => {
    expect(searchLemmas(small, 'mꜣꜥt')[0]!.id).toBe('100');
    expect(searchLemmas(small, 'gerste').map((l) => l.id)).toEqual(['200']);
    expect(searchLemmas(small, '300').map((l) => l.form)).toEqual(['mꜣꜥ']);
    expect(searchLemmas(small, '999')).toEqual([]);
  });
  it('joins alternatives with “or” and groups with “and”', () => {
    expect(textsWith(small, [['100'], ['200']])).toEqual([1]);
    expect(textsWith(small, [['200', '300']])).toEqual([1, 2, 3]);
    expect(textsWith(small, [])).toEqual([]);
    expect(countByPeriod(small, [1, 2, 3])).toEqual([1, 2]);
  });
  it('covers the whole corpus, with counts that add up', () => {
    expect(corpus.texts).toHaveLength(13026);
    expect(corpus.texts.filter((x) => /&(#\d+|quot|amp|lt|gt);/.test(x.title))).toEqual([]);
    expect(corpus.totals.reduce((a, b) => a + b, 0)).toBe(13026);
    for (const l of corpus.lemmas) if (!(l.texts.length <= l.n && l.texts.at(-1)! < 13026)) throw new Error(l.id);
  });
  it('names companions only if they are commoner than the periods would lead one to expect', () => {
    const near = companions(corpus, textsWith(corpus, [['59790']]), new Set(['59790']));
    expect(near.length).toBeGreaterThan(3);
    for (const x of near) expect(x.found).toBeGreaterThan(x.expected);
    expect(near.map((x) => x.lemma.id)).not.toContain('59790');
  });
});

describe('weighing evidence', () => {
  const e = (ratings: CaseEvidence['ratings'], own?: CaseEvidence['own']): CaseEvidence => ({ id: 'e', text: '', kind: 'textual', ratings, own, sourceRefs: [], findingIds: [], claimIds: [], refs: [], origin: 'researcher' });
  const h = [{ id: 'a', label: 'A', summary: '', claimIds: [], refs: [] }, { id: 'b', label: 'B', summary: '', claimIds: [], refs: [] }];
  it('takes the reader’s judgement only when asked and only where there is one', () => {
    const x = e({ a: 'favours' }, { a: 'against' });
    expect([ratingOf(x, 'a', false), ratingOf(x, 'a', true), ratingOf(x, 'b', true)]).toEqual(['favours', 'against', 'silent']);
  });
  it('knows evidence that cannot separate the answers', () => {
    expect(separates(e({ a: 'compatible', b: 'compatible' }), h, false)).toBe(false);
    expect(separates(e({ a: 'compatible' }), h, false)).toBe(true);
  });
  it('counts by answer', () => expect(tally({ evidence: [e({ a: 'favours' }), e({ a: 'against' }, { a: 'favours' })] } as ResearchCase, 'a', true)).toEqual({ favours: 2, compatible: 0, against: 0, silent: 0 }));
});

describe.each(all)('research content: $title', ({ data }) => {
  const grounds = (x: { refs?: unknown[]; claimIds?: unknown[]; sourceRefs?: unknown[]; findingIds?: unknown[] }) => (x.refs?.length ?? 0) + (x.claimIds?.length ?? 0) + (x.sourceRefs?.length ?? 0) + (x.findingIds?.length ?? 0);
  it('has two or more cases with rival answers, evidence that separates them, a history, and next steps', () => {
    expect(data.cases.length).toBeGreaterThanOrEqual(2);
    for (const c of data.cases) {
      expect(c.hypotheses.length).toBeGreaterThanOrEqual(2);
      expect(c.evidence.length).toBeGreaterThanOrEqual(5);
      expect(c.evidence.filter((e) => separates(e, c.hypotheses, false)).length, c.title).toBeGreaterThanOrEqual(3);
      for (const e of c.evidence) { expect(c.hypotheses.map((h) => h.id)).toEqual(expect.arrayContaining(Object.keys(e.ratings))); expect([e.text, grounds(e) > 0]).toEqual([e.text, true]); }
      expect([c.history.length >= 2, !!c.assessment, c.unresolved.length > 0, c.steps.length > 2, c.decisive.length > 0]).toEqual([true, true, true, true, true]);
      for (const s of c.history) expect([s.view, grounds(s) > 0]).toEqual([s.view, true]);
      // No answer may look as if nothing spoke for it: then it is no rival.
      for (const h of c.hypotheses) expect([c.title, h.label, tally(c, h.id, false).favours > 0 || tally(c, h.id, false).compatible > 0]).toEqual([c.title, h.label, true]);
    }
  });
  it('gives the counts that the word index gives, and examples that exist and contain a word of the search', () => {
    for (const f of data.findings) {
      for (const q of f.queries) expect([f.title, q.label, q.counts]).toEqual([f.title, q.label, runQuery(corpus, q.all, q.scope).counts]);
      for (const x of f.examples) expect([f.title, x.oraec, corpus.texts.some((t) => t.oraec === x.oraec)]).toEqual([f.title, x.oraec, true]);
      expect([f.title, f.limits.length > 40, /\{\w|undefined|NaN/.test(f.reading + f.limits)]).toEqual([f.title, true, false]);
    }
  });
  it('states grounds for every connection, and an objection where it is not attested', () => {
    expect(data.connections.length).toBeGreaterThanOrEqual(5);
    expect(new Set(data.connections.map((c) => c.standing)).size).toBeGreaterThanOrEqual(2);
    for (const c of data.connections) {
      expect([c.label, c.argument.length > 20, grounds(c) > 0]).toEqual([c.label, true, true]);
      if (['inferred', 'disputed', 'hypothetical'].includes(c.standing)) expect([c.label, !!c.against]).toEqual([c.label, true]);
    }
  });
  it('fills comparisons and says what they cannot show', () => {
    expect(data.tables.length).toBeGreaterThan(0);
    for (const t of data.tables) { expect(t.cells).toHaveLength(t.units.length * t.aspects.length); expect(t.limits.length).toBeGreaterThan(30); }
  });
  it('separates promising gaps from known ones, and says what is known', () => {
    for (const g of data.gaps) expect([g.title, !!g.state, !!g.known]).toEqual([g.title, true, true]);
  });
});

describe('research records in files, the database and exports', () => {
  it('writes the lowest version that can hold a project', () => {
    const none = Object.fromEntries([...RESEARCH_STORES, ...FOUNDATION_STORES].map((s) => [s, []])) as unknown as ProjectData;
    const two = { ...structuredClone(maths.data), ...none };
    for (const x of two.ancientSources) { delete x.proposals; for (const g of x.passages) { delete g.words; delete g.language; for (const v of g.versions) delete v.style; } }
    expect([maths.data, two, buildDemo().data].map((d) => formatNeeded(d))).toEqual([4, 2, 1]);
    const file = JSON.parse(JSON.stringify(makeBackup(two, maths.texts)));
    expect([file.version, RESEARCH_STORES.filter((s) => s in file.data)]).toEqual([2, []]);
    expect(parseBackup(JSON.stringify(file)).data.cases).toEqual([]);
  });
  it('a database of version 2 opens with everything it held, and with room for the new records', async () => {
    const old = await openDB('v2', 2, { upgrade(db) {
      for (const s of ['projects', ...BASE_STORES, ...ADDED_STORES, 'sourceTexts', 'files', 'settings']) { const o = db.createObjectStore(s, { keyPath: 'id' }); if (s !== 'projects' && s !== 'settings') o.createIndex('projectId', 'projectId'); }
    } });
    await old.put('projects', maths.data.project);
    for (const s of [...BASE_STORES, ...ADDED_STORES]) for (const r of maths.data[s]) await old.put(s, r);
    old.close();
    const store = new Store(await openStorage('v2'));
    await store.init();
    await store.openProject(maths.data.project.id);
    const d = () => store.getState().data!;
    for (const s of [...BASE_STORES, ...ADDED_STORES]) expect(d()[s]).toHaveLength(maths.data[s].length);
    expect(d().cases).toEqual([]);
    await store.put('cases', maths.data.cases[0]!);
    expect(d().cases).toHaveLength(1);
  });
  it('deleting a source, a finding or a claim leaves no link behind, and undo restores all', async () => {
    const store = new Store(new MemoryAdapter());
    await store.init();
    await store.installProject(structuredClone(maths.data), structuredClone(maths.texts));
    const state = () => JSON.stringify(RESEARCH_STORES.map((s) => [...store.getState().data![s]].sort((a, b) => a.id.localeCompare(b.id)))), before = state();
    const source = maths.data.connections.flatMap((c) => c.sourceRefs)[0]!.sourceId;
    const finding = maths.data.cases.flatMap((c) => c.evidence.flatMap((e) => e.findingIds))[0]!;
    const claim = maths.data.cases.flatMap((c) => c.evidence.flatMap((e) => e.claimIds))[0]!;
    for (const [id, remove] of [[source, () => store.removeAncientSource(source)], [finding, () => store.removeResearch('findings', finding)], [claim, () => store.removeClaims([claim])]] as const) {
      const undo = await remove();
      expect([id, state().includes(`"${id}"`)]).toEqual([id, false]);
      for (const c of store.getState().data!.connections) expect([!!c.from.id, !!c.to.id]).toEqual([true, true]);
      await undo();
      expect(state()).toBe(before);
    }
  });
  it.each(all)('exports of $title hold every case, connection and finding, with readable references', ({ data }) => {
    const md = markdownReport(data, DEFAULT_REPORT);
    for (const x of [...data.cases, ...data.findings, ...data.tables]) expect(md).toContain(x.title);
    expect(md).not.toMatch(/undefined|\[object|NaN/);
    expect(casesCsv(data).split('\r\n').length).toBeGreaterThan(data.cases.reduce((n, c) => n + c.evidence.length * c.hypotheses.length, 0));
    for (const text of [casesCsv(data), connectionsCsv(data), findingsCsv(data, corpus.periods)]) expect(text).not.toMatch(/undefined|\[object|NaN/);
  });
});
