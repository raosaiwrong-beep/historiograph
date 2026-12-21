import type { PersonName, Publication, PublicationType } from '../domain/types';
import { parsePerson } from '../domain/citation';
import { parseYear } from '../domain/dates';

/** A bibliographic record that has not been given an id or project yet. */
export type Draft = Omit<Partial<Publication>, 'id' | 'projectId'> & Pick<Publication, 'title' | 'authors' | 'type' | 'recordSource'>;
export interface ImportResult { records: Draft[]; warnings: string[] }

interface Entry { type: string; key: string; fields: Record<string, string> }

const MONTHS: Record<string, string> = Object.fromEntries(
  ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].map((m) => [m, m[0]!.toUpperCase() + m.slice(1)]),
);

/** A small recursive reader: handles nested braces, quoted values, # concatenation and @string. */
export function readBibtex(input: string): { entries: Entry[]; warnings: string[] } {
  const entries: Entry[] = [];
  const warnings: string[] = [];
  const strings: Record<string, string> = { ...MONTHS };
  let i = 0;
  const skip = () => { while (i < input.length && /[\s,]/.test(input[i]!)) i++; };
  const braced = (): string => {
    let depth = 0; const start = i + 1;
    for (; i < input.length; i++) {
      if (input[i] === '\\') { i++; continue; }
      if (input[i] === '{') depth++;
      else if (input[i] === '}' && --depth === 0) return input.slice(start, i++);
    }
    throw new Error('unbalanced braces');
  };
  const quoted = (): string => {
    let depth = 0; const start = ++i;
    for (; i < input.length; i++) {
      if (input[i] === '\\') { i++; continue; }
      if (input[i] === '{') depth++;
      else if (input[i] === '}') depth--;
      else if (input[i] === '"' && depth === 0) return input.slice(start, i++);
    }
    throw new Error('unterminated string');
  };
  const value = (): string => {
    let out = '';
    for (;;) {
      while (/\s/.test(input[i] ?? '')) i++;
      if (input[i] === '{') out += braced();
      else if (input[i] === '"') out += quoted();
      else {
        const m = /^[^\s,#}]+/.exec(input.slice(i, i + 200));
        if (!m) throw new Error('missing value');
        i += m[0].length;
        out += strings[m[0].toLowerCase()] ?? m[0];
      }
      while (/\s/.test(input[i] ?? '')) i++;
      if (input[i] !== '#') return out;
      i++;
    }
  };
  while ((i = input.indexOf('@', i)) >= 0) {
    const head = /^@\s*([a-zA-Z]+)\s*[{(]/.exec(input.slice(i, i + 80));
    if (!head) { i++; continue; }
    const type = head[1]!.toLowerCase();
    const at = i;
    i += head[0].length;
    if (type === 'comment' || type === 'preamble') { i = at + head[0].length - 1; try { braced(); } catch { i = at + 1; } continue; }
    let key = '';
    try {
      if (type !== 'string') {
        const m = /^\s*([^,}\s]*)\s*,?/.exec(input.slice(i, i + 400))!;
        key = m[1]!; i += m[0].length;
      }
      const fields: Record<string, string> = {};
      for (;;) {
        skip();
        if (i >= input.length) throw new Error('entry is not closed');
        if (input[i] === '}' || input[i] === ')') { i++; break; }
        const m = /^([\w:.+-]+)\s*=\s*/.exec(input.slice(i, i + 120));
        if (!m) throw new Error(`cannot read a field near “${input.slice(i, i + 24).trim()}”`);
        i += m[0].length;
        fields[m[1]!.toLowerCase()] = value();
      }
      if (type === 'string') for (const [k, v] of Object.entries(fields)) strings[k] = v;
      else entries.push({ type, key, fields });
    } catch (e) {
      warnings.push(`Skipped entry${key ? ` “${key}”` : ''}: ${(e as Error).message}.`);
      const next = input.indexOf('\n@', at + 1);
      if (next < 0) break;
      i = next;
    }
  }
  return { entries, warnings };
}

const ACCENT: Record<string, string> = { '"': '\u0308', "'": '\u0301', '`': '\u0300', '^': '\u0302', '~': '\u0303', '=': '\u0304', '.': '\u0307', u: '\u0306', v: '\u030C', H: '\u030B', c: '\u0327', k: '\u0328', r: '\u030A', d: '\u0323', b: '\u0331' };
const LETTERS: Record<string, string> = { ss: 'ß', ae: 'æ', AE: 'Æ', oe: 'œ', OE: 'Œ', o: 'ø', O: 'Ø', aa: 'å', AA: 'Å', l: 'ł', L: 'Ł', i: 'ı', j: 'ȷ', textendash: '–', textemdash: '—', textquoteright: '’', textquoteleft: '‘' };

export function decodeLatex(s: string): string {
  return s
    .replace(/\\(["'`^~=.])\s*\{?\s*\\?([a-zA-Z])\s*\}?/g, (_m, a: string, l: string) => (l + ACCENT[a]!).normalize('NFC'))
    .replace(/\\([uvHckrdb])(?:\s*\{\s*\\?([a-zA-Z])\s*\}|\s+([a-zA-Z]))/g, (_m, a: string, l1?: string, l2?: string) => ((l1 ?? l2)! + ACCENT[a]!).normalize('NFC'))
    .replace(/\\([a-zA-Z]+)(?:\s*\{\}|\s+|(?![a-zA-Z]))/g, (m, w: string) => LETTERS[w] ?? (/^(emph|textit|textbf|textsc|textrm|text|mkbibquote|mkbibemph)$/.test(w) ? '' : m))
    .replace(/\\([&%$#_{}])/g, '$1').replace(/---/g, '—').replace(/--/g, '–').replace(/~/g, ' ')
    .replace(/(^|[^\\])[{}]/g, '$1').replace(/[{}]/g, '').replace(/\s+/g, ' ').trim();
}

const TYPES: Record<string, PublicationType> = {
  article: 'article', book: 'book', inbook: 'chapter', incollection: 'chapter', inproceedings: 'chapter', conference: 'chapter', collection: 'book',
  mvbook: 'book', proceedings: 'book', phdthesis: 'thesis', mastersthesis: 'thesis', thesis: 'thesis', techreport: 'report', report: 'report', online: 'web', www: 'web', booklet: 'book', bookinbook: 'chapter',
};

function people(raw?: string): PersonName[] {
  if (!raw) return [];
  // "and" separates names only outside braces, so {Clay Mathematics and Co.} stays whole.
  const parts: string[] = [];
  let depth = 0, cur = '';
  for (const tok of raw.split(/(\s+and\s+|[{}])/i)) {
    if (tok === '{') depth++;
    if (tok === '}') depth--;
    if (depth === 0 && /^\s+and\s+$/i.test(tok)) { parts.push(cur); cur = ''; } else cur += tok;
  }
  parts.push(cur);
  return parts.map((p) => p.trim()).filter((p) => p && p.toLowerCase() !== 'others')
    .map((p) => (/^\{.*\}$/.test(p) ? { family: decodeLatex(p) } : parsePerson(decodeLatex(p))));
}

export const cleanDoi = (raw: string): string => {
  const m = /10\.\d{4,9}\/\S+/.exec(decodeURIComponentSafe(raw.trim()));
  return m ? m[0].replace(/[.,;)\]]+$/, '') : '';
};
const decodeURIComponentSafe = (s: string): string => { try { return decodeURIComponent(s); } catch { return s; } };

export function importBibtex(input: string): ImportResult {
  const { entries, warnings } = readBibtex(input);
  const records = entries.flatMap((e): Draft[] => {
    const f = (...names: string[]) => { for (const n of names) if (e.fields[n]) return decodeLatex(e.fields[n]!) || undefined; return undefined; };
    const title = [f('title'), f('subtitle')].filter(Boolean).join(': ');
    if (!title) { warnings.push(`Skipped entry “${e.key}”: it has no title.`); return []; }
    const rawYear = f('origdate', 'year', 'date') ?? '';
    return [{
      type: TYPES[e.type] ?? 'other', title, authors: people(e.fields.author), editors: people(e.fields.editor), translators: people(e.fields.translator),
      year: parseYear(rawYear), yearLabel: /c\.|circa|\?|bce?|century/i.test(rawYear) ? rawYear : undefined,
      editionYear: f('origdate') ? parseYear(f('year', 'date') ?? '') : undefined,
      containerTitle: f('journaltitle', 'journal', 'booktitle'), publisher: f('publisher', 'institution', 'school'), place: f('location', 'address'),
      volume: f('volume'), issue: f('number', 'issue'), pages: f('pages'), edition: f('edition'), isbn: f('isbn'),
      doi: e.fields.doi ? cleanDoi(e.fields.doi) || undefined : undefined, url: e.fields.url?.trim(), language: f('langid', 'language'),
      abstract: f('abstract'), notes: f('note', 'annotation', 'annote'), tags: (f('keywords') ?? '').split(/[,;]/).map((t) => t.trim()).filter(Boolean),
      citeKey: e.key || undefined, recordSource: 'bibtex',
    }];
  });
  if (!entries.length && !warnings.length) warnings.push('No BibTeX entries were found.');
  return { records, warnings };
}
