import { formatYear } from '../domain/dates';

export interface TimeSegment { from: number; to: number; x0: number; x1: number }
export interface TimeScale {
  segments: TimeSegment[];
  /** Position from 0 to 1. */
  x(year: number): number;
  ticks(width: number): { year: number; x: number; label: string }[];
  breaks: { x: number; years: number }[];
}

/**
 * A linear time axis in which long empty intervals are cut and marked. Two and a
 * half millennia at constant scale would crush the nineteenth century into a few
 * pixels; the breaks are drawn so that the reader can see where time is missing.
 */
export function makeTimeScale(points: number[], opts: { compress?: boolean; gapYears?: number } = {}): TimeScale {
  const { compress = true, gapYears = 250 } = opts;
  const years = [...new Set(points.filter(Number.isFinite))].sort((a, b) => a - b);
  if (!years.length) years.push(1900);
  const clusters: { from: number; to: number }[] = [];
  for (const y of years) {
    const last = clusters[clusters.length - 1];
    if (last && (!compress || y - last.to <= gapYears)) last.to = y;
    else clusters.push({ from: y, to: y });
  }
  for (const c of clusters) {
    const pad = Math.max(8, (c.to - c.from) * 0.05);
    c.from = Math.floor(c.from - pad); c.to = Math.ceil(c.to + pad);
  }
  const BREAK = 0.03;
  const room = 1 - BREAK * (clusters.length - 1);
  // Square-root weighting keeps short but dense clusters readable.
  const weight = clusters.map((c) => Math.sqrt(c.to - c.from));
  const total = weight.reduce((a, b) => a + b, 0);
  let x = 0;
  const segments = clusters.map((c, i) => {
    const w = (weight[i]! / total) * room;
    const seg = { ...c, x0: x, x1: x + w };
    x += w + BREAK;
    return seg;
  });
  segments[segments.length - 1]!.x1 = 1;
  const at = (year: number): number => {
    if (year <= segments[0]!.from) return 0;
    for (let i = 0; i < segments.length; i++) {
      const s = segments[i]!;
      if (year <= s.to) {
        if (year >= s.from) return s.x0 + ((year - s.from) / (s.to - s.from)) * (s.x1 - s.x0);
        const p = segments[i - 1]!;
        return p.x1 + ((year - p.to) / (s.from - p.to)) * (s.x0 - p.x1);
      }
    }
    return 1;
  };
  return {
    segments, x: at,
    breaks: segments.slice(1).map((s, i) => ({ x: (segments[i]!.x1 + s.x0) / 2, years: s.from - segments[i]!.to })),
    ticks(width) {
      const out: { year: number; x: number; label: string }[] = [];
      for (const s of segments) {
        const px = (s.x1 - s.x0) * width;
        const want = Math.max(1, Math.floor(px / 78));
        const step = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000].find((n) => (s.to - s.from) / n <= want) ?? 1000;
        for (let y = Math.ceil(s.from / step) * step; y <= s.to; y += step) {
          if (y === 0) continue;
          const pos = at(y);
          if (out.length && (pos - out[out.length - 1]!.x) * width < 60) continue;
          out.push({ year: y, x: pos, label: formatYear(y) });
        }
      }
      return out;
    },
  };
}
