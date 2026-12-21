import type { PublicationType } from '../domain/types';
import { parsePerson } from '../domain/citation';
import { parseYear } from '../domain/dates';
import { cleanDoi, type Draft, type ImportResult } from './bibtex';

const TYPES: Record<string, PublicationType> = {
  JOUR: 'article', JFULL: 'article', MGZN: 'article', NEWS: 'article', BOOK: 'book', EBOOK: 'book', EDBOOK: 'book', CHAP: 'chapter', ECHAP: 'chapter', CPAPER: 'chapter', CONF: 'chapter',
  THES: 'thesis', RPRT: 'report', ELEC: 'web', BLOG: 'web', ANCIENT: 'primary-source', MANSCPT: 'primary-source',
};

export function importRis(input: string): ImportResult {
  const warnings: string[] = [];
  const records: Draft[] = [];
  let cur: Map<string, string[]> | null = null;
  let last = '';
  const finish = () => {
    if (!cur) return;
    const f = cur; cur = null;
    const all = (...tags: string[]) => tags.flatMap((t) => f.get(t) ?? []).filter(Boolean);
    const one = (...tags: string[]) => all(...tags)[0];
    const title = one('TI', 'T1', 'CT');
    if (!title) { warnings.push('Skipped a record without a title.'); return; }
    const type = TYPES[one('TY') ?? ''] ?? 'other';
    const rawYear = (one('PY', 'Y1', 'DA') ?? '').split('/')[0]!;
    const start = one('SP'), end = one('EP');
    records.push({
      type, title, authors: all('AU', 'A1').map(parsePerson), editors: all(type === 'chapter' ? 'A2' : 'ED', 'ED').map(parsePerson), translators: all('A4').map(parsePerson),
      year: parseYear(rawYear), containerTitle: one('JO', 'JF', 'T2', 'BT', 'JA'), publisher: one('PB'), place: one('CY', 'PP'),
      volume: one('VL'), issue: one('IS'), pages: start ? (end && end !== start ? `${start}–${end}` : start) : undefined, edition: one('ET'),
      doi: cleanDoi(one('DO', 'M3') ?? '') || undefined, isbn: type === 'article' ? undefined : one('SN'), url: one('UR', 'L2'), language: one('LA'),
      abstract: one('AB', 'N2'), notes: one('N1'), tags: all('KW'), citeKey: undefined, recordSource: 'ris',
    });
  };
  for (const line of input.replace(/^\uFEFF/, '').split(/\r\n?|\n/)) {
    const m = /^([A-Z][A-Z0-9])\s{1,2}-\s?(.*)$/.exec(line);
    if (m) {
      const [, tag, value] = m as unknown as [string, string, string];
      if (tag === 'ER') { finish(); continue; }
      if (tag === 'TY') { finish(); cur = new Map(); }
      if (!cur) continue;
      cur.set(tag, [...(cur.get(tag) ?? []), value.trim()]);
      last = tag;
    } else if (cur && last && line.trim()) {
      const values = cur.get(last)!;
      values[values.length - 1] += ` ${line.trim()}`;
    }
  }
  finish();
  if (!records.length && !warnings.length) warnings.push('No RIS records were found.');
  return { records, warnings };
}
