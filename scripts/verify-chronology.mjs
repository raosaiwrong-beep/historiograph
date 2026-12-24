// Checks the two older chronologies in src/egyptology/chronology.ts against the scanned books,
// and the reign list against its own order. Machine reading confuses 1 with I and 8 with S in
// figures, and splits some numbers; only those confusions are undone.
// Usage: node scripts/verify-chronology.mjs   (downloads are cached in the folder named by SOURCES)
import { createServer } from 'vite';
import { loadPages } from './source-texts.mjs';

let failures = 0, n = 0;
const report = (ok, label) => { n++; if (!ok) { failures++; console.error(`FAIL  ${label}`); } };
const figures = (s) => s.replace(/\b[\dISl]{4}\b/g, (m) => (/\d/.test(m) ? m.replace(/[Il]/g, '1').replace(/S/g, '8') : m)).replace(/\b(\d) (\d{3})\b/g, '$1$2').replace(/(\d)\s*(?:-|–|—|to)\s*(\d)/g, '$1-$2');

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const { BREASTED_1905, PETRIE_1906, loadReference } = await vite.ssrLoadModule('/src/egyptology/chronology.ts');
  const breasted = figures(loadPages('a:historyofegyptfr00brea').find((p) => p.label === '21' && p.sure).text);
  for (const e of BREASTED_1905.entries) report(breasted.includes(`${-e.start}-${-e.end}`), `Breasted, p. 21: ${e.period} ${-e.start}-${-e.end}`);

  const pages = loadPages('a:researchesinsina00petruoft');
  const list = figures(pages.find((p) => p.text.includes('Dynasty Began')).text.replace(/^.*?Dynasty Began/s, ''));
  const dynasties = PETRIE_1906.entries.filter((e) => !e.ruler);
  for (const e of dynasties) { report(list.includes(String(-e.start)), `Petrie, p. 175: dynasty ${e.dynasty} began ${-e.start}`); report(list.includes(String(-e.end)), `Petrie, p. 175: next dynasty began ${-e.end}`); }
  const front = figures(pages.map((p) => p.text).join(' '));
  for (const e of PETRIE_1906.entries.filter((x) => x.ruler)) report(new RegExp(`\\b${-e.start}-${-e.end}\\b`).test(front), `Petrie, list of kings: ${e.ruler} ${-e.start}-${-e.end}`);

  const ref = await loadReference();
  for (const e of ref.entries) report(e.start <= e.end, `Reign list: ${e.ruler ?? e.period} ends before it begins`);
} finally { await vite.close(); }
console.log(failures ? `${failures} of ${n} checks failed` : `All ${n} checks passed`);
process.exit(failures ? 1 : 0);
