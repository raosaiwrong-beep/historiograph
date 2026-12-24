export interface Piece { text: string; only: boolean }

/** Marks the words that two versions of a text do not share, in order (longest common subsequence). */
export function compareWordings(a: string, b: string): { a: Piece[]; b: Piece[]; shared: number } {
  const split = (s: string) => s.trim().split(/\s+/).filter(Boolean).slice(0, 1500);
  const bare = (w: string) => w.normalize('NFC').toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
  const x = split(a), y = split(b), kx = x.map(bare), ky = y.map(bare), w = y.length + 1;
  const t = new Uint16Array((x.length + 1) * w);
  for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--) t[i * w + j] = kx[i] === ky[j] ? t[(i + 1) * w + j + 1]! + 1 : Math.max(t[(i + 1) * w + j]!, t[i * w + j + 1]!);
  const out = { a: [] as Piece[], b: [] as Piece[] };
  const add = (side: 'a' | 'b', text: string, only: boolean) => { const last = out[side].at(-1); if (last && last.only === only) last.text += ` ${text}`; else out[side].push({ text, only }); };
  let i = 0, j = 0;
  while (i < x.length || j < y.length) {
    if (i < x.length && j < y.length && kx[i] === ky[j]) { add('a', x[i++]!, false); add('b', y[j++]!, false); }
    else if (j >= y.length || (i < x.length && t[(i + 1) * w + j]! >= t[i * w + j + 1]!)) add('a', x[i++]!, true);
    else add('b', y[j++]!, true);
  }
  return { ...out, shared: x.length + y.length ? (2 * t[0]!) / (x.length + y.length) : 1 };
}
