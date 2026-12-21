/** Small, dependency-free text statistics shared by the analysis modules. */

const STOP = new Set(
  `a about above after again against all also am an and any are as at be because been before being below between both but by can cannot could did do does doing down during each either even ever every few for from further had has have having he her here hers him his how i if in into is it its itself just least less let like may me might more most much must my neither no nor not now of off on once one only or other our out over own per rather said same shall she should since so some such than that the their them then there these they this those though through thus to too under until up upon us very was we were what when where whether which while who whom whose why will with within without would yet you your
  claim claims argues argued author view held holds maintain maintains says states`.split(/\s+/),
);

export function terms(text: string): string[] {
  return (text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').match(/[\p{L}]{3,}/gu) ?? []).filter((w) => !STOP.has(w)).map(stem);
}

/** Light suffix stripping; enough to pair "borrowed" with "borrowing". */
export function stem(w: string): string {
  if (w.length < 5) return w;
  return w
    .replace(/(ization|isation)$/, 'ize')
    .replace(/(ies)$/, 'y')
    .replace(/(ical|ically|ics)$/, 'ic')
    .replace(/(ing|edly|ed|ers|er|es|s|ly)$/, (m, _g, at: number) => (at >= 4 ? '' : m));
}

export type Vector = Map<string, number>;

export function tfidf(documents: string[]): Vector[] {
  const tokens = documents.map(terms);
  const df = new Map<string, number>();
  for (const t of tokens) for (const w of new Set(t)) df.set(w, (df.get(w) ?? 0) + 1);
  return tokens.map((t) => {
    const v: Vector = new Map();
    for (const w of t) v.set(w, (v.get(w) ?? 0) + 1);
    let norm = 0;
    for (const [w, n] of v) { const x = (1 + Math.log(n)) * Math.log(1 + documents.length / df.get(w)!); v.set(w, x); norm += x * x; }
    norm = Math.sqrt(norm) || 1;
    for (const [w, x] of v) v.set(w, x / norm);
    return v;
  });
}

export function cosine(a: Vector, b: Vector): number {
  const [small, large] = a.size < b.size ? [a, b] : [b, a];
  let sum = 0;
  for (const [w, x] of small) sum += x * (large.get(w) ?? 0);
  return sum;
}

export function sharedTerms(a: Vector, b: Vector, limit = 4): string[] {
  return [...a].filter(([w]) => b.has(w)).map(([w, x]) => [w, x * b.get(w)!] as const).sort((x, y) => y[1] - x[1]).slice(0, limit).map(([w]) => w);
}

const ABBREVIATION = /(?:\b(?:Dr|Mr|Mrs|St|Prof|cf|vol|vols|pp|p|ch|chap|sec|ed|eds|trans|viz|etc|ca|c|i\.e|e\.g|op|cit|ibid|fr|frag|ap|sq|ff|B\.?C|A\.?D|No|Nos)|\b[A-Z])\.$/;

export interface Sentence { text: string; start: number; end: number }

/** Splits text into sentences while preserving exact offsets into the input. */
export function sentences(text: string): Sentence[] {
  const out: Sentence[] = [];
  let start = 0;
  const flush = (end: number) => {
    let s = start, e = end;
    while (s < e && /\s/.test(text[s]!)) s++;
    while (e > s && /\s/.test(text[e - 1]!)) e--;
    if (e > s) out.push({ text: text.slice(s, e), start: s, end: e });
    start = end;
  };
  const re = /[.!?]+["'”’)\]]*(?=\s+["'“‘(\[]?[\p{Lu}\p{N}])|\n\s*\n/gu;
  for (const m of text.matchAll(re)) {
    const end = m.index + m[0].length;
    if (m[0][0] === '.' && ABBREVIATION.test(text.slice(Math.max(start, end - 12), m.index + 1))) continue;
    flush(end);
  }
  flush(text.length);
  return out;
}
