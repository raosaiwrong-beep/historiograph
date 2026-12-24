// Writes THIRD_PARTY_NOTICES.md from the packages that end up in the built files.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
const packages = ['react', 'react-dom', 'scheduler', 'idb', 'pdfjs-dist', '@anthropic-ai/sdk', '@opentelemetry/api', 'standardwebhooks', '@stablelib/base64', 'fast-sha256', '@fontsource-variable/hanken-grotesk', '@fontsource-variable/literata', '@fontsource/noto-serif', '@fontsource/noto-sans-egyptian-hieroglyphs'];
const data = `
## Data included in the built files

- **Sign list** (\`src/egyptology/data/signs.json\`): derived from the Unikemet database, Unicode 17. Copyright © Unicode, Inc. Unicode License v3, https://www.unicode.org/license.txt
- **Word index of the Egyptian corpus** (\`src/egyptology/corpus-index.json\`): made from the ORAEC edition of the Thesaurus Linguae Aegyptiae, https://github.com/oraec/corpus_raw_data. Words, meanings, titles, dates and places of 13,026 texts, and the dictionary form of each word in the order of the text. Spellings, translations and comments are not included. The index is under the same licence, CC BY-SA 4.0, https://creativecommons.org/licenses/by-sa/4.0/
- **Reign dates** (\`src/egyptology/data/tla-reigns.json\`): from the date thesaurus of the Thesaurus Linguae Aegyptiae, Berlin-Brandenburgische Akademie der Wissenschaften and Sächsische Akademie der Wissenschaften zu Leipzig. CC BY 4.0, https://creativecommons.org/licenses/by/4.0/ Labels were shortened and the dates written as numbers.
- **Egyptian texts in the demonstration projects** (\`src/demo/egyptology/*.json\`): transliterations, hieroglyphs and German translations from the Thesaurus Linguae Aegyptiae, by way of ORAEC (Simon D. Schweitzer and contributors). The editor is named with each text. CC BY-SA 4.0, https://creativecommons.org/licenses/by-sa/4.0/ The English renderings of these translations were made for Historiograph and are under the same licence. The MIT License of the program does not apply to these passages.
- **Bibliographic records** of recent works: Crossref. The sentences quoted from abstracts belong to their publishers and are used as short quotations.
`;
let out = '# Third-party notices\n\nThe built files contain the following packages, under their own licences.\n';
for (const p of packages) {
  const dir = `node_modules/${p}`;
  if (!existsSync(dir)) { console.log(`not installed, skipped: ${p}`); continue; }
  const { version, license } = JSON.parse(readFileSync(`${dir}/package.json`, 'utf8'));
  const files = readdirSync(dir).filter((f) => /^licen[cs]e|^notice/i.test(f));
  out += `\n## ${p} ${version} (${license})\n\n\`\`\`text\n${files.map((f) => readFileSync(`${dir}/${f}`, 'utf8').trim()).join('\n\n') || 'No licence file is included in the package.'}\n\`\`\`\n`;
}
writeFileSync('THIRD_PARTY_NOTICES.md', out.replace('\n## react ', `${data}\n## react `));
