import type { ID, ProjectData } from '../domain/types';
import { cosine, sharedTerms, tfidf } from './text';

export interface SimilarPair { from: ID; to: ID; score: number; terms: string[]; concepts: string[] }

/**
 * Pairs of claims from different publications that use similar language and have no
 * recorded relation. This is resemblance and nothing more: it is only ever saved
 * as an inferred "Conceptually similar" link, never as influence.
 */
export function similarPairs(data: ProjectData, limit = 8, threshold = 0.16): SimilarPair[] {
  const { claims, relations, concepts } = data;
  const linked = new Set(relations.flatMap((r) => [`${r.from}|${r.to}`, `${r.to}|${r.from}`]));
  const names = new Map(concepts.map((c) => [c.id, c.name]));
  const vectors = tfidf(claims.map((c) => `${c.normalized} ${c.normalized} ${c.quotation}`));
  const out: SimilarPair[] = [];
  for (let i = 0; i < claims.length; i++) for (let j = i + 1; j < claims.length; j++) {
    const a = claims[i]!, b = claims[j]!;
    if (a.publicationId === b.publicationId || linked.has(`${a.id}|${b.id}`)) continue;
    const common = a.conceptIds.filter((c) => b.conceptIds.includes(c));
    const score = cosine(vectors[i]!, vectors[j]!) + common.length * 0.04;
    if (score < threshold) continue;
    out.push({ from: a.id, to: b.id, score, terms: sharedTerms(vectors[i]!, vectors[j]!), concepts: common.map((c) => names.get(c)!).filter(Boolean) });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, limit);
}
