// Reads public-domain books with their printed page numbers.
//   g:<id>   Project Gutenberg web edition; page numbers come from the page anchors in the file.
//   a:<id>   Internet Archive scan (machine-read text); page numbers come from the running heads.
// Downloads are kept in a folder (SOURCES, default .sources) so that a second run needs no network.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const DIR = process.env.SOURCES ?? '.sources';
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', hellip: '…' };
const entities = (s) => s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e) => (e[0] === '#' ? String.fromCodePoint(/^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1)) : NAMED[e] ?? m));
const tidy = (s) => s.replace(/\s+/g, ' ').replace(/ ([,;:.!?)\]])/g, '$1').trim();

// Most scans name their text after the item; these do not.
const FILES = {
  TheRhindPapyrusVolume1: 'The_Rhind_Papyrus_Volume_1_djvu.txt',
  Peet_1923: 'Peet, T. Eric - The Rhind mathematical papyrus British Museum 10057 and 10058 (1970) LR_djvu.txt',
};
export const urlOf = (key) => { const [kind, id] = [key[0], key.slice(2)]; if (FILES[id]) return `https://archive.org/stream/${id}/${encodeURIComponent(FILES[id])}`; return kind === 'g' ? `https://www.gutenberg.org/cache/epub/${id}/pg${id}-images.html` : `https://archive.org/stream/${id}/${id}_djvu.txt`; };

function raw(key) {
  const file = `${DIR}/${key.replace(':', '-')}.html`;
  if (!existsSync(file)) { mkdirSync(DIR, { recursive: true }); execFileSync('curl', ['-sSfL', '--retry', '2', '--max-time', '110', '-o', file, urlOf(key)]); }
  return readFileSync(file, 'utf8');
}

const roman = (s) => s.toLowerCase();
/** @returns {{label: string, text: string, sure: boolean}[]} pages in reading order */
export function loadPages(key) {
  return key[0] === 'g' ? gutenberg(raw(key)) : archive(raw(key), key.slice(2));
}

function gutenberg(html) {
  let x = html.replace(/<(style|script|head)\b[\s\S]*?<\/\1>/gi, '');
  const start = x.search(/\*\*\* ?START OF TH/i); const end = x.search(/\*\*\* ?END OF TH/i);
  x = x.slice(start < 0 ? 0 : x.indexOf('***', start + 4) + 3, end < 0 ? undefined : end);
  // The visible page number is dropped; the anchor becomes a page break.
  x = x.replace(/<(?:a|span|div|p)\b[^>]*\b(?:id|name)="(?:page|pg|p)[_-]?0*(\d+|[ivxl]+)"[^>]*>/gi, (m, n) => `\u0001${roman(n)}\u0002${m}`);
  x = x.replace(/<(span|div|a|p)\b[^>]*class="[^"]*\b(?:pagenum|pageno|pageno-?\w*|page-?num\w*|x-ebookmaker-pageno)\b[^"]*"[^>]*>([\s\S]*?)<\/\1>/gi, (m) => (m.match(/\u0001[^\u0002]*\u0002/g) ?? []).join(''));
  x = x.replace(/<a\b[^>]*class="[^"]*(?:fnanchor|noteref|pginternal)[^"]*"[^>]*>\s*(?:<[^>]+>\s*)*[\[(]?\d+[\])]?\s*(?:<[^>]+>\s*)*<\/a>/gi, '').replace(/<sup\b[\s\S]*?<\/sup>/gi, '');
  x = entities(x.replace(/<\/(?:p|div|h\d|li|tr|blockquote)>|<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ''));
  const out = []; let label = '';
  for (const part of x.split(/(\u0001[^\u0002]*\u0002)/)) {
    if (part[0] === '\u0001') label = part.slice(1, -1); else { const text = tidy(part); if (text) out.push({ label, text, sure: !!label }); }
  }
  return out;
}

function archive(html, id) {
  const text = entities(/<pre[^>]*>([\s\S]*?)<\/pre>/.exec(html)?.[1] ?? (/^\s*<!doctype/i.test(html) ? '' : html));
  const lines = text.split('\n'); const heads = [];
  lines.forEach((l, i) => {
    const s = l.trim(); const m = /^(\d{1,3})\s+([A-Z][A-Z .,'’&;:\-—]{5,})$/.exec(s) ?? /^([A-Z][A-Z .,'’&;:\-—]{5,}?)\s+(\d{1,3})$/.exec(s) ?? /^(\d{1,3}) {2,}([A-Z][\w .,'’&;:\-—]{5,60})(?:\s*\[.*)?$/.exec(l) ?? /^([A-Z][\w .,'’&;:\-—]{5,60}?) {2,}(\d{1,3})$/.exec(l);
    if (m) heads.push([i, +(/^\d/.test(m[1]) ? m[1] : m[2])]);
  });
  // In the editions of the Rhind papyrus the page number stands alone on its line.
  if (FILES[id]) {
    lines.forEach((l, i) => { if (/^\s*\d{1,3}\s*$/.test(l)) heads.push([i, +l]); });
    heads.sort((a, b) => a[0] - b[0]);
    const chain = [];
    for (const [i, n] of heads) { const [at, last] = chain.at(-1) ?? [0, 1]; if (n > last && n <= last + 3 && i - at > 30) chain.push([i, n]); }
    return chain.map(([i, n], k) => ({ label: String(n), text: join(lines.slice(i + 1, chain[k + 1]?.[0])), sure: chain[k + 1]?.[1] === n + 1 }));
  }
  // A running head counts only if its neighbours agree with it; machine reading garbles many.
  const good = heads.filter(([, n], i) => heads.slice(Math.max(0, i - 3), i + 4).some(([, k], j) => k !== n && Math.abs(k - n) <= 3 && j >= 0));
  const out = [{ label: '', text: tidy(lines.slice(0, good[0]?.[0] ?? undefined).join('\n')), sure: false }];
  good.forEach(([i, n], k) => out.push({ label: String(n), text: join(lines.slice(i + 1, good[k + 1]?.[0])), sure: !good[k + 1] || good[k + 1][1] === n + 1 }));
  return out.filter((p) => p.text);
}
const join = (lines) => tidy(lines.join('\n').replace(/(\p{Ll})[-¬]\s*\n\s*(?=\p{Ll})/gu, '$1'));

// Command line: node scripts/source-texts.mjs <key> <regular expression> [context]
if (process.argv[1]?.endsWith('source-texts.mjs') && process.argv[3]) {
  const [, , key, re, width = '260', max = '6'] = process.argv; let n = 0;
  for (const p of loadPages(key)) for (const m of p.text.matchAll(new RegExp(re, 'gi'))) { if (n++ >= +max) process.exit(); console.log(`[${key} p.${p.label}${p.sure ? '' : '?'}] …${p.text.slice(Math.max(0, m.index - +width), m.index + +width)}…`); }
}
