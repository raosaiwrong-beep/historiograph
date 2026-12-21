// Regenerates src/demo/passages.json from the public-domain transcriptions.
// Usage: node scripts/build-demo.mjs [folder holding <ebook-id>.txt files]
import { writeFileSync } from 'node:fs';
import { cut, loadSource, PASSAGES } from './demo-passages.config.mjs';

const texts = new Map(await Promise.all([...new Set(PASSAGES.map((p) => p.id))].map(async (id) => [id, await loadSource(id, process.argv[2])])));
const out = PASSAGES.map(({ source, pub, id, pages }) => ({
  source, pub, ebook: id, pages: pages.map((p) => ({ label: p.label, text: cut(texts.get(id), p.from, p.to) })),
}));
writeFileSync(new URL('../src/demo/passages.json', import.meta.url), `${JSON.stringify(out, null, 1)}\n`);
console.log(`${out.length} sources, ${out.reduce((n, s) => n + s.pages.length, 0)} passages, ${JSON.stringify(out).length} bytes`);
