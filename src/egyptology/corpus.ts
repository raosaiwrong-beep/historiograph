import type { QueryScope } from '../domain/types';
import { matchesQuery } from '../domain/util';

/**
 * Word index of the Egyptian corpus: the words of every text in their order. It is made by
 * scripts/build-corpus-index.mjs from the ORAEC edition and loaded only when needed.
 */
/** Headings of the counts by period, in the order of the index. */
export const PERIODS = ['Old Kingdom', 'First Intermediate Period', 'Middle Kingdom', 'Second Intermediate Period', 'New Kingdom', 'Third Intermediate Period', 'Late Period and after', 'Not dated to one period'];

export interface CorpusLemma { id: string; form: string; /** Meaning, in German as in the corpus. */ gloss: string; /** Occurrences. */ n: number; texts: number[]; /** Place in the order of frequency, which is its number in the running text. */ rank: number }
export interface CorpusText { oraec: string; title: string; period: number; date: string; place: string; type: string }
export interface Corpus {
  source: string;
  periods: string[];
  /** Words and texts per period. */
  words: number[];
  totals: number[];
  texts: CorpusText[];
  lemmas: CorpusLemma[];
  byLemma: Map<string, CorpusLemma>;
  /** The words of all texts in their order, as ranks of lemmas; `start` says where each text begins. */
  tokens: Int32Array;
  start: Uint32Array;
}

interface Raw { source: string; periods: string[]; words: number[]; dates: string[]; places: string[]; types: string[]; texts: [number, string, number, number, number, number][]; lemmas: [string, string, string][]; lines: string[] }

/** Marks in the running text: the end of a sentence, and a word without a lemma number. */
const BREAK = -2, UNKNOWN = -1;

/** Undoes the code of scripts/corpus-code.mjs. */
function decode(lines: string[], total: number): { tokens: Int32Array; start: Uint32Array } {
  const digit = new Int16Array(128).fill(-1);
  let base = 0;
  for (let c = 33; c < 127; c++) if (!'!#"\\<>&'.includes(String.fromCharCode(c))) digit[c] = base++;
  const one = 40, two = 38, tokens = new Int32Array(total), start = new Uint32Array(lines.length + 1);
  let n = 0;
  lines.forEach((line, t) => {
    start[t] = n;
    for (let i = 0; i < line.length; i++) {
      const c = line.charCodeAt(i), d = digit[c]!;
      const next = () => digit[line.charCodeAt(++i)]!;
      if (c === 33) tokens[n++] = BREAK;
      else if (c === 35) tokens[n++] = UNKNOWN;
      else if (d < one) tokens[n++] = d;
      else if (d < one + two) tokens[n++] = one + (d - one) * base + next();
      else { const high = next(); tokens[n++] = one + two * base + ((d - one - two) * base + high) * base + next(); }
    }
    tokens[n++] = BREAK;
  });
  start[lines.length] = n;
  return { tokens: tokens.subarray(0, n), start };
}

export function readCorpus(json: string): Corpus {
  const r = JSON.parse(json) as Raw;
  const texts = r.texts.map(([n, title, period, d, p, t]): CorpusText => ({ oraec: String(n), title, period, date: r.dates[d]!, place: r.places[p]!, type: r.types[t]! }));
  const lemmas = r.lemmas.map(([id, form, gloss], rank): CorpusLemma => ({ id, form, gloss, rank, n: 0, texts: [] }));
  const { tokens, start } = decode(r.lines, r.lines.reduce((n, l) => n + l.length + 1, 0));
  for (let t = 0; t < texts.length; t++) for (let i = start[t]!; i < start[t + 1]!; i++) {
    const l = lemmas[tokens[i]!];
    if (!l) continue;
    l.n++;
    if (l.texts.at(-1) !== t) l.texts.push(t);
  }
  return { source: r.source, periods: r.periods, words: r.words, totals: countByPeriod({ texts, periods: r.periods }, texts.map((_, i) => i)), texts, lemmas, byLemma: new Map(lemmas.map((l) => [l.id, l])), tokens, start };
}

let loading: Promise<Corpus> | undefined;
export const loadCorpus = (): Promise<Corpus> => (loading ??= import('./corpus-index.json?raw').then((m) => readCorpus(m.default)).catch((e: unknown) => { loading = undefined; throw e; }));

/** Finds words by transliteration, German meaning or lemma number. The commonest come first. */
export function searchLemmas(c: Corpus, query: string, limit = 40): CorpusLemma[] {
  const q = query.trim();
  if (!q) return [];
  if (/^\d{3,}$/.test(q)) { const l = c.byLemma.get(q); return l ? [l] : []; }
  const plain = (s: string) => s.replace(/[.,=()]/g, '');
  const exact: CorpusLemma[] = [], rest: CorpusLemma[] = [];
  for (const l of c.lemmas) {
    if (plain(l.form) === plain(q)) exact.push(l);
    else if (matchesQuery(q, l.form, plain(l.form), l.gloss)) rest.push(l);
  }
  return [...exact, ...rest].slice(0, limit);
}

/** Texts that contain at least one word of every group. */
export function textsWith(c: Corpus, all: string[][]): number[] {
  const groups = all.filter((g) => g.length).map((g) => new Set(g.flatMap((id) => c.byLemma.get(id)?.texts ?? [])));
  if (!groups.length) return [];
  const [first, ...others] = groups.sort((a, b) => a.size - b.size);
  return [...first!].filter((t) => others.every((g) => g.has(t))).sort((a, b) => a - b);
}

export function countByPeriod(c: Pick<Corpus, 'texts' | 'periods'>, texts: number[]): number[] {
  const n = c.periods.map(() => 0);
  for (const t of texts) n[c.texts[t]!.period]!++;
  return n;
}

export interface Companion { lemma: CorpusLemma; found: number; expected: number }

/**
 * Words that stand in the same texts more often than their frequency in each period
 * would lead one to expect. Weighing by period keeps a word from looking related
 * only because both belong to the Old Kingdom, which supplies three texts in four.
 * The order follows the log-likelihood ratio, a usual measure for such counts.
 */
export function companions(c: Corpus, texts: number[], leave: Set<string>, limit = 25): Companion[] {
  const chosen = new Set(texts), share = countByPeriod(c, texts).map((n, i) => (c.totals[i] ? n / c.totals[i]! : 0));
  const out: (Companion & { g: number })[] = [];
  for (const lemma of c.lemmas) {
    if (leave.has(lemma.id) || !lemma.gloss) continue;
    let found = 0, expected = 0;
    for (const t of lemma.texts) { if (chosen.has(t)) found++; expected += share[c.texts[t]!.period]!; }
    if (found < 3 || found <= expected) continue;
    out.push({ lemma, found, expected, g: 2 * (found * Math.log(found / expected) - (found - expected)) });
  }
  return out.sort((a, b) => b.g - a.g).slice(0, limit);
}

// ---- Searches that look inside the text -----------------------------------

/** Words found together: the text, the sentence they stand in, and their places in the running text. */
export interface Hit { text: number; from: number; to: number; at: number[] }

/** Texts that the period, place and type of a search let through. */
export function textsIn(c: Corpus, scope: QueryScope): Set<number> {
  const has = (x: string, q?: string) => !q || matchesQuery(q, x);
  const out = new Set<number>();
  c.texts.forEach((t, i) => { if ((!scope.periods?.length || scope.periods.includes(t.period)) && has(t.place, scope.place) && has(t.type, scope.type)) out.add(i); });
  return out;
}

/**
 * Finds words that stand in one sentence, or that follow each other in the given order
 * with at most `within` steps between one and the next. In mode "text" every occurrence
 * of the first word counts, in texts that contain all of them. `once` keeps only the
 * first of several sentences made of exactly the same words, so that a work copied
 * forty times, or a formula, counts as one witness.
 */
export function findHits(c: Corpus, all: string[][], scope: QueryScope): Hit[] {
  const groups = all.filter((g) => g.length).map((g) => new Set(g.flatMap((id) => c.byLemma.get(id)?.rank ?? [])));
  if (!groups.length) return [];
  const allowed = textsIn(c, scope), hits: Hit[] = [], seen = new Set<string>();
  const { tokens, start } = c, step = scope.within ?? 1;
  const keep = (h: Hit) => {
    if (scope.once) { const key = tokens.subarray(h.from, h.to).join(' '); if (seen.has(key)) return; seen.add(key); }
    hits.push(h);
  };
  for (const text of textsWith(c, all)) {
    if (!allowed.has(text)) continue;
    let from = start[text]!;
    for (let i = from; i < start[text + 1]!; i++) {
      if (tokens[i] !== BREAK) continue;
      const to = i, first: number[] = [];
      for (let j = from; j < to; j++) if (groups[0]!.has(tokens[j]!)) first.push(j);
      if (scope.mode === 'text') for (const j of first) keep({ text, from, to, at: [j] });
      else if (scope.mode === 'sentence') {
        // Two groups may ask for the same word twice, so a place is not used again.
        const at: number[] = [];
        for (const g of groups) { let j = from; while (j < to && (!g.has(tokens[j]!) || at.includes(j))) j++; if (j < to) at.push(j); }
        if (at.length === groups.length) keep({ text, from, to, at });
      } else {
        const follow = (at: number[]): number[] | null => {
          if (at.length === groups.length) return at;
          for (let j = at.at(-1)! + 1; j < to && j <= at.at(-1)! + step; j++) if (groups[at.length]!.has(tokens[j]!)) { const rest = follow([...at, j]); if (rest) return rest; }
          return null;
        };
        for (const j of first) { const at = follow([j]); if (at) keep({ text, from, to, at }); }
      }
      from = i + 1;
    }
  }
  return hits;
}

export interface Collocate { lemma: CorpusLemma; found: number; expected: number; texts: number; g: number }

/**
 * Words near the ones searched for, in the same sentence and at most `span` words away.
 * What is expected comes from the frequency of each word in the same period, among the
 * texts the search was limited to. `texts` tells how many texts carry the result: a high
 * figure from one text says something about that text only.
 */
export function collocates(c: Corpus, hits: Hit[], scope: QueryScope, span = 4, limit = 30): Collocate[] {
  const allowed = textsIn(c, scope), P = c.periods.length, { tokens } = c;
  const slots = new Array<number>(P).fill(0), near = new Map<number, { n: number; texts: Set<number> }>(), used = new Set<number>();
  for (const h of hits) {
    const p = c.texts[h.text]!.period, lo = Math.max(h.from, Math.min(...h.at) - span), hi = Math.min(h.to - 1, Math.max(...h.at) + span);
    for (let i = lo; i <= hi; i++) {
      if (h.at.includes(i) || used.has(i)) continue;
      used.add(i); slots[p]!++;
      const w = tokens[i]!;
      if (w < 0) continue;
      const e = near.get(w) ?? near.set(w, { n: 0, texts: new Set() }).get(w)!;
      e.n++; e.texts.add(h.text);
    }
  }
  const size = new Array<number>(P).fill(0), freq = new Map<number, number[]>([...near.keys()].map((w) => [w, new Array<number>(P).fill(0)]));
  for (const t of allowed) { const p = c.texts[t]!.period; for (let i = c.start[t]!; i < c.start[t + 1]!; i++) { const w = tokens[i]!; if (w === BREAK) continue; size[p]!++; const f = freq.get(w); if (f) f[p]!++; } }
  const out: Collocate[] = [];
  for (const [w, { n, texts }] of near) {
    const expected = freq.get(w)!.reduce((sum, f, p) => sum + (size[p] ? (slots[p]! * f) / size[p]! : 0), 0);
    if (n < 3 || n <= expected) continue;
    out.push({ lemma: c.lemmas[w]!, found: n, expected, texts: texts.size, g: 2 * (n * Math.log(n / expected) - (n - expected)) });
  }
  return out.sort((a, b) => b.g - a.g).slice(0, limit);
}

/** The sentence of a hit in dictionary forms; `hit` marks the words searched for. */
export const sentenceOf = (c: Corpus, h: Hit): { form: string; hit: boolean }[] =>
  Array.from(c.tokens.subarray(h.from, h.to), (w, i) => ({ form: w < 0 ? '…' : c.lemmas[w]!.form, hit: h.at.includes(h.from + i) }));

/** Where the texts found come from, or what kind of object bears them, beside all texts of that place or kind. */
export function spread(c: Corpus, texts: number[], by: 'place' | 'type', scope: QueryScope, limit = 12): { label: string; found: number; all: number }[] {
  const all = new Map<string, number>(), found = new Map<string, number>(), key = (t: number) => c.texts[t]![by] || 'not stated';
  for (const t of textsIn(c, scope)) all.set(key(t), (all.get(key(t)) ?? 0) + 1);
  for (const t of texts) found.set(key(t), (found.get(key(t)) ?? 0) + 1);
  return [...found].map(([label, n]) => ({ label, found: n, all: all.get(label) ?? n })).sort((a, b) => b.found - a.found || a.label.localeCompare(b.label)).slice(0, limit);
}

/** Runs a stored search again and returns texts and places found, by period. */
export function runQuery(c: Corpus, all: string[][], scope?: QueryScope): { texts: number[]; hits: Hit[]; counts: number[]; hitCounts: number[] } {
  const hits = scope ? findHits(c, all, scope) : [], texts = scope ? [...new Set(hits.map((h) => h.text))] : textsWith(c, all);
  const hitCounts = c.periods.map(() => 0);
  for (const h of hits) hitCounts[c.texts[h.text]!.period]!++;
  return { texts, hits, counts: countByPeriod(c, texts), hitCounts };
}
