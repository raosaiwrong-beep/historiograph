import type { Claim, Confidence, ID, ProjectData, Relation, SourceMeta, SourceText, StatusEvent, VerificationStatus } from './types';
import { joinPages, matchQuotation, pageAt, type QuoteMatch } from '../analysis/quoteMatch';
import { now } from './util';

/**
 * Editorial rules that every part of the interface goes through.
 */

/** Why a relation cannot be saved yet. An empty list means that it can. */
export function relationProblems(r: Pick<Relation, 'from' | 'to' | 'type' | 'basis' | 'rationale' | 'evidenceQuote' | 'evidencePublicationId'>, existing: Relation[] = [], selfId?: ID): string[] {
  const out: string[] = [];
  if (!r.from || !r.to) out.push('Choose both claims.');
  else if (r.from === r.to) out.push('A claim cannot be related to itself.');
  if (r.type === 'influences' && r.basis !== 'documented') out.push('Influence must be documented. Without evidence, record “Conceptually similar to” instead.');
  if (r.type === 'similar' && r.basis === 'documented') out.push('“Conceptually similar to” records a reader’s observation, so its basis is always inferred.');
  if (r.basis === 'documented' && (!r.evidenceQuote?.trim() || !r.evidencePublicationId)) out.push('A documented relation needs the words that state it and the publication they come from.');
  if (!r.rationale.trim()) out.push('Explain the relation in a sentence or two.');
  if (r.from && r.to && existing.some((e) => e.id !== selfId && e.from === r.from && e.to === r.to && e.type === r.type)) out.push('This relation is already recorded.');
  return out;
}

/** Turns a source division into a citation, never passing off file positions as pages. */
export function placeFor(meta: Pick<SourceMeta, 'labelKind' | 'kind'>, label: string): Pick<Claim, 'page' | 'locator'> {
  if (meta.labelKind === 'printed' && /^[0-9ivxlcdm]+$/i.test(label)) return { page: label, locator: undefined };
  if (meta.labelKind === 'sequence') return { page: undefined, locator: label === 'Full text' ? undefined : `${label} (position in file, not a printed page)` };
  return { page: undefined, locator: label.replace(/ \([ivx]+\)$/, '') };
}

/** Looks for the claim's quotation in the texts attached to its publication. */
export function locateClaim(quotation: string, texts: SourceText[], prefer?: ID): { match: QuoteMatch; sourceId?: ID; label?: string } {
  let best: { match: QuoteMatch; sourceId?: ID; label?: string } = { match: { kind: 'none', start: -1, end: -1, similarity: 0 } };
  const rank = { exact: 3, elided: 2, near: 1, none: 0 };
  for (const t of [...texts].sort((a, b) => Number(b.id === prefer) - Number(a.id === prefer))) {
    const match = matchQuotation(quotation, joinPages(t.pages));
    if (rank[match.kind] > rank[best.match.kind] || (match.kind === best.match.kind && match.similarity > best.match.similarity))
      best = { match, sourceId: t.id, label: pageAt(t.pages, match.start)?.label };
    if (match.kind === 'exact') break;
  }
  return best;
}

const event = (status: VerificationStatus, by: StatusEvent['by'], note?: string): StatusEvent => ({ status, at: now(), by, note });

/** A person's decision. This is the only function that can produce "verified". */
export const judge = (claim: Claim, status: VerificationStatus, note?: string, confidence?: Confidence): Claim => ({
  ...claim, status, confidence: confidence ?? claim.confidence, updatedAt: now(), history: [...claim.history, event(status, 'researcher', note?.trim() || undefined)],
});

/**
 * Applies an edit. A new or changed quotation is matched again; a change to the
 * quotation or restatement of a reviewed claim withdraws the review, because the
 * judgement was about the earlier wording.
 */
export function applyEdit(next: Claim, previous: Claim | undefined, texts: SourceText[]): Claim {
  const c = { ...next, updatedAt: now() };
  const wording = !previous || previous.quotation !== c.quotation || previous.publicationId !== c.publicationId;
  const reading = !!previous && previous.normalized !== c.normalized;
  if (previous && !wording && !reading) return c;
  const { match, sourceId } = locateClaim(c.quotation, texts, c.anchor?.sourceId);
  const found = match.kind === 'exact' || match.kind === 'elided';
  c.anchor = match.kind === 'none' || !sourceId ? undefined : { sourceId, start: match.start, end: match.end };
  const status: VerificationStatus = found ? 'located' : 'unverified';
  if (!previous) return { ...c, status, history: found ? [event('located', 'system', 'The quotation was matched in the attached source text.')] : [event('unverified', 'system', texts.length ? 'The quotation was not matched word for word in the attached text.' : 'No source text is attached.')] };
  const reviewed = previous.status === 'verified' || previous.status === 'disputed' || previous.status === 'insufficient';
  if (!wording && !reviewed) return c;
  if (status === previous.status) return c;
  return { ...c, status, history: [...c.history, event(status, 'system', reviewed ? `The ${wording ? 'quotation' : 'restatement'} was edited, so the earlier review no longer applies.` : found ? 'The quotation was matched in the attached source text.' : 'The quotation is no longer matched in the attached source text.')] };
}

/** Claims in the order a careful reader would check them. */
export function reviewQueue(data: ProjectData): Claim[] {
  const order: Record<VerificationStatus, number> = { disputed: 1, unverified: 2, located: 0, insufficient: 3, verified: 4 };
  const weight = (c: Claim) => data.relations.filter((r) => r.from === c.id || r.to === c.id).length;
  return data.claims.filter((c) => c.status === 'located' || c.status === 'unverified').sort((a, b) => order[a.status] - order[b.status] || weight(b) - weight(a));
}
