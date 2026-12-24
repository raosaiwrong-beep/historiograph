import { matchesQuery } from '../domain/util';

/**
 * Word index of the Egyptian corpus: which texts contain which word. It is made by
 * scripts/build-corpus-index.mjs from the ORAEC edition and loaded only when needed.
 */
/** Headings of the counts by period, in the order of the index. */
export const PERIODS = ['Old Kingdom', 'First Intermediate Period', 'Middle Kingdom', 'Second Intermediate Period', 'New Kingdom', 'Third Intermediate Period', 'Late Period and after', 'Not dated to one period'];

export interface CorpusLemma { id: string; form: string; /** Meaning, in German as in the corpus. */ gloss: string; /** Occurrences. */ n: number; texts: number[] }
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
}

interface Raw { source: string; periods: string[]; words: number[]; dates: string[]; places: string[]; types: string[]; texts: [number, string, number, number, number, number][]; lemmas: [string, string, string, number, string][] }

export function readCorpus(json: string): Corpus {
  const r = JSON.parse(json) as Raw;
  const texts = r.texts.map(([n, title, period, d, p, t]): CorpusText => ({ oraec: String(n), title, period, date: r.dates[d]!, place: r.places[p]!, type: r.types[t]! }));
  const lemmas = r.lemmas.map(([id, form, gloss, n, packed]): CorpusLemma => { let at = 0; return { id, form, gloss, n, texts: packed.split(' ').map((x) => (at += parseInt(x, 36))) }; });
  return { source: r.source, periods: r.periods, words: r.words, totals: countByPeriod({ texts, periods: r.periods }, texts.map((_, i) => i)), texts, lemmas, byLemma: new Map(lemmas.map((l) => [l.id, l])) };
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
