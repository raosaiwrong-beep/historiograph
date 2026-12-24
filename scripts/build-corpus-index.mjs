// Turns the ORAEC edition of the Egyptian corpus into the word index the application searches.
//   CORPUS=<folder with oraec*.json> node scripts/build-corpus-index.mjs           writes src/egyptology/corpus-index.json
//   CORPUS=<folder with oraec*.json> node scripts/build-corpus-index.mjs --check   compares
// The folder is a copy of https://github.com/oraec/corpus_raw_data (CC BY-SA 4.0).
//
// The index says which texts contain which word, by lemma number of the Thesaurus Linguae
// Aegyptiae. It holds no running text. Every text is put into one period from the date the
// corpus gives; a text whose date spans two of these periods, or names none, is counted apart.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { PERIODS, periodOf } from './corpus-periods.mjs';

const DIR = process.env.CORPUS, OUT = new URL('../src/egyptology/corpus-index.json', import.meta.url);
if (!DIR || !existsSync(DIR)) { console.error('Set CORPUS to a folder with the JSON files of oraec/corpus_raw_data.'); process.exit(1); }

const top = (m) => [...m].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0][0];
const add = (m, k) => { if (k) m.set(k, (m.get(k) ?? 0) + 1); };
const codes = () => { const list = [], at = new Map(); return { list, of: (v) => { if (!at.has(v)) { at.set(v, list.length); list.push(v); } return at.get(v); } }; };
const join = (list, key) => (list ?? []).map((x) => x[key]).filter(Boolean).join('; ');

/** The titles come from web pages and still hold a few of their escapes. */
const ESCAPES = { quot: '"', apos: "'", lt: '<', gt: '>', amp: '&' };
const plain = (s) => s.replace(/&(#\d+|\w+);/g, (m, e) => (e[0] === '#' ? String.fromCodePoint(+e.slice(1)) : ESCAPES[e] ?? m));

const files = readdirSync(DIR).filter((f) => /^oraec\d+\.json$/.test(f)).sort((a, b) => parseInt(a.slice(5), 10) - parseInt(b.slice(5), 10));
const dates = codes(), places = codes(), types = codes();
const texts = [], lemmas = new Map(), words = PERIODS.map(() => 0);
for (const f of files) {
  let j;
  try { j = JSON.parse(readFileSync(`${DIR}/${f}`, 'utf8')); } catch { continue; }
  j = Array.isArray(j) ? j[0] : j.sentences ? j : Object.values(j)[0];
  if (!j) continue;
  const n = texts.length, date = join(j.date, 'date'), p = periodOf(date), tokens = [j.sentences ?? []].flat().flatMap((s) => [s.token ?? []].flat());
  texts.push([parseInt(f.slice(5), 10), plain(j.title ?? '').replace(/\s+/g, ' ').trim().slice(0, 110), p, dates.of(date), places.of(join(j.origplace, 'origplace').split(';')[0]), types.of(join(j.objecttype, 'objecttype').split(';')[0])]);
  words[p] += tokens.length;
  for (const t of tokens) {
    if (!t.lemmaID) continue;
    let l = lemmas.get(t.lemmaID);
    if (!l) lemmas.set(t.lemmaID, (l = { form: new Map(), gloss: new Map(), n: 0, in: [] }));
    l.n++; add(l.form, t.lemma_form); add(l.gloss, t.cotext_translation && plain(t.cotext_translation));
    if (l.in.at(-1) !== n) l.in.push(n);
  }
}
/** Distances between text numbers, in base 36, are about half the size of the numbers. */
const pack = (list) => list.map((x, i) => (i ? x - list[i - 1] : x).toString(36)).join(' ');
const index = {
  source: 'ORAEC edition of the corpus of the Thesaurus Linguae Aegyptiae, https://github.com/oraec/corpus_raw_data, CC BY-SA 4.0',
  periods: PERIODS, words, dates: dates.list, places: places.list, types: types.list, texts,
  lemmas: [...lemmas].sort((a, b) => b[1].in.length - a[1].in.length || Number(a[0]) - Number(b[0])).map(([id, l]) => [id, l.form.size ? top(l.form) : '', (l.gloss.size ? top(l.gloss) : '').slice(0, 90), l.n, pack(l.in)]),
};
const text = `{\n${Object.entries(index).map(([k, v]) => `"${k}":${k === 'texts' || k === 'lemmas' ? `[\n${v.map((x) => JSON.stringify(x)).join(',\n')}\n]` : JSON.stringify(v)}`).join(',\n')}\n}\n`;
console.log(`${texts.length} texts, ${lemmas.size} lemmas, ${words.reduce((a, b) => a + b, 0)} words, ${(text.length / 1e6).toFixed(2)} MB`);
console.log(PERIODS.map((p, i) => `  ${p}: ${texts.filter((t) => t[2] === i).length} texts, ${words[i]} words`).join('\n'));
if (process.argv.includes('--check')) { const same = existsSync(OUT) && readFileSync(OUT, 'utf8') === text; console.log(same ? 'ok    corpus-index.json' : 'FAIL  corpus-index.json differs from what the corpus gives'); process.exit(same ? 0 : 1); }
writeFileSync(OUT, text);
