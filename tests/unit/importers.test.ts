import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanDoi, importBibtex } from '../../src/importers/bibtex';
import { importRis } from '../../src/importers/ris';
import { parseText } from '../../src/importers/text';
import { findDuplicate, importFile, toPublication } from '../../src/importers';
import { lookupDoi, mapCrossref, mapOpenAlex } from '../../src/importers/registries';
import { toBibtex, toRis } from '../../src/export/bibliography';

describe('BibTeX', () => {
  it('reads nested braces, accents, strings, concatenation and corporate names', () => {
    const { records, warnings } = importBibtex(String.raw`
      @string{cup = "Cambridge University Press"}
      @comment{ignored}
      @book{a, title = {The {Greek} Philosophers}, author = {M{\"u}ller, Karl and {Royal Society} and Jean de La Fontaine}, year = 1882, publisher = cup # { Ltd}}
      @article{b, title="On Water", author="Smith, A.", journal="Isis", pages="1--20", doi="https://doi.org/10.1000/XYZ", date="1999-05"}`);
    expect(warnings).toEqual([]);
    expect(records).toHaveLength(2);
    expect(records[0]).toMatchObject({ title: 'The Greek Philosophers', year: 1882, publisher: 'Cambridge University Press Ltd' });
    expect(records[0]!.authors[0]).toEqual({ family: 'Müller', given: 'Karl' });
    expect(records[0]!.authors[1]!.family).toBe('Royal Society');
    expect(records[1]).toMatchObject({ containerTitle: 'Isis', pages: '1–20', doi: '10.1000/XYZ', year: 1999 });
  });
  it('recovers after a broken entry and says so', () => {
    const { records, warnings } = importBibtex('@book{a, title = {Unclosed\n\n@book{b, title={Fine}, year={2000}}');
    expect(warnings.length).toBeGreaterThan(0);
    expect(records.some((r) => r.title === 'Fine')).toBe(true);
  });
  it('round-trips through export', () => {
    const p = toPublication(importBibtex('@book{x, title={Ways & Means: 100% \\_ real}, author={Müller, Karl}, year={1882}}').records[0]!, 'p');
    const back = importBibtex(toBibtex([p])).records[0]!;
    expect(back).toMatchObject({ title: p.title, year: 1882, authors: p.authors });
  });
});

describe('RIS', () => {
  it('reads records and round-trips', () => {
    const { records } = importRis('TY  - JOUR\nAU  - Heath, Thomas\nTI  - Greek Geometry\nJO  - Isis\nPY  - 1921/03\nSP  - 10\nEP  - 30\nDO  - 10.1000/abc\nER  - \n\nTY  - BOOK\nTI  - Second\nER  -');
    expect(records).toHaveLength(2);
    expect(records[0]).toMatchObject({ type: 'article', title: 'Greek Geometry', year: 1921, pages: '10–30' });
    const back = importRis(toRis([toPublication(records[0]!, 'p')])).records[0]!;
    expect(back).toMatchObject({ title: 'Greek Geometry', year: 1921, pages: '10–30', doi: '10.1000/abc' });
  });
});

describe('text files', () => {
  it('uses printed page numbers only when the file marks them', () => {
    const p = parseText('[p. 12]\nFirst page.\n[p. 13]\nSecond page.');
    expect(p.labelKind).toBe('printed');
    expect(p.pages.map((x) => x.label)).toEqual(['12', '13']);
    expect(parseText('No page marks here.').labelKind).toBe('sequence');
  });
  it('divides Markdown by heading', () => {
    const p = parseText('# Title\n\nIntro\n\n## One\n\nBody', true);
    expect(p).toMatchObject({ labelKind: 'section', title: 'Title' });
  });
  it('marks a record made from a file as incomplete instead of inventing details', async () => {
    const r = await importFile(new File(['Some words.'], 'my_notes.txt'), 'p', []);
    expect(r.records[0]).toMatchObject({ title: 'my notes', year: null, incomplete: true, authors: [] });
    expect(r.warnings.join()).toMatch(/Complete the record/);
  });
  it('rejects unsupported and empty files', async () => {
    await expect(importFile(new File(['x'], 'a.docx'), 'p', [])).rejects.toThrow(/not a supported type/);
    await expect(importFile(new File([], 'a.txt'), 'p', [])).rejects.toThrow(/empty/);
  });
});

describe('DOI lookup (mocked responses)', () => {
  afterEach(() => vi.unstubAllGlobals());
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
  it('cleans DOIs', () => {
    expect(cleanDoi('https://doi.org/10.1086/354321')).toBe('10.1086/354321');
    expect(cleanDoi('not a doi')).toBe('');
  });
  it('maps both registries', () => {
    expect(mapCrossref({ type: 'journal-article', title: ['A <i>B</i>'], author: [{ family: 'X', given: 'Y' }], issued: { 'date-parts': [[1999]] }, page: '1-2' })).toMatchObject({ type: 'article', title: 'A B', year: 1999, pages: '1–2' });
    expect(mapCrossref({ title: ['<i>A Book, 1840-1883</i>. Nancy Tomes'] }).title).toBe('A Book, 1840-1883. Nancy Tomes');
    expect(mapOpenAlex({ type: 'article', title: 'T', authorships: [{ author: { display_name: 'Ada Lovelace' } }], publication_year: 2001 })).toMatchObject({ authors: [{ family: 'Lovelace', given: 'Ada' }], year: 2001 });
  });
  it('asks a second time after a dropped connection or a busy answer', async () => {
    for (const first of [() => { throw new TypeError('dropped'); }, () => reply({}, 503)]) {
      let calls = 0;
      vi.stubGlobal('fetch', vi.fn(async () => (calls++ ? reply({ message: { title: ['Found:'], subtitle: ['Late'] } }) : first())));
      expect(await lookupDoi('10.1000/x')).toMatchObject({ from: 'Crossref', record: { title: 'Found: Late' } });
      expect(calls).toBe(2);
    }
  });
  it('falls back to OpenAlex when Crossref has no record', async () => {
    vi.stubGlobal('fetch', vi.fn(async (u: string) => (u.includes('crossref') ? reply({}, 404) : reply({ title: 'Found', publication_year: 1990 }))));
    expect(await lookupDoi('10.1000/x')).toMatchObject({ from: 'OpenAlex', record: { title: 'Found', doi: '10.1000/x' } });
  });
  it('reports failure and returns no record when nothing answers', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('network'); }));
    const r = await lookupDoi('10.1000/x');
    expect(r).not.toHaveProperty('record');
    expect((r as { failures: string[] }).failures).toHaveLength(2);
  });
});

it('recognizes duplicates by DOI or by title and year', () => {
  const a = toPublication({ type: 'book', title: 'The Greek Philosophers', authors: [], year: 1882, doi: '10.1/A', tags: [], recordSource: 'manual' }, 'p');
  expect(findDuplicate({ ...a, title: 'Other', doi: '10.1/a' }, [a])).toBe(a);
  expect(findDuplicate({ ...a, title: 'the greek philosophers', doi: undefined }, [a])).toBe(a);
  expect(findDuplicate({ ...a, title: 'Another', doi: undefined }, [a])).toBeUndefined();
});
