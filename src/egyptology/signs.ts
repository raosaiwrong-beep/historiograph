import { foldTransliteration, toAscii } from './transliteration';
import { fold } from '../domain/util';

export interface Sign { char: string; code: string; description: string; use: string; value: string }

export const CATEGORIES: [string, string][] = [
  ['A', 'Man and his occupations'], ['B', 'Woman and her occupations'], ['C', 'Anthropomorphic deities'], ['D', 'Parts of the human body'],
  ['E', 'Mammals'], ['F', 'Parts of mammals'], ['G', 'Birds'], ['H', 'Parts of birds'], ['I', 'Amphibious animals, reptiles'], ['K', 'Fishes and parts of fishes'],
  ['L', 'Invertebrates and lesser animals'], ['M', 'Trees and plants'], ['N', 'Sky, earth, water'], ['NL', 'Nomes of Lower Egypt'], ['NU', 'Nomes of Upper Egypt'],
  ['O', 'Buildings and parts of buildings'], ['P', 'Ships and parts of ships'], ['Q', 'Domestic and funerary furniture'], ['R', 'Temple furniture and sacred emblems'],
  ['S', 'Crowns, dress, staves'], ['T', 'Warfare, hunting, butchery'], ['U', 'Agriculture, crafts, professions'], ['V', 'Rope, fibre, baskets, bags'],
  ['W', 'Vessels of stone and earthenware'], ['X', 'Loaves and cakes'], ['Y', 'Writings, games, music'], ['Z', 'Strokes and signs derived from hieratic'], ['Aa', 'Unclassified'],
];
export const categoryOf = (code: string): string => code.match(/^[A-Z][a-zA-Z]?(?=\d)/)?.[0] ?? '';

/** Unikemet writes several readings with a slash or comma; keep them as they stand. */
export const decode = (rows: (string | number)[][]): Sign[] =>
  rows.map(([n, code, description, use, value]) => ({ char: String.fromCodePoint(0x13000 + Number(n)), code: String(code), description: String(description), use: String(use), value: String(value) }));

let cache: Promise<Sign[]> | null = null;
/** The list is only fetched when someone opens a tool that needs it. */
export const loadSigns = (): Promise<Sign[]> => (cache ??= import('./data/signs.json').then((m) => decode(m.default as (string | number)[][])));

/** Matches a Gardiner number, a sound value (Unicode or ASCII) or words of the description. */
export function searchSigns(signs: Sign[], query: string, category = ''): Sign[] {
  const q = query.trim();
  const pool = category ? signs.filter((s) => categoryOf(s.code) === category) : signs;
  if (!q) return pool;
  const chars = [...q].filter((c) => isHieroglyph(c));
  if (chars.length) return pool.filter((s) => chars.includes(s.char));
  if (/^(aa|n[lu]|[a-z])\d+[a-z]*$/i.test(q)) { const hit = pool.filter((s) => s.code.toLowerCase().startsWith(q.toLowerCase())); if (hit.length) return hit.sort((a, b) => Number(b.code.toLowerCase() === q.toLowerCase()) - Number(a.code.toLowerCase() === q.toLowerCase())); }
  const values = (s: Sign) => s.value.split(/[\s/|,;()]+/).filter(Boolean);
  const ascii = toAscii(q);
  const exact = pool.filter((s) => values(s).some((v) => toAscii(v) === ascii));
  const loose = fold(foldTransliteration(q));
  const words = loose.split(/\s+/);
  const near = pool.filter((s) => !exact.includes(s) && (values(s).some((v) => fold(foldTransliteration(v)) === loose) || words.every((w) => fold(`${s.description} ${s.use}`).includes(w))));
  return [...exact, ...near];
}

export const isHieroglyph = (c: string): boolean => { const n = c.codePointAt(0) ?? 0; return n >= 0x13000 && n <= 0x1342f; };
/** Joiners that arrange signs in groups (U+13430–1345F). The bundled font draws signs in a line, so they are hidden for display and kept in the data. */
export const linear = (s: string): string => s.replace(/[\u{13430}-\u{1345F}]/gu, '');

export interface Token { text: string; sign?: Sign; kind: 'sign' | 'layout' | 'unknown' }

/** The one-consonant shortcuts of the Manuel de Codage. */
const UNILITERAL: Record<string, string> = { A: 'G1', i: 'M17', y: 'M17A', a: 'D36', w: 'G43', W: 'Z7', b: 'D58', p: 'Q3', f: 'I9', m: 'G17', M: 'Aa15', n: 'N35', N: 'S3', r: 'D21', h: 'O4', H: 'V28', x: 'Aa1', X: 'F32', z: 'O34', s: 'S29', S: 'N37', q: 'N29', k: 'V31', K: 'V31A', g: 'W11', t: 'X1', T: 'V13', d: 'D46', D: 'I10' };
/** Sound values that the Manuel de Codage accepts in place of a number. Only signs with one usual writing are listed. */
const VALUES: Record<string, string> = { mn: 'Y5', Htp: 'R4', nfr: 'F35', anx: 'S34', nTr: 'R8', ra: 'N5', mr: 'U6', wsr: 'F12', xpr: 'L1', Dd: 'R11', wAs: 'S40', kA: 'D28', bA: 'G29', Ax: 'G25', pr: 'O1', sA: 'G39', nb: 'V30', nsw: 'M23', bity: 'L2', mAat: 'H6' };
const NUMERALS: Record<string, string> = { 1: 'Z1', 10: 'V20', 100: 'V1', 1000: 'M12', 10000: 'D50', 100000: 'I8', 1000000: 'C11' };

/**
 * Reads Gardiner numbers in Manuel de Codage notation, e.g. "i-mn:n-ra" or "A1*B1:Z2".
 * Signs come out in reading order; nothing is guessed, and unknown codes are named.
 */
export function readCodes(input: string, signs: Sign[]): Token[] {
  const index = new Map(signs.map((s) => [s.code.toLowerCase(), s]));
  const out: Token[] = [];
  for (const part of input.match(/<-?|-?>|[A-Za-z]+\d+[A-Za-z]*|[A-Za-z]+|\d+|[-:*&()!\s]+|\[|\]|./gu) ?? []) {
    if (part.startsWith('<')) { const sign = index.get('v11a'); out.push({ text: part, sign, kind: sign ? 'sign' : 'layout' }); continue; }
    if (part.endsWith('>')) { const sign = index.get('v11b'); out.push({ text: part, sign, kind: sign ? 'sign' : 'layout' }); continue; }
    if (/^[-:*&()!\s]+$/.test(part) || part === '[' || part === ']') { out.push({ text: part, kind: 'layout' }); continue; }
    if (isHieroglyph(part)) { out.push({ text: part, sign: signs.find((s) => s.char === part), kind: 'sign' }); continue; }
    const code = /^[A-Za-z]$/.test(part) ? UNILITERAL[part] : VALUES[part] ?? NUMERALS[part] ?? part;
    const sign = code ? index.get(code.toLowerCase()) : undefined;
    out.push({ text: part, sign, kind: sign ? 'sign' : 'unknown' });
  }
  return out;
}
export const tokensToUnicode = (tokens: Token[]): string => tokens.map((t) => t.sign?.char ?? (t.kind === 'unknown' ? ` ${t.text} ` : t.text === '[' || t.text === ']' ? t.text : '')).join('').trim();

/** Names every sign in a Unicode text by its Gardiner number. */
export function toCodes(text: string, signs: Sign[]): string {
  const index = new Map(signs.map((s) => [s.char, s.code]));
  return [...linear(text)].map((c) => index.get(c) ?? (isHieroglyph(c) ? c : c.trim() ? '' : ' ')).join('-').replace(/-*\s+-*/g, ' ').replace(/-+/g, '-').replace(/^-|-$/g, '');
}
