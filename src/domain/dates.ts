import type { Publication } from './types';

export function formatYear(year: number | null | undefined): string {
  if (year === null || year === undefined || Number.isNaN(year)) return 'n.d.';
  return year < 0 ? `${-year} BCE` : year < 500 ? `${year} CE` : String(year);
}

export function formatPeriod(start?: number | null, end?: number | null, label?: string): string {
  if (label) return label;
  const has = (n?: number | null): n is number => n !== null && n !== undefined;
  if (!has(start) && !has(end)) return '';
  if (!has(start)) return `to ${formatYear(end)}`;
  if (!has(end) || start === end) return formatYear(start);
  if (start < 0 && end < 0) return `${-start}–${-end} BCE`;
  return `${formatYear(start)} – ${formatYear(end)}`;
}

export const publicationYearLabel = (p: Pick<Publication, 'year' | 'yearLabel'>): string => p.yearLabel || formatYear(p.year);

/**
 * Reads a year as a scholar would type it: "1882", "430 BCE", "c. 430 B.C.",
 * "-430", "5th century BCE" (midpoint). Returns null if nothing usable is found.
 */
export function parseYear(input: string): number | null {
  const s = input.trim().toLowerCase().replace(/\./g, '');
  if (!s) return null;
  const bce = /\b(bce|bc)\b/.test(s);
  const century = s.match(/(\d{1,2})(?:st|nd|rd|th)?\s*(?:c\b|cent)/);
  if (century) {
    const n = Number(century[1]);
    return bce ? -(n * 100 - 50) : n * 100 - 50;
  }
  const m = s.match(/(-|−)?\s*(\d{1,4})/);
  if (!m) return null;
  const n = Number(m[2]);
  if (n === 0) return null;
  return bce || (m[1] && /^(c\s*)?[-−]/.test(s)) ? -n : n;
}
