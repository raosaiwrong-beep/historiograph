import type { ID } from './types';

const ALPHABET = 'abcdefghijkmnpqrstuvwxyz23456789';

/** Short random identifiers restricted to characters that are safe in URL fragments. */
export function newId(prefix = ''): ID {
  const bytes = new Uint8Array(12);
  globalThis.crypto.getRandomValues(bytes);
  let out = prefix;
  for (const b of bytes) out += ALPHABET[b % ALPHABET.length];
  return out;
}

export const now = (): string => new Date().toISOString();

export function groupBy<T, K>(items: Iterable<T>, key: (item: T) => K): Map<K, T[]> {
  const map = new Map<K, T[]>();
  for (const item of items) {
    const k = key(item);
    const bucket = map.get(k);
    if (bucket) bucket.push(item);
    else map.set(k, [item]);
  }
  return map;
}

export const byId = <T extends { id: ID }>(items: T[]): Map<ID, T> => new Map(items.map((i) => [i.id, i]));

export const plural = (n: number, one: string, many = `${one}s`): string => `${n.toLocaleString('en')} ${n === 1 ? one : many}`;

export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const space = cut.lastIndexOf(' ');
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:.-]+$/, '')}…`;
}

/** Case- and diacritic-insensitive folding for search. */
export const fold = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Letters of Egyptological transliteration that have no plain equivalent in Unicode's own tables. */
const plainLetters = (s: string): string => s.replace(/[ꜣꜢꜥꜤ]/g, 'a').replace(/[ꞽꞼ]/g, 'i');

/** "maat" also finds "mꜣꜥt"; a query typed with the special letters still finds itself. */
export function matchesQuery(query: string, ...fields: (string | undefined)[]): boolean {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = fold(fields.filter(Boolean).join(' \n ')), loose = plainLetters(hay);
  return words.every((w) => hay.includes(w) || loose.includes(plainLetters(w)));
}

export const slugify = (s: string): string =>
  fold(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'historiograph';
