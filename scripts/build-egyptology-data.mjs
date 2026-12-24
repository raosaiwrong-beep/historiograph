// Regenerates the reference data of the Egyptology module.
//   node scripts/build-egyptology-data.mjs <Unikemet.txt> <tla-dates.json>
// Unikemet.txt:    https://www.unicode.org/Public/18.0.0/ucd/Unikemet.txt (Unicode License v3)
// tla-dates.json:  the "date" entries of https://api.thesaurus-linguae-aegyptiae.de/thesaurus/all (CC BY 4.0)
import { readFileSync, writeFileSync } from 'node:fs';

const [uni, tla] = process.argv.slice(2);
if (!uni || !tla) { console.error('Usage: node scripts/build-egyptology-data.mjs <Unikemet.txt> <tla-dates.json>'); process.exit(1); }
const out = (name, value) => { const s = `${JSON.stringify(value)}\n`; writeFileSync(new URL(`../src/egyptology/data/${name}`, import.meta.url), s); console.log(name, `${s.length} bytes`); };

// ---- Signs: the basic block, which the bundled font covers completely ----
const rows = new Map();
for (const line of readFileSync(uni, 'utf8').split('\n')) {
  if (!line.startsWith('U+')) continue;
  const [cp, tag, value] = line.split('\t');
  const n = parseInt(cp.slice(2), 16);
  if (n < 0x13000 || n > 0x1342f) continue;
  if (!rows.has(n)) rows.set(n, {});
  rows.get(n)[tag.slice(4)] = value.trim();
}
// "A001" -> "A1", "A005A" -> "A5a", "NL001" -> "NL1", "AA001" -> "Aa1"
const gardiner = (raw) => { const m = raw.match(/^([A-Z]+)0*(\d+)([A-Z]*)$/); return m ? `${m[1] === 'AA' ? 'Aa' : m[1]}${m[2]}${m[3].toLowerCase()}` : raw; };
const signs = [...rows].sort((a, b) => a[0] - b[0]).map(([n, r]) => [n - 0x13000, gardiner(r.UniK), r.Desc ?? '', r.Func ?? '', r.FVal ?? '']);
out('signs.json', signs);

// ---- Reigns and dynasties ----
const all = JSON.parse(readFileSync(tla, 'utf8'));
const FIX = { Dynastie: 'Dynasty', Scheschonq: 'Shoshenq', Chaba: 'Khaba', Nektanebo: 'Nectanebo', Ptolemaios: 'Ptolemy' };
const label = (x) => {
  let s = (x.labels?.en?.[0] ?? x.labels?.de?.[0] ?? '').replace(/^[^\p{L}\p{N}("\s]\d+[^\p{L}\p{N}("\s]\s*/u, '').replace(/ \(Gesamtzeitraum\)/, '').replace(/\bNN\b ?/, '').replace(/([IVX]+)\./g, '$1').replace(/^\((\w+)\)$/, '$1').trim();
  for (const [a, b] of Object.entries(FIX)) s = s.replace(new RegExp(`\\b${a}\\b`), b);
  return s;
};
const date = (x) => x.passport?.thesaurus_date?.[0]?.main_group?.[0] ?? {};
const children = (id) => all.filter((x) => x.superordinate?.some((s) => s.id === id));
const entries = [];
const seen = new Set();
for (const d of all.filter((x) => /dynast(y|ies|ie)|^Ptolemaic/i.test(label(x)) && !/reunification|rival kings|Dynasties \(|Epochen/.test(label(x)))) {
  const name = label(d), g = date(d);
  const dynasty = name.match(/^(\d+)/)?.[1] ?? (name.match(/^Dynasty (0)/)?.[1]) ?? '';
  if (!g.start || seen.has(name) || +g.start[0] >= -30) continue; // pharaonic to Ptolemaic
  seen.add(name);
  entries.push({ dynasty, period: name.replace(' (entire length)', ''), start: +g.start[0], end: +g.end[0] });
  const rulers = [...children(d.id), ...children(d.id).filter((k) => /reunification/.test(label(k))).flatMap((k) => children(k.id))];
  for (const k of new Set(rulers)) {
    const l = label(k).replace(/^\((.+)\)$/, '$1'), kg = date(k);
    if (/Dynasty|Dynasties|before reunification|after reunification|sole reign|\[/.test(l) || !kg.start) continue;
    const ref = kg.reference?.[0] ?? '';
    const quality = /Künstlich/.test(ref) ? 'order' : /Popko\/Köhler/.test(ref) || !ref ? 'estimate' : undefined;
    entries.push({ dynasty, ruler: l.replace(' (complete reign)', ''), start: +kg.start[0], end: +kg.end[0], ...(quality ? { quality } : {}), tla: k.id });
  }
}
entries.sort((a, b) => a.start - b.start || Number(!!a.ruler) - Number(!!b.ruler) || a.end - b.end);
out('tla-reigns.json', entries);
console.log(signs.length, 'signs;', entries.filter((e) => e.ruler).length, 'rulers;', entries.filter((e) => !e.ruler).map((e) => e.period).join(' | '));
