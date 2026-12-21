import { describe, expect, it } from 'vitest';
import { buildDemo } from '../../src/demo/dataset';
import { joinPages, matchQuotation } from '../../src/analysis/quoteMatch';
import { relationProblems } from '../../src/domain/rules';

const { data, texts } = buildDemo();
const text = new Map(texts.map((t) => [t.id, joinPages(t.pages)]));
const textOf = (pub: string) => data.sources.filter((s) => s.publicationId === pub).map((s) => text.get(s.id)!).join('\n\n');

describe('demonstration project', () => {
  it('every quotation is in its attached source; only the known misquotation differs', () => {
    for (const c of data.claims) expect([c.id, matchQuotation(c.quotation, textOf(c.publicationId)).kind]).toEqual([c.id, c.id === 'dc25' ? 'near' : 'exact']);
    expect(data.claims.find((c) => c.id === 'dc25')!.status).toBe('disputed');
  });
  it('every documented relation quotes words found in the named publication', () => {
    for (const r of data.relations.filter((x) => x.basis === 'documented')) expect(matchQuotation(r.evidenceQuote!, textOf(r.evidencePublicationId!)).kind).toMatch(/exact|elided/);
  });
  it('obeys the app’s own rules', () => {
    for (const r of data.relations) expect([r.id, relationProblems(r, data.relations, r.id)]).toEqual([r.id, []]);
  });
  it('gives no page numbers, since the transcriptions have none', () => expect(data.claims.filter((c) => c.page)).toEqual([]));
  it('labels its own work as demonstration content', () => {
    expect(data.project.isDemo).toBe(true);
    for (const x of [...data.claims.map((c) => c.normalizedOrigin), ...data.relations.map((r) => r.origin), ...data.controversies.map((v) => v.origin)]) expect(x).toBe('demo');
    for (const h of data.claims.flatMap((c) => c.history)) expect(h.by).not.toBe('researcher');
  });
  it('has no broken references', () => {
    const c = new Set(data.claims.map((x) => x.id)), p = new Set(data.publications.map((x) => x.id)), k = new Set(data.concepts.map((x) => x.id));
    for (const x of data.claims) { expect(p.has(x.publicationId)).toBe(true); x.conceptIds.forEach((i) => expect(k.has(i)).toBe(true)); }
    for (const r of data.relations) expect(c.has(r.from) && c.has(r.to)).toBe(true);
    for (const v of data.controversies) v.positions.flatMap((q) => q.claimIds).forEach((i) => expect(c.has(i)).toBe(true));
  });
});
