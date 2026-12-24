/**
 * Transliteration of Egyptian.
 *
 * Input methods follow the ASCII convention of the Manuel de Codage. Output uses
 * the Unicode letters that Egyptologists' corpora use (U+A723, U+A725, U+A7BD).
 */
export type YodStyle = 'ꞽ' | 'j' | 'i';
export interface TranslitStyle { yod: YodStyle; qof: 'q' | 'ḳ'; sibilants: 's-z' | 's-ś' }
export const DEFAULT_STYLE: TranslitStyle = { yod: 'ꞽ', qof: 'q', sibilants: 's-z' };

/** Letters in dictionary order, with the ASCII key and the usual school pronunciation. */
export const ALPHABET: { key: string; letter: string; name: string; sign: string; say: string }[] = [
  { key: 'A', letter: 'ꜣ', name: 'aleph', sign: '𓄿', say: 'a' },
  { key: 'i', letter: 'ꞽ', name: 'yod', sign: '𓇋', say: 'i' },
  { key: 'y', letter: 'y', name: 'double yod', sign: '𓇌', say: 'y' },
  { key: 'a', letter: 'ꜥ', name: 'ayin', sign: '𓂝', say: 'a' },
  { key: 'w', letter: 'w', name: 'w', sign: '𓅱', say: 'w or u' },
  { key: 'b', letter: 'b', name: 'b', sign: '𓃀', say: 'b' },
  { key: 'p', letter: 'p', name: 'p', sign: '𓊪', say: 'p' },
  { key: 'f', letter: 'f', name: 'f', sign: '𓆑', say: 'f' },
  { key: 'm', letter: 'm', name: 'm', sign: '𓅓', say: 'm' },
  { key: 'n', letter: 'n', name: 'n', sign: '𓈖', say: 'n' },
  { key: 'r', letter: 'r', name: 'r', sign: '𓂋', say: 'r' },
  { key: 'h', letter: 'h', name: 'h', sign: '𓉔', say: 'h' },
  { key: 'H', letter: 'ḥ', name: 'dotted h', sign: '𓎛', say: 'h' },
  { key: 'x', letter: 'ḫ', name: 'third h', sign: '𓐍', say: 'kh' },
  { key: 'X', letter: 'ẖ', name: 'fourth h', sign: '𓄡', say: 'kh' },
  { key: 'z', letter: 'z', name: 'z', sign: '𓊃', say: 's' },
  { key: 's', letter: 's', name: 's', sign: '𓋴', say: 's' },
  { key: 'S', letter: 'š', name: 'sh', sign: '𓈙', say: 'sh' },
  { key: 'q', letter: 'q', name: 'q', sign: '𓈎', say: 'k' },
  { key: 'k', letter: 'k', name: 'k', sign: '𓎡', say: 'k' },
  { key: 'g', letter: 'g', name: 'g', sign: '𓎼', say: 'g' },
  { key: 't', letter: 't', name: 't', sign: '𓏏', say: 't' },
  { key: 'T', letter: 'ṯ', name: 'tj', sign: '𓍿', say: 'tch' },
  { key: 'd', letter: 'd', name: 'd', sign: '𓂧', say: 'd' },
  { key: 'D', letter: 'ḏ', name: 'dj', sign: '𓆓', say: 'dj' },
];
const TO = new Map(ALPHABET.map((a) => [a.key, a.letter]));
const FROM = new Map([...ALPHABET.map((a) => [a.letter, a.key] as const), ['j', 'i'], ['ỉ', 'i'], ['ḳ', 'q'], ['ś', 's'], ['Ꜣ', 'A'], ['Ꜥ', 'a'], ['Ꞽ', 'i']]);

/** "mAat" -> "mꜣꜥt". Everything that is not a transliteration key passes through. */
export function fromAscii(text: string, style: TranslitStyle = DEFAULT_STYLE): string {
  let out = '';
  for (const ch of text) out += TO.get(ch) ?? ch;
  return restyle(out, style);
}

/** "mꜣꜥt" -> "mAat", for programs that only accept ASCII. */
export const toAscii = (text: string): string => [...text.normalize('NFC').replace(/h\u0331/g, 'ẖ')].map((c) => FROM.get(c) ?? c).join('');

/** Rewrites one house style as another without changing what is asserted about the sounds, except where a style merges z and s. */
export function restyle(text: string, style: TranslitStyle): string {
  let s = text.normalize('NFC').replace(/[ỉꞽ]|i\u0357|i\u0486/g, 'ꞽ').replace(/ḳ/g, 'q');
  if (style.yod !== 'ꞽ') s = s.replace(/ꞽ/g, style.yod).replace(/Ꞽ/g, style.yod.toUpperCase());
  if (style.qof === 'ḳ') s = s.replace(/q/g, 'ḳ');
  if (style.sibilants === 's-ś') s = s.replace(/s/g, 'ś').replace(/z/g, 's');
  return s;
}

/** Folds the special letters so that "maat" finds "mꜣꜥt" and "ptah" finds "ptḥ". */
export const foldTransliteration = (s: string): string => s.replace(/[ꜣꜢꜥꜤʿʾ]/g, 'a').replace(/[ꞽꞼỉỈ]/g, 'i');
