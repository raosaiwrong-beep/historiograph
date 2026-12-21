import type { SourcePage } from '../domain/types';

/**
 * Quotation matching.
 *
 * A quotation counts as located only if its words occur in the source in the same
 * order. Typographic differences that carry no wording (line breaks, curly quotes,
 * ligatures, end-of-line hyphenation, dash length) are ignored; everything else is
 * reported. Offsets always refer to the original, unnormalized text.
 */

export type MatchKind = 'exact' | 'elided' | 'near' | 'none';

export interface DiffPart { kind: 'same' | 'missing' | 'added'; text: string }

export interface QuoteMatch {
  kind: MatchKind;
  start: number;
  end: number;
  /** Share of quotation words found, in order, in the matched passage. */
  similarity: number;
  /**
   * 'near':   word differences between source and quotation.
   * 'elided': the source passage with omitted words marked 'missing'.
   */
  diff?: DiffPart[];
}

export const NO_MATCH: QuoteMatch = { kind: 'none', start: -1, end: -1, similarity: 0 };

export const joinPages = (pages: SourcePage[]): string => pages.map((p) => p.text).join('\n\n');

export function pageAt(pages: SourcePage[], offset: number): { index: number; label: string; offsetInPage: number } | null {
  let base = 0;
  for (let i = 0; i < pages.length; i++) {
    const len = pages[i]!.text.length;
    if (offset <= base + len) return { index: i, label: pages[i]!.label, offsetInPage: Math.max(0, offset - base) };
    base += len + 2;
  }
  return null;
}

interface Normalized { text: string; map: Uint32Array }

const CHAR: Record<string, string> = {
  '‘': "'", '’': "'", '‚': "'", '‛': "'", '′': "'", '“': '"', '”': '"', '„': '"', '‟': '"', '″': '"', '«': '"', '»': '"',
  '–': '-', '—': '-', '‒': '-', '―': '-', '‐': '-', '‑': '-', '−': '-', 'ﬁ': 'fi', 'ﬂ': 'fl', 'ﬀ': 'ff', 'ﬃ': 'ffi', 'ﬄ': 'ffl', 'ﬅ': 'st', 'ﬆ': 'st',
};
const DROP = /[\u00AD\u200B-\u200D\uFEFF]/;
const SPACE = /\s/;

export function normalize(input: string): Normalized {
  const out: string[] = [];
  const map: number[] = [];
  const push = (s: string, at: number) => { for (const ch of s) { out.push(ch); map.push(at); } };
  for (let i = 0; i < input.length; i++) {
    const c = input[i]!;
    if (DROP.test(c)) continue;
    if (SPACE.test(c)) {
      if (out.length && out[out.length - 1] !== ' ') push(' ', i);
      continue;
    }
    const m = CHAR[c] ?? c;
    if (m === '-') {
      // Rejoin a word broken across lines: "philo-\nsophy".
      const rest = /^[^\S\n]*\n\s*(?=\p{Ll})/u.exec(input.slice(i + 1, i + 40));
      if (rest && i > 0 && /\p{L}/u.test(input[i - 1]!)) { i += rest[0].length; continue; }
      if (out[out.length - 1] === '-') continue; // "--" and "—" compare equal
    }
    push(m, i);
  }
  if (out[out.length - 1] === ' ') { out.pop(); map.pop(); }
  return { text: out.join(''), map: Uint32Array.from(map) };
}

const ELISION = /\s*(?:\[\s*(?:…|\.\s?\.\s?\.)\s*\]|…|\.\s?\.\s?\.\s?\.?)\s*/;

/** Removes quotation marks that enclose the whole string. */
const unwrap = (s: string): string => s.trim().replace(/^["'“‘](.*)["'”’]$/s, (_m, inner: string) => (/["“”]/.test(inner) ? _m : inner));

export function matchQuotation(quotation: string, source: string): QuoteMatch {
  const quote = unwrap(quotation);
  if (!quote || !source) return NO_MATCH;
  const src = normalize(source);
  const q = normalize(quote).text;
  if (!q) return NO_MATCH;
  const at = (n: number, endExclusive = false) => (endExclusive ? src.map[n - 1]! + 1 : src.map[n]!);

  let hit = src.text.indexOf(q);
  if (hit < 0) {
    // A sentence quoted from its middle often has its first letter's case changed.
    const flipped = (q[0] === q[0]!.toLowerCase() ? q[0]!.toUpperCase() : q[0]!.toLowerCase()) + q.slice(1);
    hit = src.text.indexOf(flipped);
  }
  if (hit >= 0) return { kind: 'exact', start: at(hit), end: at(hit + q.length, true), similarity: 1 };

  const segments = quote.split(ELISION).map((s) => normalize(s).text).filter((s) => s.length > 2);
  if (segments.length > 1) {
    const spans = locateSegments(segments, src.text);
    if (spans) {
      const diff: DiffPart[] = [];
      spans.forEach(([s, e], i) => {
        if (i) diff.push({ kind: 'missing', text: source.slice(at(spans[i - 1]![1] - 1) + 1, at(s)) });
        diff.push({ kind: 'same', text: source.slice(at(s), at(e, true)) });
      });
      return { kind: 'elided', start: at(spans[0]![0]), end: at(spans[spans.length - 1]![1], true), similarity: 1, diff };
    }
  }
  return nearMatch(quote.split(ELISION).join(' '), source);
}

/** Segments must occur in order, within a plausible distance of one another. */
function locateSegments(segments: string[], text: string): [number, number][] | null {
  const MAX_OMISSION = 6000;
  let from = 0;
  for (let attempt = 0; attempt < 50; attempt++) {
    const first = text.indexOf(segments[0]!, from);
    if (first < 0) return null;
    const spans: [number, number][] = [[first, first + segments[0]!.length]];
    let cursor = spans[0]![1];
    for (let i = 1; i < segments.length; i++) {
      const n = text.indexOf(segments[i]!, cursor);
      if (n < 0 || n - cursor > MAX_OMISSION) break;
      cursor = n + segments[i]!.length;
      spans.push([n, cursor]);
    }
    if (spans.length === segments.length) return spans;
    from = first + 1;
  }
  return null;
}

interface Token { word: string; start: number; end: number }
function tokenize(s: string): Token[] {
  const n = normalize(s);
  const out: Token[] = [];
  for (const m of n.text.matchAll(/[\p{L}\p{N}\p{M}]+(?:'[\p{L}]+)*/gu)) {
    out.push({ word: m[0].toLowerCase(), start: n.map[m.index]!, end: n.map[m.index + m[0].length - 1]! + 1 });
  }
  return out;
}

function nearMatch(quote: string, source: string): QuoteMatch {
  const q = tokenize(quote).slice(0, 400);
  if (q.length < 4) return NO_MATCH;
  const s = tokenize(source);
  // Vote for the window of the source sharing most word pairs with the quotation.
  const pairs = new Map<string, number[]>();
  for (let i = 0; i + 1 < q.length; i++) {
    const k = `${q[i]!.word} ${q[i + 1]!.word}`;
    const list = pairs.get(k);
    if (list) list.push(i); else pairs.set(k, [i]);
  }
  const bucket = Math.max(8, Math.ceil(q.length / 2));
  const votes = new Map<number, number>();
  for (let j = 0; j + 1 < s.length; j++) {
    const hits = pairs.get(`${s[j]!.word} ${s[j + 1]!.word}`);
    if (hits) for (const i of hits) { const b = Math.floor((j - i + q.length) / bucket); votes.set(b, (votes.get(b) ?? 0) + 1); }
  }
  let best = -1, bestVotes = 0;
  for (const [b, v] of votes) {
    const total = v + (votes.get(b + 1) ?? 0) * 0.5 + (votes.get(b - 1) ?? 0) * 0.5;
    if (total > bestVotes) { bestVotes = total; best = b; }
  }
  if (best < 0) return NO_MATCH;
  const lo = Math.max(0, best * bucket - q.length - bucket);
  const hi = Math.min(s.length, lo + q.length * 2 + bucket * 4);
  const steps = align(q.map((t) => t.word), s.slice(lo, hi).map((t) => t.word));
  const matched = steps.filter((x) => x.q >= 0 && x.s >= 0);
  if (!matched.length) return NO_MATCH;
  const similarity = matched.length / q.length;
  if (similarity < 0.6) return NO_MATCH;
  const first = matched[0]!.s, last = matched[matched.length - 1]!.s;
  const start = s[lo + first]!.start, end = s[lo + last]!.end;
  const diff: DiffPart[] = [];
  const add = (kind: DiffPart['kind'], text: string) => {
    const prev = diff[diff.length - 1];
    if (prev?.kind === kind) prev.text += ` ${text}`; else diff.push({ kind, text });
  };
  for (const st of steps) {
    if (st.s >= 0 && (st.s < first || st.s > last)) continue;
    if (st.q >= 0 && st.s >= 0) add('same', source.slice(s[lo + st.s]!.start, s[lo + st.s]!.end));
    else if (st.s >= 0) add('missing', source.slice(s[lo + st.s]!.start, s[lo + st.s]!.end));
    else add('added', quote.slice(q[st.q]!.start, q[st.q]!.end));
  }
  // Every word agrees, so the difference is punctuation only.
  return { kind: 'near', start, end, similarity, diff };
}

/** Semi-global alignment: the whole quotation against any stretch of the source. */
function align(q: string[], s: string[]): { q: number; s: number }[] {
  const w = s.length + 1;
  const cost = new Uint16Array((q.length + 1) * w);
  for (let i = 1; i <= q.length; i++) {
    cost[i * w] = i;
    for (let j = 1; j <= s.length; j++) {
      const diag = q[i - 1] === s[j - 1] ? cost[(i - 1) * w + j - 1]! : 0xfff0;
      cost[i * w + j] = Math.min(diag, cost[(i - 1) * w + j]! + 1, cost[i * w + j - 1]! + 1);
    }
  }
  let j = 0;
  for (let k = 0; k <= s.length; k++) if (cost[q.length * w + k]! < cost[q.length * w + j]!) j = k;
  const out: { q: number; s: number }[] = [];
  let i = q.length;
  while (i > 0) {
    const c = cost[i * w + j]!;
    if (j > 0 && q[i - 1] === s[j - 1] && c === cost[(i - 1) * w + j - 1]) { out.push({ q: --i, s: --j }); }
    else if (j > 0 && c === cost[i * w + j - 1]! + 1) out.push({ q: -1, s: --j });
    else out.push({ q: --i, s: -1 });
  }
  return out.reverse();
}

export const MATCH_LABEL: Record<MatchKind, string> = {
  exact: 'Exact match',
  elided: 'Exact match with marked omissions',
  near: 'Differs from the source',
  none: 'Not found in the source',
};
