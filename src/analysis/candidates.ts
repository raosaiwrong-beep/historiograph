import type { ClaimType } from '../domain/types';
import { sentences } from './text';

/**
 * Finds sentences that look like scholarly assertions, using cue phrases.
 *
 * Every candidate is a verbatim slice of the source, so a quotation can never be
 * invented here. Deciding whether a candidate is a claim worth recording, and
 * restating it, is left to the researcher.
 */

interface Cue { re: RegExp; reason: string; weight: number; type?: ClaimType }

const CUES: Cue[] = [
  { re: /\b(?:I|we) (?:think|believe|maintain|argue|contend|hold|suspect|conclude|am of opinion|are of opinion|do not see|cannot but)\b/i, reason: 'First-person assertion', weight: 3 },
  { re: /\b(?:this|the present) (?:article|paper|study|chapter|book|essay) (?:argues|shows|contends|demonstrates|suggests|proposes)\b/i, reason: 'States its own thesis', weight: 4 },
  { re: /\bthere is (?:no|little|good|every|sufficient) (?:evidence|reason|doubt|proof|sign|trace)\b/i, reason: 'Assesses evidence', weight: 3, type: 'historical' },
  { re: /\b(?:unquestionably|undoubtedly|manifestly|evidently|clearly|certainly|obviously|unavoidable inference|must have|cannot have|can only have)\b/i, reason: 'Strong certainty', weight: 2 },
  { re: /\b(?:erroneous|mistaken|untenable|unsupported|unfounded|fallacious|misconception|myth(?:ical)?|destitute of|in error|foolish|superficial)\b/i, reason: 'Rejects a view', weight: 2.5, type: 'historiographical' },
  { re: /\b(?:borrowed|derived|deriv(?:es|ation)|originat(?:ed|es)|imported|inherited|influence(?:d)? (?:of|by|on)|owe[sd]?|indebted|source of|came (?:into|from)|learn(?:t|ed) (?:[\p{L}]+ ){0,4}from|(?:took|taken) (?:[\p{L}]+ ){0,4}from)\b/iu, reason: 'Claims an origin or influence', weight: 2.5, type: 'causal' },
  { re: /\b(?:according to|as .{3,30} (?:says|argues|maintains|holds|observes)|we are told|it (?:has been|is) (?:said|assumed|argued|claimed|pointed out|maintained))\b/i, reason: 'Reports another view', weight: 1.5, type: 'historiographical' },
  { re: /\b(?:by .{2,30} (?:I|we) mean|is not itself|cannot be called|properly called|in the sense of|is to be understood as|does not mean)\b/i, reason: 'Defines a term', weight: 2.5, type: 'definitional' },
  { re: /\b(?:we (?:should|must|ought)|it is necessary to|the proper method|should be studied|must be read)\b/i, reason: 'Methodological direction', weight: 1.5, type: 'methodological' },
  { re: /\b(?:however|nevertheless|on the contrary|yet|whereas|rather than|not .{3,60} but)\b/i, reason: 'Contrast', weight: 0.8 },
  { re: /\b(?:therefore|consequently|hence|thus|it follows|accordingly|be concluded)\b/i, reason: 'Draws a conclusion', weight: 1.2 },
  { re: /\b(?:probably|perhaps|apparently|it seems|likely|it is possible)\b/i, reason: 'Hedged', weight: 0.5 },
];

export interface Candidate {
  text: string;
  start: number;
  end: number;
  score: number;
  reasons: string[];
  type: ClaimType;
}

export function findCandidates(source: string, focus: string[] = [], limit = 40): Candidate[] {
  const focusRe = focus.map((f) => f.trim()).filter((f) => f.length > 2)
    .map((f) => ({ word: f, re: new RegExp(`(?<![\\p{L}])${f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'iu') }));
  const found: Candidate[] = [];
  for (const s of sentences(source)) {
    const words = s.text.split(/\s+/).length;
    if (words < 8 || words > 130) continue;
    const hits = CUES.filter((c) => c.re.test(s.text));
    if (!hits.length) continue;
    let score = hits.reduce((n, h) => n + h.weight, 0);
    const reasons = hits.map((h) => h.reason);
    const mentioned = focusRe.filter((f) => f.re.test(s.text)).map((f) => f.word);
    if (mentioned.length) { score += Math.min(3, mentioned.length * 1.2); reasons.push(`Mentions ${mentioned.slice(0, 3).join(', ')}`); }
    if (score < 2) continue;
    const typed = hits.filter((h) => h.type).sort((a, b) => b.weight - a.weight)[0];
    found.push({ ...s, score, reasons, type: typed?.type ?? 'interpretive' });
  }
  return found.sort((a, b) => b.score - a.score).slice(0, limit).sort((a, b) => a.start - b.start);
}
