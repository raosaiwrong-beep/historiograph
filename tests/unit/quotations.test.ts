import { describe, expect, it } from 'vitest';
import { joinPages, matchQuotation, pageAt } from '../../src/analysis/quoteMatch';
import { gateQuotations } from '../../src/ai/tasks';
import { findCandidates } from '../../src/analysis/candidates';

const src = 'The Greeks, it is said, learned geometry from Egypt. They did not, however, learn philosophy there; for philosophy is “the love of wisdom,” and wis-\ndom is not carried in ships.';

describe('quotation matching', () => {
  it('finds exact wording and returns its position in the source', () => {
    const m = matchQuotation('learned geometry from Egypt', src);
    expect(m.kind).toBe('exact');
    expect(src.slice(m.start, m.end)).toBe('learned geometry from Egypt');
  });
  it('ignores quotation-mark style, line breaks and end-of-line hyphenation', () => {
    expect(matchQuotation('philosophy is "the love of wisdom," and wisdom is not carried in ships', src).kind).toBe('exact');
  });
  it('accepts a marked omission and reports it as such', () => {
    expect(matchQuotation('The Greeks … learned geometry from Egypt', src).kind).toBe('elided');
  });
  it('reports a changed word as a difference, never as a match', () => {
    const m = matchQuotation('They did, however, learn philosophy there', src);
    expect(m.kind).toBe('near');
    expect(m.diff?.some((d) => d.kind === 'missing' && /not/.test(d.text))).toBe(true);
  });
  it('does not match invented wording', () => {
    expect(matchQuotation('Pythagoras sailed to Babylon and studied with the Magi for twelve years', src).kind).toBe('none');
    expect(matchQuotation('', src).kind).toBe('none');
  });
  it('does not match elided fragments in the wrong order', () => {
    expect(matchQuotation('carried in ships … The Greeks, it is said', src).kind).not.toMatch(/exact|elided/);
  });
  it('maps an offset to its page', () => {
    const pages = [{ label: '7', text: 'abc' }, { label: '8', text: 'defgh' }];
    expect(pageAt(pages, joinPages(pages).indexOf('fg'))?.label).toBe('8');
  });
});

describe('quotation gate for model output', () => {
  const raw = (quotation: string, restatement = 'A restatement.') => ({ quotation, restatement, type: 'causal' as const, confidence: 'high' as const, concepts: [], attributed_to: '' });
  const pages = [{ label: '1', text: src }];
  it('drops invented, altered and unrestated proposals', () => {
    const { accepted, rejected } = gateQuotations([raw('learned geometry from Egypt'), raw('Thales founded a school of priests'), raw('They did, however, learn philosophy there'), raw('learned geometry', ' ')], pages);
    expect(accepted).toHaveLength(1);
    expect(rejected).toHaveLength(3);
  });
  it('stores the wording of the source, not the wording of the model', () => {
    const { accepted } = gateQuotations([raw('philosophy is "the love of wisdom,"')], pages);
    expect(accepted[0]!.quotation).toBe('philosophy is “the love of wisdom,”');
  });
  it('survives malformed answers', () => {
    expect(gateQuotations([{} as never], pages).accepted).toHaveLength(0);
  });
});

describe('rule-based candidates', () => {
  it('returns verbatim sentences with correct positions', () => {
    const list = findCandidates(src + ' It must therefore be concluded that Greek thought arose independently of the Orient.');
    expect(list.length).toBeGreaterThan(0);
    const all = src + ' It must therefore be concluded that Greek thought arose independently of the Orient.';
    for (const c of list) expect(all.slice(c.start, c.end)).toBe(c.text);
  });
});
