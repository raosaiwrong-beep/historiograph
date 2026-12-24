import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { openDB } from 'idb';
import { basesOf, closure, fallenSteps, sharedGrounds, tallyWithout, usesOf } from '../../src/analysis/dependencies';
import { tally } from '../../src/analysis/cases';
import { endsOf, scopeText, traceAnswer, traceMarkdown, traceRows, walk } from '../../src/analysis/trace';
import { EGYPTOLOGY_PROJECTS, loadEgyptologyProject } from '../../src/demo/egyptology';
import type { ArgumentStep, CaseEvidence, Foundation, ProjectData, ResearchCase } from '../../src/domain/types';
import { collocates, findHits, loadCorpus, readCorpus, runQuery, sentenceOf, spread } from '../../src/egyptology/corpus';
import { wordsOf } from '../../src/importers/oraec';
import { DEFAULT_REPORT, findingsCsv, foundationsCsv, markdownReport, sourcesCsv, tracesCsv } from '../../src/export/reports';
import { ADDED_STORES, BASE_STORES, FOUNDATION_STORES, MemoryAdapter, openStorage, RESEARCH_STORES } from '../../src/storage/adapter';
import { formatNeeded, makeBackup, parseBackup } from '../../src/storage/backup';
import { Store } from '../../src/storage/store';
import { project } from './helpers';
// @ts-expect-error a script without types
import { encode, ALPHABET, ONE, TWO } from '../../scripts/corpus-code.mjs';
// @ts-expect-error a script without types
import { civil, julian, offset, isFirst } from '../../scripts/lib/moon.mjs';

const all = await Promise.all(EGYPTOLOGY_PROJECTS.map(async (p) => ({ ...p, ...(await loadEgyptologyProject(p.key)) })));
const corpus = await loadCorpus();
const T = '2026-01-01T00:00:00.000Z';
const F = (id: string, over: Partial<Foundation> = {}): Foundation => ({ id, projectId: 'p', kind: 'reading', title: id, statement: `${id} holds`, standing: 'disputed', alternatives: [], ifWrong: '', restsOn: [], findingIds: [], sourceRefs: [], claimIds: [], refs: [], origin: 'researcher', createdAt: T, updatedAt: T, ...over });
const E = (id: string, restsOn: string[], over: Partial<CaseEvidence> = {}): CaseEvidence => ({ id, text: `text ${id}`, kind: 'textual', ratings: { a: 'favours', b: 'against' }, sourceRefs: [], findingIds: [], claimIds: [], refs: [], origin: 'researcher', restsOn, ...over });
const S = (id: string, from: string[], over: Partial<ArgumentStep> = {}): ArgumentStep => ({ id, text: `step ${id}`, from, evidenceIds: [], restsOn: [], sourceRefs: [], refs: [], ...(from.length ? { strength: 'probable' } : { standing: 'attested' }), ...over });

// x rests on y; two pieces of evidence rest on x, one on y, one stands alone.
const steps = [S('s1', [], { evidenceIds: ['e1', 'e2'] }), S('s2', [], { refs: [{ locator: 'p. 9' }] }), S('s3', ['s1', 's2']), S('s4', ['s2'])];
const kase = { id: 'c', projectId: 'p', title: 'Case', question: 'Q', background: '', hypotheses: [{ id: 'a', label: 'A', summary: 'sum', claimIds: [], refs: [], argument: { steps, objections: [{ id: 'o', text: 'but', against: 's3', refs: [], sourceRefs: [] }], weaknesses: ['thin'] } }, { id: 'b', label: 'B', summary: '', claimIds: [], refs: [] }], evidence: [E('e1', ['x']), E('e2', ['x']), E('e3', ['y']), E('e4', [])], history: [], assessment: '', unresolved: [], steps: [], decisive: [], inaccessible: [], conclusion: '', origin: 'researcher', createdAt: T, updatedAt: T } as unknown as ResearchCase;
const data = project({ cases: [kase], foundations: [F('x', { restsOn: ['y'] }), F('y', { refs: [{ locator: 'p. 3' }] }), F('z', { restsOn: ['z'] })] });

describe('what arguments rest on', () => {
  it('follows foundations downwards and survives a circle', () => {
    expect([...closure(data.foundations, ['x'])].sort()).toEqual(['x', 'y']);
    expect([...closure(data.foundations, ['z'])]).toEqual(['z']);
  });
  it('finds direct and indirect uses', () => expect(usesOf(data, 'y').map((u) => [u.evidence?.id, u.indirect])).toEqual([['e1', true], ['e2', true], ['e3', false]]));
  it('sorts evidence into groups that share nothing recorded', () => expect(basesOf(data, kase).map((g) => g.evidence.map((e) => e.id))).toEqual([['e1', 'e2', 'e3'], ['e4']]));
  it('leaves out what rests on a foundation that is set aside, and what is drawn from it', () => {
    expect(tallyWithout(data, kase, 'a', ['x'])).toEqual({ favours: 2, compatible: 0, against: 0, silent: 0, dropped: 2 });
    expect([...fallenSteps(data, steps, kase.evidence, ['x'])]).toEqual(['s1', 's3']);
    expect([...fallenSteps(data, steps, kase.evidence, [])]).toEqual([]);
  });
  it('keeps a step as long as one piece of its evidence stands', () => expect([...fallenSteps(data, [S('q', [], { evidenceIds: ['e1', 'e4'] })], kase.evidence, ['x'])]).toEqual([]));
  it('reports pages, passages and findings that several pieces share', () => {
    const c = { ...kase, evidence: [E('e1', [], { refs: [{ publicationId: 'u', locator: 'p. 1' }], findingIds: ['f'] }), E('e2', [], { refs: [{ publicationId: 'u', locator: 'p. 1' }, { publicationId: 'u', locator: 'p. 2' }] })] };
    expect(sharedGrounds(project({ cases: [c] })).map((s) => [s.kind, s.locator, s.uses.length])).toEqual([['page', 'p. 1', 2]]);
  });
});

describe('tracing a conclusion', () => {
  it('ends in pages, and says where a branch ends in nothing', () => {
    const ends = endsOf(traceAnswer(data, kase, kase.hypotheses[0]!));
    expect(ends.pages).toBe(2);
    expect(ends.missing.length).toBe(0);
    const bare = { ...kase, hypotheses: [{ ...kase.hypotheses[0]!, argument: { steps: [S('s1', [])], objections: [], weaknesses: [] } }] } as ResearchCase;
    expect(endsOf(traceAnswer(data, bare, bare.hypotheses[0]!)).missing.length).toBeGreaterThan(0);
  });
  it('writes the same tree as Markdown and as rows', () => {
    const md = traceMarkdown(data, kase, kase.hypotheses[0]!);
    expect(md).toContain('thin'); expect(md).toContain('p. 3');
    let nodes = 0; walk(traceAnswer(data, kase, kase.hypotheses[0]!), () => { nodes++; });
    expect(traceRows(data, kase, kase.hypotheses[0]!)).toHaveLength(nodes);
  });
  it('puts the conditions of a search into words', () => {
    expect(scopeText({ mode: 'phrase', within: 3, periods: [0], place: 'Gisa', once: true })).toBe('one after the other, at most 3 words apart; Old Kingdom; place “Gisa”; identical sentences counted once');
  });
});

describe('running text of the corpus', () => {
  // Words a (rank 0), b (1), c (2). Text 0: "a b c. b a". Text 1: "a c b". Text 2: "a b c" once more.
  const line = (x: string) => [...x].map((k) => (k === '.' ? '!' : k === '?' ? '#' : encode('abc'.indexOf(k)))).join('');
  const raw = { source: 's', periods: ['OK', 'NK'], words: [5, 6], dates: ['d'], places: ['Gisa', 'Theben'], types: ['Wand'], texts: [[5, 'A', 0, 0, 0, 0], [6, 'B', 1, 0, 1, 0], [7, 'C', 1, 0, 1, 0]], lemmas: [['1', 'a', ''], ['2', 'b', ''], ['3', 'c', '']], lines: [line('abc.ba'), line('acb'), line('abc?')] };
  const c = readCorpus(JSON.stringify(raw));
  it('codes of every length can be read back', () => {
    const B = ALPHABET.length, ranks = [0, 1, ONE - 1, ONE, ONE + 5, ONE + TWO * B - 1, ONE + TWO * B, ONE + TWO * B + B * B + 7, 18732], many = readCorpus(JSON.stringify({ ...raw, texts: [raw.texts[0]], lemmas: Array.from({ length: 18733 }, (_, i) => [String(i), `w${i}`, '']), lines: [ranks.map((r) => encode(r)).join('')] }));
    expect([...many.tokens].slice(0, ranks.length)).toEqual(ranks);
  });
  it('tells a phrase from words in one sentence and words in one text', () => {
    const n = (q: string[][], scope: Parameters<typeof findHits>[2]) => findHits(c, q, scope).map((h) => h.text);
    expect(n([['1'], ['2']], { mode: 'phrase' })).toEqual([0, 2]);
    expect(n([['1'], ['2']], { mode: 'phrase', within: 2 })).toEqual([0, 1, 2]);
    expect(n([['2'], ['1']], { mode: 'phrase' })).toEqual([0]);
    expect(n([['3'], ['1']], { mode: 'sentence' })).toEqual([0, 1, 2]);
    expect(runQuery(c, [['1'], ['2']], { mode: 'sentence' })).toMatchObject({ counts: [1, 2], hitCounts: [2, 2], texts: [0, 1, 2] });
  });
  it('restricts by period and place, and counts identical sentences once', () => {
    expect(findHits(c, [['1']], { mode: 'text', periods: [1] }).map((h) => h.text)).toEqual([1, 2]);
    expect(findHits(c, [['1']], { mode: 'text', place: 'gisa' }).map((h) => h.text)).toEqual([0, 0]);
    expect(findHits(c, [['3']], { mode: 'text' })).toHaveLength(3);
    const twice = readCorpus(JSON.stringify({ ...raw, lines: [line('abc'), line('abc'), line('ab')] }));
    expect(findHits(twice, [['1']], { mode: 'text', once: true })).toHaveLength(2);
  });
  it('gives the sentence with the words marked', () => expect(sentenceOf(c, findHits(c, [['2'], ['3']], { mode: 'phrase' })[0]!).map((w) => [w.form, w.hit])).toEqual([['a', false], ['b', true], ['c', true]]));
  it('names the places with the number of texts searched there', () => expect(spread(c, [0, 1], 'place', { mode: 'text' })).toEqual([{ label: 'Gisa', found: 1, all: 1 }, { label: 'Theben', found: 1, all: 2 }]));
  it('names as neighbours only words that are commoner there than their periods lead one to expect', () => {
    const hits = findHits(corpus, [['66620']], { mode: 'text' }), near = collocates(corpus, hits, { mode: 'text' }, 2);
    expect(near.length).toBeGreaterThan(5);
    for (const x of near) expect([x.lemma.form, x.found > x.expected, x.texts <= x.found]).toEqual([x.lemma.form, true, true]);
    expect(near.map((x) => x.g)).toEqual([...near.map((x) => x.g)].sort((a, b) => b - a));
  });
  it('finds the passages that name nobody beside the Aten', () => {
    const oraec = (q: string[][], scope: Parameters<typeof runQuery>[2]) => runQuery(corpus, q, scope).texts.map((t) => corpus.texts[t]!.oraec);
    expect(oraec([['163760', '400645'], ['600315', '851443']], { mode: 'sentence' })).toEqual(expect.arrayContaining(['175', '3565', '440']));
  });
});

describe('analysis of single words', () => {
  const w = (written_form: string) => ({ written_form, lemmaID: '1', lemma_form: 'x' });
  it('reads from the brackets what is preserved, across several words', () => {
    expect(wordsOf([w('ḏd'), w('[mdw'), w('jn]'), w('⸢nṯr⸣'), w('〈n〉'), w('nb')] as never).map((x) => x.state)).toEqual([undefined, 'restored', 'restored', 'damaged', 'added', undefined]);
  });
  it('gives verbs their form', () => expect(wordsOf([{ ...w('sḏm.n'), pos: 'verb', inflection: 'suffixConjugation', morphology: 'n-morpheme' }] as never)[0]!.verb).toMatch(/n-form/));
});

describe('old and new moon', () => {
  it('knows a new moon of our own time', () => {
    // New moon on 18 January 2026, 19:52 UT: the old crescent is last seen on the 17th in Egypt.
    const jd = (d: number) => 2461041 + d; // 1 January 2026 at noon is 2461042
    const first = [17, 18, 19].filter((d) => isFirst(jd(d), { lat: 29.2, lon: 31 }));
    expect(first).toHaveLength(1);
    expect(Math.abs(first[0]! - 18)).toBeLessThanOrEqual(1);
  });
  it('turns an Egyptian date into a day and back into the Julian calendar', () => {
    // Censorinus: 1 Thoth fell on 20 July in 139 CE; 1460 Julian years earlier it did so again.
    expect(julian(civil(1322, 1, 1))).toMatchObject({ month: 7, day: 20 });
  });
  it('gives a small offset for every day', () => { for (let i = 0; i < 40; i++) expect(Math.abs(offset(1050000 + i))).toBeLessThanOrEqual(15); });
});

describe.each(all)('arguments of $title', ({ data: d }) => {
  it('reconstructs every answer, with an objection and a weakness, and lets no step hang loose', () => {
    for (const c of d.cases) for (const h of c.hypotheses) {
      const a = h.argument;
      expect([c.title, h.label, !!a && a.steps.length > 1 && a.objections.length > 0 && a.weaknesses.length > 0]).toEqual([c.title, h.label, true]);
      const ids = a!.steps.map((s) => s.id);
      a!.steps.forEach((s, i) => {
        expect(s.from.every((x) => ids.indexOf(x) >= 0 && ids.indexOf(x) < i)).toBe(true);
        expect([s.text, !!s.standing, !!s.strength]).toEqual([s.text, !s.from.length, s.from.length > 0]);
        if (i < ids.length - 1) expect([s.text, a!.steps.some((x) => x.from.includes(s.id))]).toEqual([s.text, true]);
      });
    }
  });
  it('says for every foundation what else could hold, and something rests on it', () => {
    expect(d.foundations.length).toBeGreaterThanOrEqual(4);
    for (const f of d.foundations) expect([f.title, usesOf(d, f.id).length > 0 || d.foundations.some((x) => x.restsOn.includes(f.id)), f.standing === 'attested' || f.alternatives.length > 0, f.ifWrong.length > 20]).toEqual([f.title, true, true, true]);
  });
  it('weighs every finding, and says how each exploratory one was made', () => {
    for (const f of d.findings) expect([f.title, !!f.weight, f.weight !== 'exploratory' || !!f.procedure || !!f.table]).toEqual([f.title, true, true]);
  });
  it('traces every answer to something that can be looked up', () => {
    for (const c of d.cases) for (const h of c.hypotheses) { const e = endsOf(traceAnswer(d, c, h)); expect([c.title, h.label, e.passages + e.pages + e.searches > 0]).toEqual([c.title, h.label, true]); }
  });
  it('has word-by-word analyses that agree with the transliteration', () => {
    for (const s of d.ancientSources) for (const p of s.passages) {
      const t = p.versions.find((v) => v.kind === 'transliteration')?.text.replace(/\s+|…|\[…\]/g, '');
      if (!p.words?.length || !t) continue;
      for (const w of p.words) expect([p.label, w.w, t.includes(w.w.replace(/\s+/g, ''))]).toEqual([p.label, w.w, true]);
    }
  });
  it('exports foundations, traces, conditions of searches and notes on the language', () => {
    for (const x of [foundationsCsv(d), tracesCsv(d), findingsCsv(d, corpus.periods), sourcesCsv(d)]) expect(x).not.toMatch(/undefined|\[object|NaN/);
    expect(foundationsCsv(d).split('\r\n').length).toBeGreaterThan(d.foundations.length);
    const md = markdownReport(d, DEFAULT_REPORT);
    for (const f of d.foundations) expect(md).toContain(f.title);
    expect(md).toContain('The argument for A.');
  });
});

describe('storage of arguments', () => {
  const some = all.find((p) => p.key === 'religion')!;
  it('writes format 4 only for what needs it, and reads files of format 3', () => {
    expect(formatNeeded(some.data)).toBe(4);
    const plain = { ...structuredClone(some.data), foundations: [] } as ProjectData;
    for (const c of plain.cases) { for (const h of c.hypotheses) delete h.argument; for (const e of c.evidence) delete e.restsOn; }
    for (const f of plain.findings) { delete f.weight; delete f.procedure; for (const q of f.queries) { delete q.scope; delete q.hits; } }
    for (const s of plain.ancientSources) { delete s.proposals; for (const p of s.passages) { delete p.words; delete p.language; for (const v of p.versions) delete v.style; } }
    expect(formatNeeded(plain)).toBe(3);
    const file = JSON.parse(JSON.stringify(makeBackup(plain, some.texts)));
    expect([file.version, 'foundations' in file.data]).toEqual([3, false]);
    expect(parseBackup(JSON.stringify(file)).data.foundations).toEqual([]);
  });
  it('a database of version 3 opens with everything it held', async () => {
    const old = await openDB('v3', 3, { upgrade(db) { for (const s of ['projects', ...BASE_STORES, ...ADDED_STORES, ...RESEARCH_STORES, 'sourceTexts', 'files', 'settings']) { const o = db.createObjectStore(s, { keyPath: 'id' }); if (s !== 'projects' && s !== 'settings') o.createIndex('projectId', 'projectId'); } } });
    await old.put('projects', some.data.project);
    for (const s of [...BASE_STORES, ...ADDED_STORES, ...RESEARCH_STORES]) for (const r of some.data[s]) await old.put(s, r);
    old.close();
    const store = new Store(await openStorage('v3')); await store.init(); await store.openProject(some.data.project.id);
    const now = () => store.getState().data!;
    for (const s of [...BASE_STORES, ...ADDED_STORES, ...RESEARCH_STORES]) expect(now()[s]).toHaveLength(some.data[s].length);
    expect(now().foundations).toEqual([]);
    await store.put('foundations', some.data.foundations[0]!);
    expect(now().foundations).toHaveLength(1);
  });
  it('deleting a foundation, a finding, a source or a publication leaves no link behind, and undo restores all', async () => {
    const store = new Store(new MemoryAdapter()); await store.init(); await store.installProject(structuredClone(some.data), structuredClone(some.texts));
    const state = () => JSON.stringify([...RESEARCH_STORES, ...FOUNDATION_STORES, 'ancientSources' as const].map((s) => [...store.getState().data![s]].sort((a, b) => a.id.localeCompare(b.id)))), before = state();
    const step = some.data.cases.flatMap((c) => c.hypotheses.flatMap((h) => h.argument!.steps));
    const foundation = step.flatMap((s) => s.restsOn)[0]!, finding = step.flatMap((s) => s.findingIds ?? [])[0]!, source = step.flatMap((s) => s.sourceRefs)[0]!.sourceId, pub = step.flatMap((s) => s.refs.flatMap((r) => r.publicationId ?? []))[0]!;
    for (const [id, remove] of [[foundation, () => store.removeResearch('foundations', foundation)], [finding, () => store.removeResearch('findings', finding)], [source, () => store.removeAncientSource(source)], [pub, () => store.removePublications([pub])]] as const) {
      const undo = await remove();
      expect([id, state().includes(`"${id}"`)]).toEqual([id, false]);
      await undo();
      expect(state()).toBe(before);
    }
  });
  it('the tallies of a case without a foundation never exceed the full ones', () => {
    for (const p of all) for (const c of p.data.cases) for (const f of p.data.foundations) for (const h of c.hypotheses) { const a = tally(c, h.id, false), b = tallyWithout(p.data, c, h.id, [f.id]); expect(b.favours <= a.favours && b.against <= a.against).toBe(true); }
  });
});
