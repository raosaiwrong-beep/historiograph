import type { PersonName, Publication, PublicationType } from '../domain/types';
import { makeCiteKey } from '../domain/citation';

const BIB: Record<PublicationType, string> = { book: 'book', chapter: 'incollection', article: 'article', 'primary-source': 'book', thesis: 'phdthesis', report: 'techreport', web: 'misc', other: 'misc' };
const esc = (s: string): string => s.replace(/\\/g, '\\textbackslash ').replace(/([&%$#_{}])/g, '\\$1');
const names = (l: PersonName[]): string => l.map((p) => (p.given ? `${esc(p.family)}, ${esc(p.given)}` : `{${esc(p.family)}}`)).join(' and ');

export function toBibtex(pubs: Publication[]): string {
  const used = new Map<string, number>();
  return `${pubs.map((p) => {
    const base = p.citeKey || makeCiteKey(p);
    const n = used.get(base) ?? 0;
    used.set(base, n + 1);
    const key = n ? `${base}${String.fromCharCode(97 + n)}` : base;
    const type = BIB[p.type];
    const notes = [p.yearLabel && p.year !== null && p.year < 500 ? `Composed ${p.yearLabel}` : '', p.edition, p.incomplete ? 'Record incomplete in Historiograph' : ''].filter(Boolean).join('. ');
    // Works whose edition differs from their first publication keep both dates.
    const separate = p.editionYear && p.editionYear !== p.year;
    const fields: [string, string | undefined][] = [
      ['title', `{${esc(p.title)}}`], ['author', names(p.authors)], ['editor', names(p.editors ?? [])], ['translator', names(p.translators ?? [])],
      ['year', separate ? String(p.editionYear) : p.year === null ? undefined : String(p.year)], ['origdate', separate && p.year !== null ? String(p.year) : undefined],
      [type === 'article' ? 'journal' : 'booktitle', p.containerTitle && esc(p.containerTitle)], [type === 'phdthesis' ? 'school' : type === 'techreport' ? 'institution' : 'publisher', p.publisher && esc(p.publisher)],
      ['address', p.place && esc(p.place)], ['volume', p.volume && esc(p.volume)], ['number', p.issue && esc(p.issue)], ['pages', p.pages?.replace(/–/g, '--')],
      ['doi', p.doi], ['isbn', p.isbn], ['url', p.url], ['language', p.language && esc(p.language)], ['keywords', p.tags.map(esc).join(', ')], ['note', notes && esc(notes)],
    ];
    return `@${type}{${key},\n${fields.filter(([, v]) => v).map(([k, v]) => `  ${k} = {${v}}`).join(',\n')}\n}`;
  }).join('\n\n')}\n`;
}

const RIS: Record<PublicationType, string> = { book: 'BOOK', chapter: 'CHAP', article: 'JOUR', 'primary-source': 'ANCIENT', thesis: 'THES', report: 'RPRT', web: 'ELEC', other: 'GEN' };

export function toRis(pubs: Publication[]): string {
  return pubs.map((p) => {
    const person = (x: PersonName) => (x.given ? `${x.family}, ${x.given}` : x.family);
    const [sp, ep] = (p.pages ?? '').split(/[-–]/);
    const lines: [string, string | undefined][] = [
      ['TY', RIS[p.type]], ['TI', p.title], ...p.authors.map((a): [string, string] => ['AU', person(a)]), ...(p.editors ?? []).map((a): [string, string] => [p.type === 'chapter' ? 'A2' : 'ED', person(a)]),
      ...(p.translators ?? []).map((a): [string, string] => ['A4', person(a)]), ['PY', p.year === null ? undefined : String(p.year)], ['T2', p.containerTitle], ['PB', p.publisher], ['CY', p.place],
      ['VL', p.volume], ['IS', p.issue], ['SP', sp], ['EP', ep], ['ET', p.edition], ['DO', p.doi], ['SN', p.isbn], ['UR', p.url], ['LA', p.language], ...p.tags.map((t): [string, string] => ['KW', t]),
    ];
    return `${lines.filter(([, v]) => v).map(([k, v]) => `${k}  - ${v!.replace(/\s+/g, ' ')}`).join('\r\n')}\r\nER  - \r\n`;
  }).join('\r\n');
}
