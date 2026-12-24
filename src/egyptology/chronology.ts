import type { ChronologyEntry, ChronologyScheme } from '../domain/types';
import { formatYear, parseYear } from '../domain/dates';
import { fold } from '../domain/util';
import { foldTransliteration } from './transliteration';

const d = (dynasty: string, start: number, end: number, period?: string): ChronologyEntry => ({ dynasty, period: period ?? `Dynasty ${dynasty}`, start, end });
const r = (dynasty: string, ruler: string, start: number, end: number): ChronologyEntry => ({ dynasty, ruler, start, end });

/**
 * Two published reconstructions from 1905 and 1906. They stand here as evidence of
 * the disagreement between the "short" and the "long" chronology, not as dates to use.
 * scripts/verify-chronology.mjs checks every number against the scanned books.
 */
export const BREASTED_1905: ChronologyScheme = {
  id: 'breasted1905', label: 'Breasted 1905 (short chronology)',
  source: 'J. H. Breasted, A History of Egypt (New York: Scribner, 1905), p. 21',
  note: 'Dead reckoning from minimum reign lengths, joined to a Sothic date for the Twelfth Dynasty. Superseded; shown for the history of the debate.',
  entries: [
    d('1', -3400, -2980, 'First two dynasties'), d('3', -2980, -2475, 'Old Kingdom: Dynasties Three to Six'), d('9', -2445, -2160, 'Eighteen Heracleopolitans'),
    d('11', -2160, -1788, 'Middle Kingdom: Dynasties Eleven and Twelve'), d('13', -1788, -1580, 'Internal conflicts of the feudatories, and the Hyksos'),
    d('18', -1580, -1350, 'Empire, first period: Eighteenth Dynasty'), d('19', -1350, -1150, 'Empire, second period: Nineteenth and part of the Twentieth Dynasty'),
    d('20', -1150, -1090, 'Last two generations of the Twentieth Dynasty'), d('21', -1090, -945, 'Twenty-First Dynasty'), d('22', -945, -712, 'Dynasties Twenty-Two to Twenty-Four'),
    d('25', -712, -663, 'Twenty-Fifth Dynasty'), d('26', -663, -525, 'Twenty-Sixth Dynasty'),
  ],
};
const petrie = [5510, 5247, 4945, 4731, 4454, 4206, 4003, 3933, 3787, 3687, 3502, 3459, 3246, 2793, 2533, 2249, 1731, 1580, 1322, 1202, 1102, 952, 755, 721];
export const PETRIE_1906: ChronologyScheme = {
  id: 'petrie1906', label: 'Petrie 1906 (long chronology)',
  source: 'W. M. F. Petrie, Researches in Sinai (London: John Murray, 1906), p. 175, and the list of kings in the front matter',
  note: 'Places the Twelfth Dynasty one whole Sothic period of 1,460 years earlier than the Berlin school did. The book gives only the year in which each dynasty began. Superseded; shown for the history of the debate.',
  entries: [
    ...petrie.slice(0, -1).map((y, i) => d(String(i + 1), -y, -petrie[i + 1]!)),
    r('4', 'Khufu', -4702, -4639), r('5', 'Sahure', -4426, -4413), r('5', 'Djedkare Isesi', -4283, -4239), r('5', 'Unas', -4239, -4206), r('6', 'Pepi I', -4167, -4114), r('6', 'Pepi II', -4107, -4012),
    r('12', 'Amenemhat I', -3459, -3429), r('12', 'Senwosret I', -3439, -3395), r('12', 'Amenemhat II', -3397, -3362), r('12', 'Senwosret II', -3365, -3341), r('12', 'Senwosret III', -3341, -3303), r('12', 'Amenemhat III', -3303, -3259), r('12', 'Amenemhat IV', -3259, -3250),
    r('18', 'Thutmose III', -1481, -1449),
  ].sort((a, b) => a.start - b.start || Number(!!a.ruler) - Number(!!b.ruler)),
};

export const TLA_ID = 'tla2024';
let cache: Promise<ChronologyScheme> | null = null;
export const loadReference = (): Promise<ChronologyScheme> => (cache ??= import('./data/tla-reigns.json').then((m) => ({
  id: TLA_ID, label: 'Thesaurus Linguae Aegyptiae (current reference)',
  source: 'Date thesaurus of the Thesaurus Linguae Aegyptiae, Berlin-Brandenburgische Akademie der Wissenschaften and Sächsische Akademie der Wissenschaften zu Leipzig, read on 22 December 2026',
  licence: 'CC BY 4.0',
  note: 'From the Twelfth Dynasty onwards it mostly follows Hornung, Krauss and Warburton, Ancient Egyptian Chronology (2006). A working convention, not a settled result.',
  entries: m.default as ChronologyEntry[],
})));

export const entryLabel = (e: ChronologyEntry): string => e.ruler ?? e.period ?? `Dynasty ${e.dynasty}`;
const key = (s: string): string => fold(foldTransliteration(s)).replace(/thutmos(e|is)|tuthmosis|dhutmose/g, 'tuthmosis').replace(/sesostris|senusert|senusret/g, 'senwosret').replace(/amenemhet/g, 'amenemhat').replace(/amenophis/g, 'amenhotep').replace(/rameses|ramses/g, 'ramesses').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

/** Finds a ruler by any common spelling: "Sesostris III" and "Senusret III" find Senwosret III. */
export function findRuler(scheme: ChronologyScheme, name: string): ChronologyEntry | undefined {
  const q = key(name).split(' ').filter(Boolean);
  if (!q.length) return undefined;
  return scheme.entries.find((e) => { if (!e.ruler) return false; const words = key(e.ruler).split(' '); return q.every((w) => words.includes(w)); });
}

/** Rulers and dynasties whose dates include any year between the two given. */
export const inPeriod = (scheme: ChronologyScheme, start: number, end: number): ChronologyEntry[] => scheme.entries.filter((e) => e.start <= end && e.end >= start);

export interface DynastyRow { dynasty: string; dates: Map<string, { start: number; end: number; label: string }> }
/** Lines the schemes up by dynasty so that their disagreement can be read off. */
export function compareSchemes(schemes: ChronologyScheme[]): DynastyRow[] {
  const rows = new Map<string, DynastyRow>();
  for (const s of schemes) for (const e of s.entries) {
    if (e.ruler || !e.dynasty) continue;
    let row = rows.get(e.dynasty);
    if (!row) rows.set(e.dynasty, (row = { dynasty: e.dynasty, dates: new Map() }));
    if (!row.dates.has(s.id)) row.dates.set(s.id, { start: e.start, end: e.end, label: e.period ?? '' });
  }
  return [...rows.values()].sort((a, b) => Number(a.dynasty) - Number(b.dynasty));
}

/**
 * Reads a chronology typed one line at a time:
 *   18: Ahmose, 1550-1525 BCE
 *   18: 1550-1292 BCE
 * Returns the lines it could not read instead of guessing.
 */
export function parseChronology(text: string): { entries: ChronologyEntry[]; problems: string[] } {
  const entries: ChronologyEntry[] = [], problems: string[] = [];
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const m = line.match(/^(?:(\d{1,2})\s*:\s*)?(?:(.+?)\s*,\s*)?(?:c\.\s*)?(\d{1,4})\s*[-–—]\s*(\d{1,4})\s*(bce|bc|ce|ad)?\.?$/i);
    const era = m?.[5]?.toLowerCase() ?? 'bce';
    const start = m && parseYear(`${m[3]} ${era}`), end = m && parseYear(`${m[4]} ${era}`);
    if (!m || !start || !end || start > end || (!m[1] && !m[2])) { problems.push(line); continue; }
    entries.push({ ...(m[1] ? { dynasty: String(Number(m[1])) } : {}), ...(m[2] ? { ruler: m[2] } : { period: `Dynasty ${Number(m[1])}` }), start, end });
  }
  return { entries: entries.sort((a, b) => a.start - b.start || Number(!!a.ruler) - Number(!!b.ruler)), problems };
}
export const writeChronology = (s: ChronologyScheme): string => s.entries.map((e) => `${e.dynasty ? `${e.dynasty}: ` : ''}${e.ruler ? `${e.ruler}, ` : ''}${Math.abs(e.start)}-${formatYear(e.end)}`).join('\n');
