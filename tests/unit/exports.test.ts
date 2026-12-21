import { describe, expect, it } from 'vitest';
import { toCsv } from '../../src/export/csv';
import { DEFAULT_REPORT, claimsCsv, controversiesCsv, controversyMarkdown, graphJson, graphMl, markdownReport, relationsCsv, timelineCsv } from '../../src/export/reports';
import { toBibtex } from '../../src/export/bibliography';
import { reportHtml } from '../../src/export/html';
import { buildDemo } from '../../src/demo/dataset';
import { claim, project, pub } from './helpers';

const { data } = buildDemo();

describe('exports keep citations and status', () => {
  it('CSV escapes quotes and defuses spreadsheet formulas', () => {
    const csv = toCsv(['a'], [['say "hi", you'], ['=HYPERLINK("x")']]);
    expect(csv).toContain('"say ""hi"", you"');
    expect(csv).not.toMatch(/(^|\n)"?=HYPERLINK/);
  });
  it('claims CSV has one row per claim with quotation and status', () => {
    const csv = claimsCsv(data);
    for (const c of data.claims) expect(csv).toContain(c.quotation.slice(0, 30).replace(/"/g, '""'));
    expect(csv).toMatch(/Manually verified/);
  });
  it('relations state their basis everywhere', () => {
    expect(relationsCsv(data)).toMatch(/documented/i);
    expect(graphMl(data)).toMatch(/inferred/);
    const g = JSON.parse(graphJson(data));
    expect(JSON.stringify(g)).toMatch(/"basis":\s*"inferred"/);
  });
  it('GraphML escapes markup', () => {
    const xml = graphMl(project({ publications: [pub('a', 1900)], claims: [claim('1', 'a', 'A < B & "C"')] }));
    expect(xml).toContain('A &lt; B &amp;');
  });
  it('timeline and controversy tables have content', () => {
    expect(timelineCsv(data).split('\n').length).toBeGreaterThan(data.claims.length);
    expect(controversiesCsv(data)).toMatch(/Independent origin/);
    expect(controversyMarkdown(data.controversies[0]!, data)).toMatch(/Unresolved/i);
  });
  it('the report distinguishes documented from inferred and resolves claim references', () => {
    const md = markdownReport(data, DEFAULT_REPORT, new Date('2026-12-21'));
    expect(md).toMatch(/Inferred/i);
    expect(md).toMatch(/Documented/i);
    expect(md).not.toContain('[[claim:');
    expect(md).toMatch(/not evidence that the position is correct/);
  });
  it('"only verified" leaves the others out', () => {
    const md = markdownReport(data, { ...DEFAULT_REPORT, onlyVerified: true, relations: false, controversies: false, concepts: false, gaps: false, notes: false });
    expect(md).toContain(data.claims.find((c) => c.status === 'verified')!.normalized);
    expect(md).not.toContain(data.claims.find((c) => c.status === 'located')!.normalized);
  });
  it('BibTeX keys are unique', () => {
    const keys = [...toBibtex(data.publications).matchAll(/^@\w+\{([^,]+),/gm)].map((m) => m[1]);
    expect(new Set(keys).size).toBe(data.publications.length);
  });
  it('HTML export escapes content', () => {
    const html = reportHtml('# T\n\n<script>alert(1)</script> & text', 'T <b>');
    expect(html).not.toContain('<script>alert');
    expect(html).toContain('&lt;script&gt;');
  });
});
