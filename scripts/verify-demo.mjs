// Checks the demonstration project against the public-domain transcriptions themselves:
//   1. every stored passage equals the passage in the downloaded text;
//   2. every quotation occurs in its passage, except where a difference is declared.
// Usage: node scripts/verify-demo.mjs [folder holding <ebook-id>.txt files]
import { readFileSync } from 'node:fs';
import { createServer } from 'vite';
import { cut, loadSource, PASSAGES } from './demo-passages.config.mjs';

const stored = JSON.parse(readFileSync(new URL('../src/demo/passages.json', import.meta.url), 'utf8'));
const texts = new Map(await Promise.all([...new Set(PASSAGES.map((p) => p.id))].map(async (id) => [id, await loadSource(id, process.argv[2])])));
let failures = 0;
const report = (ok, label) => { if (!ok) { failures++; console.error(`FAIL  ${label}`); } };

let n = 0;
for (const s of PASSAGES) s.pages.forEach((p, i) => {
  n++;
  report(cut(texts.get(s.id), p.from, p.to) === stored.find((x) => x.source === s.source)?.pages[i]?.text, `${s.source} ${p.label}: stored passage differs from the transcription`);
});
console.log(`${n} passages compared with ${texts.size} transcriptions`);

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const { buildDemo } = await vite.ssrLoadModule('/src/demo/dataset.ts');
  const { joinPages, matchQuotation } = await vite.ssrLoadModule('/src/analysis/quoteMatch.ts');
  const { data, texts: sources } = buildDemo();
  const kinds = {};
  for (const c of data.claims) {
    const src = sources.find((t) => t.id === c.anchor?.sourceId);
    const kind = src ? matchQuotation(c.quotation, joinPages(src.pages)).kind : 'none';
    kinds[kind] = (kinds[kind] ?? 0) + 1;
    report(kind === 'exact' || (kind === 'near' && c.status === 'disputed'), `${c.id}: ${kind}`);
  }
  for (const r of data.relations.filter((x) => x.basis === 'documented')) {
    const src = sources.filter((t) => data.sources.find((s) => s.id === t.id)?.publicationId === r.evidencePublicationId);
    report(src.some((t) => matchQuotation(r.evidenceQuote, joinPages(t.pages)).kind === 'exact'), `${r.id}: evidence not found`);
  }
  console.log(`${data.claims.length} quotations checked:`, kinds);
} finally { await vite.close(); }
console.log(failures ? `${failures} problem(s)` : 'All checks passed');
process.exit(failures ? 1 : 0);
