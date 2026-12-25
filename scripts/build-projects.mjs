// Builds the Egyptology demonstration projects from content/egyptology/*.mjs.
//   node scripts/build-projects.mjs            writes src/demo/egyptology/<id>.json
//   node scripts/build-projects.mjs --check    rebuilds them and reports any difference
//   node scripts/build-projects.mjs maths      only the projects named
// Nothing is written unless every quotation is found word for word in the book, abstract
// or corpus file it is attributed to, on a page whose number is certain (or, where a scan
// or transcription has no reliable page numbers, under a section named by hand).
// Downloads are cached in the folder named by SOURCES (default .sources).
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createServer } from 'vite';
import { loadPages, urlOf } from './source-texts.mjs';
import { BOOKS, MODERN, OPENED, STUDIES } from '../content/egyptology/library.mjs';
import { CERTAINTY, LEVELS } from '../content/egyptology/certainty.mjs';

const AT = '2026-12-22T09:00:00.000Z';
const DIR = process.env.SOURCES ?? '.sources';
const OUT = new URL('../src/demo/egyptology/', import.meta.url);
const args = process.argv.slice(2), check = args.includes('--check'), wanted = args.filter((a) => a[0] !== '-');
const CONSULTED = 'Consulted for the source review of December 2026: ';
const problems = [];
const bad = (where, what) => { problems.push(`${where}: ${what}`); };

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { joinPages, matchQuotation, pageAt } = await vite.ssrLoadModule('/src/analysis/quoteMatch.ts');
const { mapCrossref } = await vite.ssrLoadModule('/src/importers/registries.ts');
const vocab = await vite.ssrLoadModule('/src/domain/vocab.ts');
const corpus = await (await vite.ssrLoadModule('/src/egyptology/corpus.ts')).loadCorpus();
const { runQuery } = await vite.ssrLoadModule('/src/egyptology/corpus.ts');
const { scopeText } = await vite.ssrLoadModule('/src/analysis/trace.ts');
const tablesIn = (f) => JSON.parse(readFileSync(new URL(`../content/egyptology/${f}.json`, import.meta.url), 'utf8'));
const TABLES = { ...tablesIn('corpus-tables'), ...tablesIn('lunar-tables') };
const { readOraec, ORAEC_URL } = await vite.ssrLoadModule('/src/importers/oraec.ts');

function cached(name, url) {
  const file = `${DIR}/${name}`;
  if (!existsSync(file)) { mkdirSync(DIR, { recursive: true }); execFileSync('curl', ['-sSfL', '--retry', '3', '--max-time', '110', '-o', file, url]); }
  return JSON.parse(readFileSync(file, 'utf8'));
}
const memo = (f) => { const m = new Map(); return (k) => (m.has(k) ? m.get(k) : (m.set(k, f(k)), m.get(k))); };
const pagesOf = memo((key) => loadPages(BOOKS[key].text));
const workOf = memo((key) => mapCrossref(cached(`crossref-${MODERN[key].toLowerCase().replace(/[^a-z0-9.]+/g, '_')}.json`, `https://api.crossref.org/works/${encodeURIComponent(MODERN[key])}`).message));
const oraecOf = memo((n) => readOraec(cached(`oraec${n}.json`, ORAEC_URL(`oraec${n}`)), 'x').source);

/** Sentence that contains the span, with a sentence either side when context is wanted. */
function around(text, start, end, context) {
  const stops = [...text.matchAll(/[.!?]["”’)]*\s+(?=["“‘(]?\p{Lu})/gu)].map((m) => m.index + m[0].length).filter((i) => !/\b(\p{Lu}|Mr|Dr|Prof|St|cf|Cf|vol|Vol|No|no|p|pp|fig|Fig|ff|etc|ca|Pl|pl|B|C|Mrs|viz|i\.e|e\.g)\.\s*$/u.test(text.slice(Math.max(0, i - 6), i)));
  const before = [0, ...stops.filter((i) => i <= start)], after = [...stops.filter((i) => i >= end), text.length];
  return [before.at(-1 - (context && before.length > 1 ? 1 : 0)), after[context && after.length > 1 ? 1 : 0]];
}

function locate(where, key, quote, at) {
  if (MODERN[key]) {
    const text = workOf(key).abstract ?? '';
    const m = matchQuotation(quote, text);
    if (m.kind !== 'exact') { bad(where, `not in the abstract of ${key}: “${quote.slice(0, 70)}…” (${m.kind})`); return null; }
    return { label: 'Abstract', order: 0, text, start: m.start, end: m.end, context: false };
  }
  if (STUDIES[key]) { bad(where, `${key} is cited with a page and not quoted; quotations need a text that can be searched`); return null; }
  if (!BOOKS[key]) { bad(where, `unknown publication ${key}`); return null; }
  const pages = pagesOf(key);
  const i = pages.findIndex((p) => matchQuotation(quote, p.text).kind === 'exact');
  if (i < 0) { bad(where, `not found in ${key}: “${quote.slice(0, 90)}…”`); return null; }
  const p = pages[i], m = matchQuotation(quote, p.text);
  if (!at && (!p.label || !p.sure)) { bad(where, `page number in ${key} is not certain (reads “${p.label}”); name the section with "at"`); return null; }
  return { label: at ?? p.label, printed: !at, order: i, text: p.text, start: m.start, end: m.end, context: true };
}

/** What the review of the first project files settled, and what the research part adds. */
const levelsOf = (spec) => Object.fromEntries(LEVELS.map(([k]) => [k, [...CERTAINTY[spec.key][k], ...(spec.certainty?.[k] ?? [])]]));

function build(spec, code) {
  const id = (kind, k) => `${code}${kind}${String(k).toLowerCase().replace(/[^a-z0-9]/g, '')}`;
  const P = `p${code}demo`, base = { projectId: P }, stamps = { createdAt: AT, updatedAt: AT };
  const W = (x) => `${code} ${x}`;
  const need = (table, key, where, what) => { if (!spec[table]?.[key]) bad(W(where), `unknown ${what} “${key}”`); return key; };
  const used = new Set();
  const pub = (key, where) => { if (!key) return undefined; if (!BOOKS[key] && !MODERN[key] && !STUDIES[key]) bad(W(where), `unknown publication ${key}`); used.add(key); return id('p', key); };
  const refs = (list, where) => (list ?? []).map((r) => { const [s, p] = r.split('/'); need('sources', s, where, 'source'); if (p && !spec.sources[s]?.passages?.some((x) => x.key === p)) bad(W(where), `unknown passage ${r}`); return { sourceId: id('o', s), ...(p && { passageId: id('g', s + p) }) }; });
  const eventRef = (r, where) => { const [s, e] = r.split('/'); if (!spec.sources?.[s]?.events?.some((x) => x[0] === e)) bad(W(where), `unknown event ${r}`); return { sourceId: id('o', s), eventId: id('e', s + e) }; };

  // Everything quoted decides which passages are stored.
  const spans = new Map();
  const quoteIn = (where, key, q, at) => {
    pub(key, where);
    const f = locate(W(where), key, q, at);
    if (!f) return null;
    const list = spans.get(key) ?? spans.set(key, []).get(key);
    const [a, b] = around(f.text, f.start, f.end, f.context);
    list.push({ ...f, a, b });
    return f;
  };
  const placed = new Map(spec.claims.map((c) => [c.id, c.q ? quoteIn(`claim ${c.id}`, c.src, c.q, c.at) : null]));
  const relQuotes = spec.relations.map(([from, to, , , doc]) => (doc ? quoteIn(`relation ${from}→${to}`, doc.src, doc.q, doc.at) : null));

  const evidence = (c) => (c.ev ?? []).map(([kind, stance, text, src, locator], i) => {
    const key = src === undefined ? (stance === 'for' ? c.src : undefined) : src || undefined;
    return { id: id('v', `${c.id}${i}`), stance, text, publicationId: pub(key, `evidence of ${c.id}`), locator, kind, origin: 'demo' };
  });

  const claimIds = new Set(spec.claims.map((c) => c.id));
  if (claimIds.size !== spec.claims.length) bad(code, 'two claims share an id');
  const claimRef = (k, where) => { if (!claimIds.has(k)) bad(W(where), `unknown claim ${k}`); return id('c', k.slice(1)); };

  const passage = (s, g) => {
    const versions = [], cite = (src, q, at) => { const f = locate(W(`passage ${s}/${g.key}`), src, q, at); return { publicationId: pub(src, `passage ${s}/${g.key}`), locator: f ? (f.printed ? `p. ${f.label}` : f.label === 'Abstract' ? 'abstract' : f.label) : at }; };
    let signs = g.signs, words;
    const place = `${s}/${g.key}`;
    if (g.or) {
      const src = oraecOf(g.or[0]), list = g.or.slice(1).map((i) => src.passages[i]);
      if (list.some((x) => !x)) bad(W(`passage ${s}/${g.key}`), 'no such sentence in the corpus');
      else {
        // Sentences left out between two that are quoted are marked, in the signs as in the translations.
        const run = (parts) => parts.reduce((all, part, i) => (!part ? all : all ? `${all}${g.or[i + 1] === g.or[i] + 1 ? ' ' : ' […] '}${part}` : part), '');
        const read = (kind) => run(list.map((x) => x.versions.find((v) => v.kind === kind)?.text));
        const jumps = g.or.slice(2).filter((n, i) => n !== g.or[i + 1] + 1).length;
        if (g.en && (g.en.match(/ \[…\] /g) ?? []).length < jumps) bad(W(`passage ${s}/${g.key}`), 'the English does not mark every omission with […]');
        if (!g.has || !read('transliteration').includes(g.has)) bad(W(`passage ${s}/${g.key}`), `the corpus sentence does not contain “${g.has}”: ${read('transliteration')}`);
        signs = run(list.map((x) => x.signs)) || undefined;
        words = list.flatMap((x) => x.words);
        const v = list[0].versions[0];
        for (const [kind, language] of [['transliteration', 'Egyptian'], ['translation', g.corpusLanguage ?? 'German']]) if (read(kind)) versions.push({ id: id('v', `${s}${g.key}${kind.slice(5, 7)}`), kind, language, text: read(kind), credit: v.credit, licence: v.licence, origin: 'demo' });
      }
    }
    const literal = spec.literal?.[place];
    if (literal && !words) bad(W(`passage ${place}`), 'a literal rendering needs the analysed words beside it');
    if (literal) versions.push({ id: id('v', `${s}${g.key}lit`), kind: 'translation', style: 'literal', language: 'English', text: literal, credit: 'Word-for-word rendering made for this demonstration from the analysis in the corpus. Not a published translation', licence: versions[0]?.licence, origin: 'demo' });
    if (g.en) versions.push({ id: id('v', `${s}${g.key}en`), kind: 'translation', ...(literal && { style: 'contextual' }), language: 'English', text: g.en, credit: 'Rendering of the German translation into English, made for this demonstration. Not a published translation', licence: versions[0]?.licence, origin: 'demo' });
    (g.tr ?? []).forEach((t, i) => versions.push({ id: id('v', `${s}${g.key}${i}`), kind: t.kind ?? 'translation', language: t.lang ?? 'English', text: t.q, credit: t.credit, ...cite(t.src, t.q, t.at), licence: MODERN[t.src] ? 'Short quotation' : 'Public domain', origin: 'demo' }));
    return {
      id: id('g', s + g.key), label: g.label, signs, encoding: g.encoding, versions, words,
      language: spec.language?.[place]?.map(([topic, at, text, src, locator], i) => { if (words && at && !words.map((w) => w.w).join(' ').replace(/ =/g, '=').includes(at)) bad(W(`passage ${place}`), `the note on “${at}” names words that are not there: ${words.map((w) => w.w).join(' ')}`); return { id: id('i', `${s}${g.key}${i}`), topic, at, text, publicationId: pub(src, `language ${place}`), locator, origin: 'demo' }; }),
      commentary: (g.com ?? []).map(([kind, text, src, locator], i) => ({ id: id('m', `${s}${g.key}${i}`), text, kind, publicationId: pub(src, `commentary ${s}/${g.key}`), locator, origin: 'demo' })),
      cruxes: (g.cruxes ?? []).map((x, i) => ({
        id: id('x', `${s}${g.key}${i}`), kind: x.kind, at: x.at, question: x.q, certainty: x.certainty ?? 'uncertain', settled: !!x.settled, note: x.note ?? (typeof x.settled === 'string' ? x.settled : undefined), origin: 'demo',
        options: x.options.map((o, j) => ({ id: id('x', `${s}${g.key}${i}o${j}`), text: o.text, proposedBy: o.by, argument: o.why, publicationId: pub(o.src, `crux ${s}/${g.key}`), locator: o.at, claimId: o.claim && claimRef(o.claim, `crux ${s}/${g.key}`) })),
      })),
    };
  };
  const ancientSources = Object.entries(spec.sources ?? {}).map(([k, s]) => {
    // A source whose passages come from the corpus keeps the link to its text there.
    const number = s.oraec ?? s.passages?.find((g) => g.or)?.or[0], o = number ? oraecOf(number) : undefined;
    return {
      id: id('o', k), ...base, title: s.title, aliases: s.aliases ?? [], category: s.cat, evidence: s.evidence ?? ['textual'], siglum: s.siglum, language: s.language, script: s.script, genre: s.genre,
      findspot: s.findspot, holding: s.holding, dynasty: s.dynasty, reign: s.reign, dateLabel: s.date?.[2], dateNotBefore: s.date?.[0] ?? null, dateNotAfter: s.date?.[1] ?? null, description: s.about,
      ids: { ...(number && { oraec: `oraec${number}` }), ...(o?.ids.tla && { tla: o.ids.tla }), ...s.ids },
      events: (s.events ?? []).map(([e, kind, year, label, x = {}]) => ({ id: id('e', k + e), kind, year, label, note: x.note, publicationId: pub(x.src, `event ${k}/${e}`), locator: x.at, origin: 'demo' })).sort((a, b) => a.year - b.year),
      passages: (s.passages ?? []).map((g) => passage(k, g)), provenance: s.from, origin: 'demo', ...stamps,
    };
  });

  const names = Object.entries(spec.names ?? {}).map(([k, n]) => ({
    id: id('n', k), ...base, kind: n.kind, name: n.name, transliteration: n.tr, signs: n.signs, variants: n.variants ?? [], start: n.years?.[0] ?? null, end: n.years?.[1] ?? null, dateLabel: n.years?.[2], description: n.about,
    ids: n.tla ? { tla: n.tla } : {}, sourceIds: (n.sources ?? []).map((s) => id('o', need('sources', s, `name ${k}`, 'source'))),
    roles: (n.roles ?? []).map((r, i) => ({ id: id('r', `${k}${i}`), periodLabel: r.period[2], start: r.period[0], end: r.period[1], role: r.role, basis: r.basis ?? 'interpretation', sourceId: r.on && id('o', need('sources', r.on, `name ${k}`, 'source')), publicationId: pub(r.src, `name ${k}`), locator: r.at, claimIds: (r.claims ?? []).map((c) => claimRef(c, `name ${k}`)), origin: 'demo' })),
    links: (n.links ?? []).map(([to, label, src, locator], i) => ({ id: id('l', `${k}${i}`), to: id('n', need('names', to, `name ${k}`, 'name')), label, publicationId: pub(src, `name ${k}`), locator, origin: 'demo' })), origin: 'demo', ...stamps,
  }));

  const concepts = Object.entries(spec.concepts).map(([k, c]) => ({
    id: id('k', k), ...base, name: c.name, scopeNote: c.note, createdAt: AT,
    attestations: (c.terms ?? []).map((t) => ({ id: id('a', k + t.key), term: t.term, language: t.lang, tradition: t.tradition, periodLabel: t.period[2], periodStart: t.period[0], periodEnd: t.period[1], meaning: t.means, context: t.context, publicationId: pub(t.src, `concept ${k}`), locator: t.at, claimIds: (t.claims ?? []).map((x) => claimRef(x, `concept ${k}`)), origin: 'demo' })),
    comparisons: (c.compare ?? []).map(([a, b, judgement, reasoning], i) => { for (const x of [a, b]) if (!c.terms.some((t) => t.key === x)) bad(W(`concept ${k}`), `unknown term ${x}`); return { id: id('q', `${k}${i}`), a: id('a', k + a), b: id('a', k + b), judgement, reasoning, origin: 'demo' }; }),
  }));
  const controversies = (spec.controversies ?? []).map((v, i) => ({
    id: id('w', i + 1), ...base, title: v.title, centralQuestion: v.question, methodological: v.method ?? [], unresolved: v.open ?? [], consensusNote: v.note, origin: 'demo', ...stamps,
    positions: v.positions.map((x, j) => ({ id: id('w', `${i + 1}p${j}`), label: x[0], summary: x[1], claimIds: x[2].map((c) => claimRef(c, `controversy ${i + 1}`)) })),
  }));
  const relations = spec.relations.map(([from, to, type, rationale, doc, prompted], i) => {
    const f = relQuotes[i];
    return { id: id('t', i + 1), ...base, from: claimRef(from, 'relation'), to: claimRef(to, 'relation'), type, basis: doc ? 'documented' : 'inferred', rationale, ...(doc && { evidenceQuote: doc.q, evidencePublicationId: pub(doc.src, 'relation'), evidenceLocator: f ? (f.printed ? `p. ${f.label}` : f.label) : undefined }), ...(prompted && { promptedBy: eventRef(prompted, `relation ${from}→${to}`) }), origin: 'demo', createdAt: AT };
  });
  const gaps = (spec.gaps ?? []).map((g, i) => ({ id: id('u', i + 1), ...base, key: `demo-${code}-${i + 1}`, kind: 'custom', title: g.title, reasoning: g.why, limitations: g.limits, nextStep: g.next, claimIds: (g.claims ?? []).map((c) => claimRef(c, 'gap')), conceptIds: (g.concepts ?? []).map((c) => id('k', need('concepts', c, 'gap', 'concept'))), publicationIds: [], status: 'pursuing', origin: 'demo', state: g.state, known: g.known, createdAt: AT }));
  for (const g of spec.gaps ?? []) if (!g.state || !g.known) bad(W(`gap “${g.title}”`), 'must say how far it has been studied, and what is known');

  // ---- Research cases, corpus findings, graded connections, comparisons ----
  /** Where a statement can be checked: { refs: [[key, place, note]], on: [source/passage], claims, find }. */
  const grounds = (x, where) => ({
    refs: (x.refs ?? []).map(([key, locator, note]) => { if (key && !locator) bad(W(where), `${key} is cited without a place`); return { publicationId: pub(key, where), locator, note }; }),
    sourceRefs: refs(x.on, where), claimIds: (x.claims ?? []).map((c) => claimRef(c, where)),
  });
  const grounded = (g, where) => { if (!g.refs.length && !g.sourceRefs.length && !g.claimIds.length && !g.findingIds?.length) bad(W(where), 'has no grounds that can be looked up'); return g; };
  /** Words are written form#number, so that a wrong number is noticed. */
  const lemma = (x, where) => { const [form, number] = x.split('#'), l = corpus.byLemma.get(number); if (!l) bad(W(where), `no word ${x} in the corpus`); else if (l.form !== form) bad(W(where), `lemma ${number} is ${l.form}, not ${form}`); return number; };
  const findings = Object.entries(spec.findings ?? {}).map(([k, f]) => {
    const where = `finding ${k}`;
    const queries = (f.queries ?? []).map(([label, all, note, scope], i) => { const groups = all.map((g) => [g].flat().map((x) => lemma(x, where))); const { counts, hitCounts } = runQuery(corpus, groups, scope); return { id: id('f', `${k}q${i}`), label, all: groups, counts, note, ...(scope && { scope, hits: hitCounts }) }; });
    if (!spec.weights?.[k] && !f.weight) bad(W(where), 'does not say how much it weighs');
    if (f.weight === 'exploratory' && !f.how) bad(W(where), 'is exploratory and must say how it was found');
    const how = f.how ?? { steps: ['Search the word index of the corpus for the lemma numbers given with each search.', 'Count each text once.', ...(f.table ? ['Count or compute the table from the full corpus, as described below it.'] : [])], set: queries.map((q) => [q.label, `${q.all.map((g) => g.join(' or ')).join('; ')}: ${scopeText(q.scope)}`]), run: f.table ? 'node scripts/corpus-tables.mjs, with the ORAEC data' : 'Open the search in the Egyptian corpus section' };
    const procedure = { steps: how.steps, parameters: (how.set ?? []).map(([label, value]) => ({ label, value })), coverage: how.covers ?? `All ${corpus.texts.length.toLocaleString('en')} texts of the corpus. Not found are words that the corpus left without a lemma number, and texts it does not contain.`, script: how.run, sensitivity: how.vary };
    const table = typeof f.table === 'string' ? TABLES[f.table] : f.table;
    if (f.table && !table) bad(W(where), `no table ${f.table}`);
    for (const [n] of f.examples ?? []) if (!corpus.texts.some((t) => t.oraec === String(n))) bad(W(where), `no text ${n} in the corpus`);
    // Counts named in the prose are written {query.period} or {query} and filled in from the index.
    const fill = (t) => t?.replace(/\{(\d+)(#?)(?:\.(\d+))?\}/g, (_, q, h, p) => { const c = h ? queries[q]?.hits : queries[q]?.counts; if (!c) { bad(W(where), `no search ${q}`); return '?'; } return String(p === undefined ? c.reduce((a, b) => a + b, 0) : c[p]); })?.replace(/\{\w[^}]*\}/, (x) => { bad(W(where), `placeholder ${x} was not filled in`); return x; });
    return { id: id('f', k), ...base, title: f.title, question: f.question, queries, table, reading: fill(f.reading), limits: fill(f.limits), known: f.known, weight: f.weight ?? spec.weights[k], procedure, examples: (f.examples ?? []).map(([n, note]) => ({ oraec: String(n), note })), ...grounds(f, where), origin: 'demo', ...stamps };
  });
  const findingRef = (k, where) => { if (!spec.findings?.[k]) bad(W(where), `unknown finding ${k}`); return id('f', k); };
  for (const [k, list] of Object.entries(spec.proposals ?? {})) {
    const source = ancientSources.find((x) => x.id === id('o', need('sources', k, 'proposals', 'source')));
    if (source) source.proposals = list.map((p, i) => { const at = `proposal ${k} ${i + 1}`; if (!p.refs?.length) bad(W(at), 'has no reference'); return { id: id('i', `${k}p${i}`), kind: p.kind ?? 'date', text: p.text, notBefore: p.years?.[0] ?? null, notAfter: p.years?.[1] ?? null, proposedBy: p.by, argument: p.why, certainty: p.certainty ?? 'uncertain', ...(p.followed && { followed: true }), refs: grounds(p, at).refs, origin: 'demo' }; });
  }
  // ---- What several arguments rest on ----
  const footing = (list, where) => (list ?? []).map((k) => id('j', need('foundations', k, where, 'foundation')));
  const foundations = Object.entries(spec.foundations ?? {}).map(([k, f]) => {
    const where = `foundation ${k}`, g = { ...grounds(f, where), findingIds: (f.find ?? []).map((x) => findingRef(x, where)) };
    if (f.kind !== 'assumption') grounded(g, where);
    if (f.standing !== 'attested' && !f.else?.length) bad(W(where), 'is not certain, but no alternative is given');
    return { id: id('j', k), ...base, kind: f.kind, title: f.title, statement: f.says, standing: f.standing, alternatives: (f.else ?? []).map((a, i) => { const [text, refs] = [a].flat(1).length > 1 ? a : [[a].flat()[0]]; return { id: id('j', `${k}a${i}`), text, refs: grounds({ refs }, where).refs }; }), ifWrong: f.wrong, restsOn: footing(f.rests, where), ...g, origin: 'demo', ...stamps };
  });
  const also = (g) => ({ ...(g.findingIds.length && { findingIds: g.findingIds }), ...(g.claimIds.length && { claimIds: g.claimIds }) });
  /** A step is [text, grade, drawn from, grounds]. The grade of a premise says how it is known, that of a conclusion how firmly it follows. */
  const argument = (a, n, i, count) => {
    const at = `case ${n}, argument ${i + 1}`, sid = (x) => id('g', `b${n}h${i}s${x}`), firm = vocab.STRENGTHS.map((x) => x.value);
    const steps = a.steps.map(([text, grade, from = [], x = {}], j) => {
      const here = `${at}, step ${j + 1}`, drawn = firm.includes(grade), g = { ...grounds(x, here), findingIds: (x.find ?? []).map((k) => findingRef(k, here)) }, evidenceIds = (x.ev ?? []).map((e) => { if (!(e >= 1 && e <= count)) bad(W(here), `no evidence ${e}`); return id('b', `${n}e${e - 1}`); }), restsOn = footing(x.rests, here);
      if (drawn !== from.length > 0) bad(W(here), drawn ? 'is a conclusion drawn from nothing' : 'is a premise, but drawn from other steps');
      if (from.some((s) => s < 1 || s > j)) bad(W(here), 'is drawn from a step that comes later');
      if (!drawn) { if (!vocab.STANDINGS.some((s) => s.value === grade)) bad(W(here), `unknown grade ${grade}`); if (!evidenceIds.length && !restsOn.length) grounded(g, here); }
      return { id: sid(j + 1), text, from: from.map(sid), ...(drawn ? { strength: grade } : { standing: grade }), evidenceIds, restsOn, sourceRefs: g.sourceRefs, refs: g.refs, ...also(g) };
    });
    if (!steps.at(-1)?.strength) bad(W(at), 'does not end in a conclusion');
    const drawnOn = new Set(steps.flatMap((s) => s.from));
    for (const s of steps.slice(0, -1)) if (!drawnOn.has(s.id)) bad(W(at), `step ${s.id} leads nowhere: ${s.text.slice(0, 50)}`);
    if (!a.against?.length || !a.weak?.length) bad(W(at), 'needs an objection and a weakness');
    return { steps, objections: (a.against ?? []).map(([step, text, reply, x = {}], j) => { const g = { ...grounds(x, `${at}, objection ${j + 1}`), findingIds: (x.find ?? []).map((k) => findingRef(k, at)) }; return { id: id('g', `b${n}h${i}o${j}`), text, ...(step && { against: sid(step) }), ...(reply && { reply }), refs: g.refs, sourceRefs: g.sourceRefs, ...also(g) }; }), weaknesses: a.weak ?? [] };
  };
  const SIGNS = { '+': 'favours', '=': 'compatible', '-': 'against', '.': 'silent' };
  const cases = (spec.cases ?? []).map((c, n) => {
    const k = `${n + 1}`, where = `case ${k}`, hyp = (i) => id('b', `${k}h${i}`);
    return {
      id: id('b', k), ...base, title: c.title, question: c.question, background: c.background,
      hypotheses: c.answers.map(([label, summary, heldBy, x = {}], i) => ({ id: hyp(i), label, summary, heldBy, ...grounds(x, `${where}, answer ${i + 1}`), ...(spec.arguments?.[k]?.[i] ? { argument: argument(spec.arguments[k][i], k, i, c.evidence.length) } : (bad(W(`${where}, answer ${i + 1}`), 'has no argument'), {})) })),
      evidence: c.evidence.map((e, i) => {
        const at = `${where}, evidence ${i + 1}`;
        if (e.r.length !== c.answers.length || [...e.r].some((x) => !SIGNS[x])) bad(W(at), `ratings “${e.r}” do not fit ${c.answers.length} answers`);
        return { id: id('b', `${k}e${i}`), text: e.t, kind: e.kind ?? 'textual', ...grounded({ ...grounds(e, at), findingIds: (e.find ?? []).map((f) => findingRef(f, at)) }, at), ratings: Object.fromEntries([...e.r].flatMap((x, j) => (x === '.' ? [] : [[hyp(j), SIGNS[x]]]))), why: e.why, ...((e.rests ?? spec.rests?.[k]?.[i + 1]) && { restsOn: footing(e.rests ?? spec.rests[k][i + 1], at) }), origin: 'demo' };
      }),
      history: (c.history ?? []).map(([year, yearLabel, view, cause, why, x = {}], i) => ({ id: id('b', `${k}s${i}`), year, yearLabel, view, cause, why, ...grounded(grounds(x, `${where}, step ${i + 1}`), `${where}, step ${i + 1} of its history`) })),
      assessment: c.assessment, unresolved: c.unresolved ?? [], steps: (c.steps ?? []).map((text, i) => ({ id: id('b', `${k}t${i}`), text })), decisive: c.decisive ?? [], inaccessible: c.inaccessible ?? [], origin: 'demo', ...stamps,
    };
  });
  const END = { name: ['names', 'n'], source: ['sources', 'o'], concept: ['concepts', 'k'] };
  const endpoint = (x, where) => { const [kind, k] = x.split(':'); if (kind === 'claim') return { kind, id: claimRef(k, where) }; if (!END[kind]) { bad(W(where), `unknown end ${x}`); return { kind, id: '' }; } return { kind, id: id(END[kind][1], need(END[kind][0], k, where, kind)) }; };
  for (const [from, label, to, standing, , x] of spec.connections ?? []) if (['inferred', 'disputed', 'hypothetical'].includes(standing) && !x?.against) bad(W('connections'), `${from} ${label} ${to}: ${standing}, but nothing is said against it`);
  const connections = (spec.connections ?? []).map(([from, label, to, standing, argument, x = {}], i) => ({ id: id('y', i + 1), ...base, from: endpoint(from, `connection ${i + 1}`), to: endpoint(to, `connection ${i + 1}`), label, standing, argument, against: x.against, periodLabel: x.period, ...grounded(grounds(x, `connection ${i + 1}`), `connection ${i + 1} (${from} ${label} ${to})`), origin: 'demo', ...stamps }));
  const tables = (spec.comparisons ?? []).map((t, n) => {
    const k = `${n + 1}`, where = `comparison ${k}`;
    return {
      id: id('d', k), ...base, title: t.title, question: t.question, units: t.units.map(([u, label, note]) => ({ id: id('d', `${k}u${u}`), label, note })), aspects: t.rows.map(([label], i) => ({ id: id('d', `${k}a${i}`), label })),
      cells: t.rows.flatMap(([label, cells], i) => Object.entries(cells).map(([u, [text, standing, x = {}]]) => { if (!t.units.some((y) => y[0] === u)) bad(W(where), `unknown column ${u}`); const at = `${where}, ${label}, ${u}`, g = grounds(x, at); return { unitId: id('d', `${k}u${u}`), aspectId: id('d', `${k}a${i}`), text, standing, ...(standing ? grounded(g, at) : g) }; })),
      reading: t.reading, limits: t.limits, origin: 'demo', ...stamps,
    };
  });
  for (const f of foundations) if (!JSON.stringify([cases, foundations.filter((x) => x.id !== f.id)]).includes(`"${f.id}"`)) bad(W(f.id), 'nothing rests on this foundation');
  for (const part of ['literal', 'language']) for (const p of Object.keys(spec[part] ?? {})) refs([p], part);
  const levels = levelsOf(spec);
  const firmness = { title: 'How firm is the ground?', body: `Main statements of this project, sorted after the source review of December 2026. The review was made by an AI assistant and not by an Egyptologist.\n\n${LEVELS.map(([k, label]) => `#### ${label}\n\n${levels[k].map((x) => `- ${x}`).join('\n')}`).join('\n\n')}` };
  const notes = [...(spec.notes ?? []), firmness].map((n, i) => ({ id: id('z', i + 1), ...base, title: n.title, body: n.body.replace(/\[@(\w+)\]/g, (_, c) => `[[claim:${claimRef(c, "note")}]]`), ...stamps }));

  // Stored passages: overlapping stretches of the same page are merged.
  const texts = [], sources = [];
  for (const [key, list] of spans) {
    const pages = [];
    for (const label of new Set([...list].sort((x, y) => x.order - y.order || x.a - y.a).map((x) => x.label))) {
      const here = list.filter((x) => x.label === label).sort((x, y) => x.order - y.order || x.a - y.a), runs = [];
      for (const x of here) { const r = runs.at(-1); if (r && r.order === x.order && x.a <= r.b + 1) r.b = Math.max(r.b, x.b); else runs.push({ ...x }); }
      pages.push({ label, text: runs.map((r) => r.text.slice(r.a, r.b).trim()).join(' […] ') });
    }
    const modern = !!MODERN[key], book = BOOKS[key], printed = !modern && list.every((x) => x.printed);
    const sid = id('s', key);
    texts.push({ id: sid, ...base, pages });
    sources.push({
      id: sid, ...base, publicationId: id('p', key), name: modern ? 'Abstract (quoted sentences only)' : 'Excerpts', kind: 'excerpt', pageCount: pages.length, charCount: pages.reduce((n, p) => n + p.text.length, 0),
      labelKind: printed ? 'printed' : 'section', hasFile: false, addedAt: AT,
      provenance: modern ? `Sentences quoted from the abstract that the publisher deposited with Crossref. ${OPENED.includes(key) ? 'The open full text was consulted as well, but it is not quoted' : 'The work itself was not consulted'}, so nothing here has a page number.`
        : book.text[0] === 'g' ? `Selected passages from the Project Gutenberg edition, ${urlOf(book.text)}. Lines were reflowed.${printed ? ' Page numbers are those the edition marks for the printed book.' : ' The edition does not give reliable page numbers for every passage, so sections are named instead.'}`
          : `Selected passages from the machine-read text of the scan at the Internet Archive, ${`https://archive.org/details/${book.text.slice(2)}`}. Lines were reflowed; misread characters may remain outside the quotations.${printed ? ' Page numbers were read from the running heads and checked against the pages before and after.' : ''}`,
    });
  }

  const claims = spec.claims.map((c) => {
    const f = placed.get(c.id), key = c.src, text = texts.find((t) => t.id === id('s', key));
    for (const k of c.k) need('concepts', k, `claim ${c.id}`, 'concept');
    if (!c.k.length) bad(W(`claim ${c.id}`), 'has no concept');
    const m = f && text ? matchQuotation(c.q, joinPages(text.pages)) : null;
    if (f && m?.kind !== 'exact') bad(W(`claim ${c.id}`), 'does not match its stored passage');
    const label = m ? pageAt(text.pages, m.start)?.label : undefined;
    if (f && label !== f.label) bad(W(`claim ${c.id}`), `stored under “${label}”, found under “${f.label}”`);
    return {
      id: id('c', c.id.slice(1)), ...base, publicationId: pub(key, `claim ${c.id}`), quotation: c.q ?? '', anchor: m ? { sourceId: text.id, start: m.start, end: m.end } : undefined,
      normalized: c.say, normalizedOrigin: 'demo', attributedTo: c.by, ...(f && (f.printed ? { page: f.label } : { locator: f.label })), type: c.t, discipline: c.disc ?? spec.discipline,
      periodStart: c.period?.[0] ?? null, periodEnd: c.period?.[1] ?? null, periodLabel: c.period?.[2], conceptIds: c.k.map((k) => id('k', k)), sourceRefs: refs(c.on, `claim ${c.id}`), nameIds: (c.n ?? []).map((n) => id('n', need('names', n, `claim ${c.id}`, 'name'))),
      evidence: evidence(c), confidence: c.conf ?? 'moderate', status: 'located', history: [{ status: 'located', at: AT, by: 'system', note: MODERN[key] ? `The quotation was matched word for word in the publisher’s abstract. ${OPENED.includes(key) ? 'The open full text was consulted as well.' : 'The work itself was not consulted.'}` : 'The quotation was matched word for word in the attached excerpt.' }],
      origin: 'demo', notes: c.note, ...stamps,
    };
  });

  const publications = [...used].map((key) => {
    if (BOOKS[key]) { const { text, ...b } = BOOKS[key]; return { id: id('p', key), ...base, authors: [], tags: [], ...b, url: b.url ?? (text[0] === 'g' ? `https://www.gutenberg.org/ebooks/${text.slice(2)}` : `https://archive.org/details/${text.slice(2)}`), recordSource: 'demo', ...stamps }; }
    if (STUDIES[key]) { const { read, url, ...b } = STUDIES[key]; return { id: id('p', key), ...base, authors: [], tags: [], ...b, url: url ?? (b.doi && `https://doi.org/${b.doi}`), notes: `${CONSULTED}${read}. Cited for particular points, not quoted.`, recordSource: 'demo', ...stamps }; }
    // The abstract itself belongs to its publisher; only quoted sentences are kept.
    const { abstract, ...w } = workOf(key);
    return { id: id('p', key), ...base, ...w, recordSource: 'crossref', notes: `Bibliographic record from Crossref. Quoted from the publisher’s abstract only.${OPENED.includes(key) ? ' The open full text was consulted for the source review of December 2026.' : ''}`, ...stamps };
  }).sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999) || a.id.localeCompare(b.id));

  // Every classification must be one the application knows.
  const known = (list, value, where) => { if (!vocab[list].some((t) => t.value === value)) bad(W(where), `“${value}” is not in ${list}`); };
  for (const x of spec.questions) known('QUESTION_STATES', x[1], `question “${x[0]}”`);
  for (const x of claims) { known('CLAIM_TYPES', x.type, `claim ${x.id}`); known('CONFIDENCES', x.confidence, `claim ${x.id}`); for (const e of x.evidence) known('EVIDENCE_KINDS', e.kind ?? 'textual', `claim ${x.id}`); }
  for (const x of relations) { known('RELATIONS', x.type, `relation ${x.id}`); if (x.type === 'influences' && x.basis !== 'documented') bad(W(`relation ${x.id}`), 'influence is asserted without a document'); }
  for (const x of publications) known('PUBLICATION_TYPES', x.type, `publication ${x.id}`);
  for (const x of concepts) for (const q of x.comparisons) known('EQUIVALENCES', q.judgement, `concept ${x.id}`);
  for (const x of names) { known('NAME_KINDS', x.kind, `name ${x.id}`); for (const r of x.roles) known('EVIDENCE_KINDS', r.basis, `name ${x.id}`); }
  for (const x of ancientSources) {
    known('SOURCE_CATEGORIES', x.category, `source ${x.id}`);
    for (const e of x.evidence) known('EVIDENCE_KINDS', e, `source ${x.id}`);
    for (const e of x.events) known('EVENT_KINDS', e.kind, `source ${x.id}`);
    for (const g of x.passages) { for (const v of g.versions) known('VERSION_KINDS', v.kind, `passage ${g.id}`); for (const c of g.commentary) known('EVIDENCE_KINDS', c.kind, `passage ${g.id}`); for (const c of g.cruxes) { known('CRUX_KINDS', c.kind, `passage ${g.id}`); known('CERTAINTIES', c.certainty, `passage ${g.id}`); } }
  }

  for (const x of connections) known('STANDINGS', x.standing, `connection ${x.id}`);
  for (const x of tables) for (const c of x.cells) if (c.standing) known('STANDINGS', c.standing, `comparison ${x.id}`);
  for (const x of cases) { for (const e of x.evidence) known('EVIDENCE_KINDS', e.kind, `case ${x.id}`); for (const h of x.history) known('SHIFT_CAUSES', h.cause, `case ${x.id}`); }
  for (const x of foundations) { known('FOUNDATION_KINDS', x.kind, `foundation ${x.id}`); known('STANDINGS', x.standing, `foundation ${x.id}`); }
  for (const x of findings) known('WEIGHTS', x.weight, `finding ${x.id}`);
  for (const x of gaps) known('GAP_STATES', x.state, `gap ${x.id}`);

  // A study is cited for a point, so the place must be named.
  const cited = new Set(publications.filter((p) => p.notes?.startsWith(CONSULTED)).map((p) => p.id));
  const placeless = (x) => { if (Array.isArray(x)) x.forEach(placeless); else if (x && typeof x === 'object') { if (cited.has(x.publicationId) && !x.locator) bad(W(x.id), 'cites a study without a page'); Object.values(x).forEach(placeless); } };
  placeless([claims, concepts, ancientSources, names, cases, findings, connections, tables, foundations]);

  // Marks for claims, [@c01], are links in notes. Anywhere else a reader would see them as they are.
  const marks = (x, path) => { if (typeof x === 'string') { if (/\[@/.test(x)) bad(code, `mark for a claim outside a note, at ${path}: ${x.slice(0, 60)}`); } else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) marks(v, `${path}.${k}`); };
  marks({ claims, concepts, gaps, ancientSources, names, cases, findings, connections, tables, foundations }, 'project');

  // Everything that has an id must have its own.
  const seen = new Set();
  const walk = (x) => { if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') { if (typeof x.id === 'string') { if (seen.has(x.id)) bad(code, `id ${x.id} is used twice`); seen.add(x.id); } Object.values(x).forEach(walk); } };
  const data = {
    project: { id: P, title: spec.title, question: spec.question, description: spec.description, discipline: spec.discipline, questions: spec.questions.map((q, i) => ({ id: id('h', i + 1), text: q[0], status: q[1], note: q[2] })), modules: ['egyptology'], ...(spec.chronologies && { chronologies: spec.chronologies }), isDemo: true, ...stamps },
    publications, sources, annotations: [], claims, relations, concepts, controversies, gaps, notes, ancientSources, names, cases, findings, connections, tables, foundations,
  };
  walk({ ...data, sources, connections: connections.map(({ from, to, ...x }) => x) });
  const yearOf = (c) => publications.find((p) => p.id === claims.find((x) => x.id === c)?.publicationId)?.year ?? 9999;
  for (const r of relations) if (r.type !== 'influences' && yearOf(r.from) < yearOf(r.to)) bad(W(`relation ${r.from}→${r.to}`), 'an earlier work cannot respond to a later one');
  for (const s of spec.claims) if (s.by === '') bad(W(s.id), 'empty attribution');
  const loose = claims.filter((c) => !relations.some((r) => r.from === c.id || r.to === c.id));
  console.log(`${spec.title}\n  ${claims.length} claims, ${publications.length} publications (${publications.filter((p) => p.recordSource === 'crossref').length} modern), ${relations.length} relations (${relations.filter((r) => r.basis === 'documented').length} documented), ${ancientSources.length} sources with ${ancientSources.reduce((n, s) => n + s.passages.length, 0)} passages, ${names.length} names, ${concepts.length} concepts, ${cases.length} cases, ${findings.length} corpus findings, ${connections.length} connections, ${tables.length} comparisons, ${foundations.length} foundations${loose.length ? `; unconnected: ${loose.map((c) => c.id).join(' ')}` : ''}`);
  return JSON.parse(JSON.stringify({ data, texts }));
}

function listOfSources(projects) {
  const cell = (x) => String(x ?? '').replace(/\|/g, '\\|'), who = (p) => p.authors.map((a) => a.family).join(', ');
  const all = new Map(), corpus = new Map(), used = new Map();
  for (const d of projects) {
    for (const p of d.publications) { const k = p.doi ?? p.url ?? p.title, n = d.claims.filter((c) => c.publicationId === p.id).length; all.set(k, p); used.set(k, (used.get(k) ?? 0) + n); }
    for (const s of d.ancientSources) if (s.ids.oraec) corpus.set(`${s.ids.oraec} ${s.title}`, [s, s.passages.flatMap((g) => g.versions).find((v) => v.licence?.startsWith('CC'))?.credit]);
  }
  const rows = [...all].sort(([, a], [, b]) => (a.year ?? 9999) - (b.year ?? 9999) || a.title.localeCompare(b.title)), studies = rows.filter(([, p]) => p.notes?.startsWith(CONSULTED)), old = rows.filter(([, p]) => p.recordSource !== 'crossref' && !p.notes?.startsWith(CONSULTED)), modern = rows.filter(([, p]) => p.recordSource === 'crossref');
  return `# Sources of the Egyptology projects

Written by \`scripts/build-projects.mjs\`. Do not edit by hand.

| Project | Claims | Publications | of them read in abstract only | Relations | of them documented | Primary sources | Names |
|---|---|---|---|---|---|---|---|
${projects.map((d) => `| ${d.project.title} | ${d.claims.length} | ${d.publications.length} | ${d.publications.filter((p) => p.recordSource === 'crossref').length} | ${d.relations.length} | ${d.relations.filter((r) => r.basis === 'documented').length} | ${d.ancientSources.length} | ${d.names.length} |`).join('\n')}

## Books quoted from the text

Quotations were matched word for word against the transcription or scan. "Year" is when the argument was made.

| Year | Author | Work | Text used | Claims |
|---|---|---|---|---|
${old.map(([k, p]) => `| ${cell(p.yearLabel ?? p.year)} | ${cell(who(p))} | *${cell(p.title)}*${p.editionYear && p.editionYear !== p.year ? ` (${p.editionYear})` : ''} | [${/gutenberg/.test(p.url) ? 'Project Gutenberg' : 'Internet Archive'}](${p.url}) | ${used.get(k)} |`).join('\n')}

## Recent works quoted from their abstracts only

The bibliographic records come from Crossref. Quotations and claims come from the abstract, so no page is given. The works were not read, except those marked “open”, whose full text was also consulted for the source review.

| Year | Author | Work | DOI | Claims |
|---|---|---|---|---|
${modern.map(([k, p]) => `| ${cell(p.year ?? 'not in the record')} | ${cell(who(p) || 'edited volume')} | ${cell(p.title)}${/open full text/.test(p.notes) ? ' (open)' : ''} | [${cell(p.doi)}](https://doi.org/${encodeURI(p.doi)}) | ${used.get(k)} |`).join('\n')}

## Specialist studies consulted for the source review

These were consulted in December 2026 to check particular points. They are cited with a page where a project uses them and are not quoted. The last column says how much of each was read.

| Year | Author | Work | Read |
|---|---|---|---|
${studies.map(([, p]) => `| ${cell(p.yearLabel ?? p.year)} | ${cell(who(p))} | ${p.url ? `[${cell(p.title)}](${p.url})` : cell(p.title)}${p.containerTitle ? `, ${cell(p.containerTitle)}${p.volume ? ` ${p.volume}` : ''}` : ''} | ${cell(p.notes.slice(CONSULTED.length).replace(/\. Cited for.*$/, ''))} |`).join('\n')}

## Egyptian texts

Transliterations, hieroglyphs and German translations, CC BY-SA 4.0. The English renderings were made for the projects from the German and are not published translations.

| Text | Number | Credit |
|---|---|---|
${[...corpus.values()].map(([s, credit]) => `| ${cell(s.title)} | [${s.ids.oraec}](${ORAEC_URL(s.ids.oraec)}) | ${cell(credit ?? 'referred to only')} |`).join('\n')}
`;
}

/** The same four levels as in the note of each project, with the claims written out. */
function listOfCertainty(built) {
  return `# How firm is the ground?

Main statements of the nine Egyptology projects, sorted after the source review of December 2026. The review was made by an AI assistant and not by an Egyptologist. This file is written by \`npm run build:projects\` from [\`content/egyptology/certainty.mjs\`](../content/egyptology/certainty.mjs); each project carries the same text as a note.

- **Established**: shown by a text, an object or a count that can be looked up.
- **Widely accepted interpretation**: shared by most of the specialists quoted here. It could still change.
- **Disputed**: specialists disagree, and both sides have evidence.
- **Without sufficient support**: stated in the literature quoted, but without evidence that carries it, or contradicted by it.

What was read of each work is stated in [EGYPTOLOGY_SOURCES.md](EGYPTOLOGY_SOURCES.md). Corrections are listed in [EGYPTOLOGICAL_REVIEW.md](EGYPTOLOGICAL_REVIEW.md).

${built.map(([s, { data }]) => {
    const pubs = new Map(data.publications.map((p) => [p.id, p]));
    const cite = (_, c) => { const x = data.claims.find((y) => y.id === `demo${s.code}c${c}`) ?? data.claims[Number(c) - 1], p = pubs.get(x.publicationId), a = p.authors.length ? p.authors : p.editors ?? []; return `(${a.length ? `${a[0].family}${a.length > 1 ? ' and others' : ''} ` : ''}${p.yearLabel ?? p.year ?? ''}${x.page ? `, p. ${x.page}` : x.locator ? `, ${x.locator.replace(/^Abstract/, 'abstract')}` : ''})`; };
    return `## ${s.title}\n\n${LEVELS.map(([k, label]) => `**${label}**\n\n${levelsOf(s)[k].map((x) => `- ${x.replace(/\[@c(\d+)\]/g, cite)}`).join('\n')}`).join('\n\n')}`;
  }).join('\n\n')}
`;
}

/** The research part of a project is kept in content/egyptology/research, the arguments and what they rest on in content/egyptology/arguments, later cases in content/egyptology/cases. Each is laid over the one before. */
function extend(spec, [more, ...rest], first = true) {
  if (!more) return spec;
  const all = { ...spec };
  for (const [part, x] of Object.entries(more)) {
    // The research part rewrote the gaps of the first files. Later parts add to them.
    if (Array.isArray(x)) { all[part] = part === 'gaps' && first ? x : [...(spec[part] ?? []), ...x]; continue; }
    if (typeof x !== 'object') { all[part] = x; continue; }
    all[part] = { ...spec[part] };
    // A record that exists already gains passages, terms, roles and links; nothing in it is replaced.
    for (const [k, y] of Object.entries(x)) {
      const old = spec[part]?.[k];
      if (!old) { all[part][k] = y; continue; }
      if (Array.isArray(old)) { all[part][k] = [...old, ...y]; continue; }
      const merged = { ...old };
      for (const [field, v] of Object.entries(y)) { if (!Array.isArray(v)) problems.push(`${spec.code} ${part} ${k}: “${field}” would replace what is there`); else merged[field] = [...(old[field] ?? []), ...v]; }
      all[part][k] = merged;
    }
  }
  return extend(all, rest, false);
}

const folder = new URL('../content/egyptology/', import.meta.url);
const specs = [];
const layer = async (part, f) => (existsSync(new URL(`${part}/${f}`, folder)) ? (await import(new URL(`${part}/${f}`, folder))).default : undefined);
for (const f of readdirSync(folder).filter((n) => n.endsWith('.mjs') && !['library.mjs', 'certainty.mjs'].includes(n)).sort()) {
  const spec = (await import(new URL(f, folder))).default;
  if (!wanted.length || wanted.includes(spec.key)) specs.push(extend(spec, [await layer('research', f), await layer('arguments', f), await layer('cases', f)].filter(Boolean)));
}
const built = specs.map((s) => [s, build(s, s.code)]);
if (problems.length) console.error(`\n${problems.length} problems:\n  ${problems.join('\n  ')}`);
else for (const [s, project] of built) {
  const file = new URL(`${s.key}.json`, OUT), text = JSON.stringify(project, null, 1) + '\n';
  if (check) { if (!existsSync(file) || readFileSync(file, 'utf8') !== text) problems.push(`${s.key}.json differs from what the sources give`), console.error(`FAIL  ${s.key}.json differs from what the sources give`); else console.log(`ok    ${s.key}.json`); }
  else { mkdirSync(OUT, { recursive: true }); writeFileSync(file, text); }
}
// Two lists for readers of the repository, only when every project was built.
if (!problems.length && !wanted.length) for (const [name, text] of [['EGYPTOLOGY_SOURCES.md', listOfSources(built.map(([, p]) => p.data))], ['EGYPTOLOGY_CERTAINTY.md', listOfCertainty(built)]]) {
  const file = new URL(`../docs/${name}`, import.meta.url);
  if (!check) writeFileSync(file, text);
  else if (!existsSync(file) || readFileSync(file, 'utf8') !== text) problems.push('list'), console.error(`FAIL  docs/${name} is out of date`); else console.log(`ok    ${name}`);
}
await vite.close();
process.exit(problems.length ? 1 : 0);
