import { describe, expect, it } from 'vitest';
import { applyEdit, judge, locateClaim, placeFor, relationProblems, reviewQueue } from '../../src/domain/rules';
import { formatPeriod, formatYear, parseYear } from '../../src/domain/dates';
import { parsePeople } from '../../src/domain/citation';
import { claim, project, relation, text } from './helpers';

const base = { from: 'a', to: 'b', rationale: 'Because.', basis: 'inferred' as const };

describe('relations', () => {
  it('refuses influence that is not documented', () => {
    expect(relationProblems({ ...base, type: 'influences' }).join()).toMatch(/must be documented/);
    expect(relationProblems({ ...base, type: 'influences', basis: 'documented', evidenceQuote: 'I follow A', evidencePublicationId: 'x' })).toEqual([]);
  });
  it('refuses "documented" without words and a publication', () => {
    expect(relationProblems({ ...base, type: 'supports', basis: 'documented' })).toHaveLength(1);
    expect(relationProblems({ ...base, type: 'supports', basis: 'documented', evidenceQuote: 'words' })).toHaveLength(1);
  });
  it('keeps similarity inferred', () => {
    expect(relationProblems({ ...base, type: 'similar', basis: 'documented', evidenceQuote: 'w', evidencePublicationId: 'x' })).toHaveLength(1);
  });
  it('refuses self-relations, duplicates and missing reasons', () => {
    expect(relationProblems({ ...base, to: 'a', type: 'supports' })).toHaveLength(1);
    expect(relationProblems({ ...base, type: 'supports' }, [relation('r', 'a', 'b', 'supports')])).toHaveLength(1);
    expect(relationProblems({ ...base, type: 'supports' }, [relation('r', 'a', 'b', 'supports')], 'r')).toEqual([]);
    expect(relationProblems({ ...base, type: 'supports', rationale: ' ' })).toHaveLength(1);
  });
});

describe('verification', () => {
  const texts = [text('s', 'Water is the origin of all things.')];
  it('an automatic match yields "source located", never "verified"', () => {
    const c = applyEdit(claim('a', 'x', 'All is water', { quotation: 'Water is the origin of all things' }), undefined, texts);
    expect(c.status).toBe('located');
    expect(c.history.at(-1)?.by).toBe('system');
    expect(c.anchor).toMatchObject({ sourceId: 's', start: 0 });
  });
  it('without a match the claim stays unverified', () => {
    expect(applyEdit(claim('a', 'x', 'n', { quotation: 'Fire is the origin' }), undefined, texts).status).toBe('unverified');
    expect(applyEdit(claim('a', 'x', 'n', { quotation: 'Water' }), undefined, []).status).toBe('unverified');
  });
  it('a person’s judgement is recorded with its reason', () => {
    const c = judge(claim('a', 'x', 'n'), 'verified', ' compared with the 1st ed. ');
    expect(c.status).toBe('verified');
    expect(c.history.at(-1)).toMatchObject({ by: 'researcher', note: 'compared with the 1st ed.' });
  });
  it('changing the wording or the restatement withdraws the review', () => {
    const v = judge(applyEdit(claim('a', 'x', 'All is water', { quotation: 'Water is the origin of all things' }), undefined, texts), 'verified');
    expect(applyEdit({ ...v, normalized: 'All is fire' }, v, texts).status).toBe('located');
    expect(applyEdit({ ...v, quotation: 'Fire is all' }, v, texts).status).toBe('unverified');
    expect(applyEdit({ ...v, notes: 'a private remark' }, v, texts).status).toBe('verified');
  });
  it('prefers an exact match over a near one', () => {
    expect(locateClaim('Water is the origin of all things', [text('n', 'Water is not the origin of all these things'), ...texts]).sourceId).toBe('s');
  });
  it('queues only claims that still need a check', () => {
    const d = project({ claims: [claim('a', 'x', '1', { status: 'verified' }), claim('b', 'x', '2', { status: 'located' }), claim('c', 'x', '3')] });
    expect(reviewQueue(d).map((c) => c.id)).toEqual(['b', 'c']);
  });
});

describe('places and dates', () => {
  it('never turns a position in a file into a page number', () => {
    expect(placeFor({ labelKind: 'sequence', kind: 'pdf' }, '12').page).toBeUndefined();
    expect(placeFor({ labelKind: 'sequence', kind: 'pdf' }, '12').locator).toMatch(/not a printed page/);
    expect(placeFor({ labelKind: 'printed', kind: 'pdf' }, 'xii').page).toBe('xii');
    expect(placeFor({ labelKind: 'section', kind: 'excerpt' }, 'Book II').locator).toBe('Book II');
  });
  it('reads and writes BCE years', () => {
    expect(parseYear('430 BCE')).toBe(-430);
    expect(parseYear('430 BC')).toBe(-430);
    expect(parseYear('1904')).toBe(1904);
    expect(parseYear('unknown')).toBeNull();
    expect(formatYear(-430)).toBe('430 BCE');
    expect(formatPeriod(-624, -547)).toMatch(/624–547 BCE/);
  });
  it('keeps name particles and mononyms', () => {
    expect(parsePeople('Herodotus')).toEqual([{ family: 'Herodotus' }]);
    expect(parsePeople('Burnet, John; West, Martin L.').map((p) => p.family)).toEqual(['Burnet', 'West']);
  });
});
