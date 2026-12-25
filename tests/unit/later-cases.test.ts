import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { basesOf } from '../../src/analysis/dependencies';
import { EGYPTOLOGY_PROJECTS, loadEgyptologyProject } from '../../src/demo/egyptology';
import { loadCorpus, runQuery } from '../../src/egyptology/corpus';

const all = await Promise.all(EGYPTOLOGY_PROJECTS.map(async (p) => ({ key: p.key, data: (await loadEgyptologyProject(p.key)).data })));
const of = (key: string) => all.find((p) => p.key === key)!.data;
const finding = (key: string, title: string) => { const f = of(key).findings.find((x) => x.title.startsWith(title)); if (!f) throw new Error(title); return f; };
const cell = (f: ReturnType<typeof finding>, row: string, i: number) => f.table!.rows.find((r) => r.label.startsWith(row))!.cells[i];
const doc = (name: string) => readFileSync(new URL(`../../docs/${name}`, import.meta.url), 'utf8');

describe('the third cases', () => {
  it('stand beside the earlier cases and gaps and replace none', () => {
    for (const { key, data } of all) expect([key, data.cases.length]).toEqual([key, 3]);
    const gaps = of('religion').gaps.map((g) => g.title);
    expect(gaps).toEqual(expect.arrayContaining(['Set seen only through his enemies', 'Where exactly late scribes avoided the name of Set']));
  });

  it('say about their tables what the tables hold', () => {
    const set = finding('religion', 'Does a late copy');
    expect(set.table!.rows.map((r) => +r.cells[0]!).reduce((a, b) => a + b)).toBe(138);
    expect([cell(set, 'Set is named', 0), cell(set, 'Named in a New Kingdom', 0)]).toEqual(['24', '6']);
    expect(cell(set, 'Named in a New Kingdom', 1)).toBe('65, 96, 112, 137, 151, 153');
    expect(cell(set, 'Set is named', 1)!.split(', ')).toContain('134');

    const eye = finding('maths', 'What stands beside');
    expect([cell(eye, 'All sentences', 0), cell(eye, 'With one of the fractions', 0), cell(eye, 'With a measure', 0), cell(eye, 'With the word tj.t', 0)]).toEqual(['111', '0', '0', '1']);

    const poem = finding('historiography', 'The sentence “he who');
    expect(+cell(poem, 'tm …', 0)! + +cell(poem, 'jw,tj …', 0)!).toBe(13);
    expect([cell(poem, 'tm …', 1), cell(poem, 'jw,tj …', 1)]).toEqual(['0 in 0 texts', '0 in 0 texts']);
  });

  it('count the dates on ostraca as the text does', () => {
    const days = finding('deirelmedina', 'On which days'), rows = days.table!.rows.filter((r) => r.label.startsWith('ORAEC')), dates = rows.flatMap((r) => r.cells[0]!.split('; ')), nr = (d: string) => +d.match(/(\d+)$/)![1]!;
    expect([rows.length, dates.length]).toEqual([15, 24]);
    expect(dates.filter((d) => [9, 0].includes(nr(d) % 10)).length).toBe(3);
    expect(dates.filter((d) => nr(d) % 10 === 0).length).toBe(1);
  });

  it('give for the Ebers calendar one range of years for each place, eight years apart from the first year', () => {
    const t = finding('chronology', 'The rising in the Ebers').table!, years = (s: string) => s.match(/\d{4}/g)!.map(Number);
    const [north, south] = ['Memphis', 'Thebes'].map((p) => t.rows.find((r) => r.label.startsWith(p))!);
    const nine = (r: typeof north) => [...years(r!.cells[0]!), ...years(r!.cells[1]!)];
    expect([Math.max(...nine(north)), Math.min(...nine(north))]).toEqual([1541, 1534]);
    expect([Math.max(...nine(south)), Math.min(...nine(south))]).toEqual([1523, 1516]);
    expect(years(south!.cells[2]!)).toEqual([1531, 1524]);
  });

  it('find no sentence that joins wḫd.w and faeces, and few with the anus', async () => {
    const f = finding('greeks', 'Where the wḫd.w are'), corpus = await loadCorpus();
    const n = f.queries.map((q) => runQuery(corpus, q.all, q.scope).counts.reduce((a, b) => a + b, 0));
    expect(n).toEqual([17, 2, 4, 0]);
  });
});

it('the documents give the numbers that the projects have', () => {
  const sum = (f: (d: (typeof all)[number]['data']) => number) => all.reduce((a, p) => a + f(p.data), 0);
  const n = {
    claims: sum((d) => d.claims.length), sources: sum((d) => d.ancientSources.length), cases: sum((d) => d.cases.length), answers: sum((d) => d.cases.reduce((a, c) => a + c.hypotheses.length, 0)),
    foundations: sum((d) => d.foundations.length), findings: sum((d) => d.findings.length), connections: sum((d) => d.connections.length), comparisons: sum((d) => d.tables.length),
    pieces: sum((d) => d.cases.reduce((a, c) => a + c.evidence.length, 0)), groups: sum((d) => d.cases.reduce((a, c) => a + basesOf(d, c).length, 0)),
  };
  expect(doc('FEATURES.md')).toContain(`${n.claims} claims, ${n.sources} primary sources, ${n.cases} case studies with ${n.answers} reconstructed arguments, ${n.foundations} foundations, ${n.findings} findings, ${n.connections} connections, ${n.comparisons} comparisons`);
  expect(doc('EGYPTOLOGY_ARGUMENTS.md')).toContain(`There are ${n.foundations} in the nine projects`);
  expect(doc('EGYPTOLOGY_ARGUMENTS.md')).toContain(`The ${n.pieces} pieces in the ${n.cases} cases fall into ${n.groups} groups.`);
});
