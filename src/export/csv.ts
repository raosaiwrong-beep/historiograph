export type Cell = string | number | null | undefined;

/** RFC 4180 with a byte-order mark so that Excel reads accents and Greek correctly. */
export function toCsv(header: string[], rows: Cell[][]): string {
  const cell = (v: Cell): string => {
    let s = v === null || v === undefined ? '' : String(v);
    // Keep spreadsheet programs from running imported text as a formula.
    if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return `\uFEFF${[header, ...rows].map((r) => r.map(cell).join(',')).join('\r\n')}\r\n`;
}
