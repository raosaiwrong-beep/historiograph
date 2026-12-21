// Writes THIRD_PARTY_NOTICES.md from the packages that end up in the built files.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
const packages = ['react', 'react-dom', 'scheduler', 'idb', 'pdfjs-dist', '@anthropic-ai/sdk', '@opentelemetry/api', 'standardwebhooks', '@stablelib/base64', 'fast-sha256', '@fontsource-variable/hanken-grotesk', '@fontsource-variable/literata'];
let out = '# Third-party notices\n\nThe built files contain the following packages, under their own licences.\n';
for (const p of packages) {
  const dir = `node_modules/${p}`;
  if (!existsSync(dir)) { console.log(`not installed, skipped: ${p}`); continue; }
  const { version, license } = JSON.parse(readFileSync(`${dir}/package.json`, 'utf8'));
  const files = readdirSync(dir).filter((f) => /^licen[cs]e|^notice/i.test(f));
  out += `\n## ${p} ${version} (${license})\n\n\`\`\`text\n${files.map((f) => readFileSync(`${dir}/${f}`, 'utf8').trim()).join('\n\n') || 'No licence file is included in the package.'}\n\`\`\`\n`;
}
writeFileSync('THIRD_PARTY_NOTICES.md', out);
