import type { CaseEvidence, Hypothesis, ID, Rating, ResearchCase } from '../domain/types';

/** The reader's judgement where there is one, otherwise the recorded one. An empty cell says nothing. */
export const ratingOf = (e: CaseEvidence, hypothesis: ID, own: boolean): Rating => (own ? e.own?.[hypothesis] : undefined) ?? e.ratings[hypothesis] ?? 'silent';

/** Evidence that bears on every answer in the same way cannot help to choose between them. */
export const separates = (e: CaseEvidence, hypotheses: Hypothesis[], own: boolean): boolean => new Set(hypotheses.map((h) => ratingOf(e, h.id, own))).size > 1;

export function tally(c: ResearchCase, hypothesis: ID, own: boolean): Record<Rating, number> {
  const n: Record<Rating, number> = { favours: 0, compatible: 0, against: 0, silent: 0 };
  for (const e of c.evidence) n[ratingOf(e, hypothesis, own)]++;
  return n;
}
