interface HostDownloads { save(file: { filename: string; data: string | Blob }): Promise<unknown> }
interface Host { use(name: 'downloads'): Promise<HostDownloads | null> }

const host = (): Host | undefined => { const c = (globalThis as { claude?: Partial<Host> }).claude; return typeof c?.use === 'function' ? (c as Host) : undefined; };
const HOST_FORMATS = new Set(['md', 'html', 'csv', 'json', 'svg', 'png', 'txt']);

/**
 * Hands a file to the user and returns the message to show. A page opened as a
 * Claude artifact cannot download by itself; the viewer around it saves the file
 * after asking, and only in formats it knows.
 */
export async function saveFile(name: string, content: string | Blob, type: string): Promise<string> {
  const h = host();
  if (!h) { download(name, content, type); return `${name} was sent to your downloads.`; }
  const downloads = await Promise.race([h.use('downloads'), new Promise<null>((done) => setTimeout(() => done(null), 8000))]);
  if (!downloads) throw new Error('This viewer cannot save files. Use Copy, or open the standalone file in a browser.');
  const known = HOST_FORMATS.has(name.split('.').pop()!);
  const filename = known ? name : `${name}.txt`;
  try { await downloads.save({ filename, data: content }); }
  catch (e) {
    const code = (e as { code?: string }).code;
    if (code === 'declined') return 'The file was not saved.';
    if (code === 'rate_limited') throw new Error('Another save is still open. Finish it, then try again.');
    throw new Error('This viewer could not save the file. Use Copy, or open the standalone file in a browser.');
  }
  return known ? `${filename} was saved.` : `Saved as ${filename}, because this viewer does not allow the original ending. Remove “.txt” before using the file.`;
}

function download(name: string, content: string | Blob, type = 'text/plain'): void {
  const blob = typeof content === 'string' ? new Blob([content], { type: `${type};charset=utf-8` }) : content;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Copies computed colours into an SVG clone so that it stands alone outside the page. */
export function standaloneSvg(svg: SVGSVGElement, viewBox: [number, number, number, number], background: string): string {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  const props = ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'opacity', 'font-family', 'font-size', 'font-weight', 'font-style', 'text-anchor', 'letter-spacing'];
  const from = svg.querySelectorAll<SVGElement>('*'), to = clone.querySelectorAll<SVGElement>('*');
  from.forEach((el, i) => {
    const cs = getComputedStyle(el);
    for (const p of props) { const v = cs.getPropertyValue(p); if (v) to[i]!.style.setProperty(p, v); }
    to[i]!.removeAttribute('class'); to[i]!.removeAttribute('tabindex');
  });
  clone.querySelectorAll('[data-ui]').forEach((n) => n.remove());
  clone.querySelector<SVGGElement>('[data-viewport]')?.removeAttribute('transform');
  const [x, y, w, h] = viewBox;
  clone.setAttribute('viewBox', viewBox.join(' ')); clone.setAttribute('width', String(w)); clone.setAttribute('height', String(h));
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); clone.removeAttribute('class'); clone.removeAttribute('style');
  const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  for (const [k, v] of Object.entries({ x, y, width: w, height: h, fill: background })) bg.setAttribute(k, String(v));
  clone.prepend(bg);
  return `<?xml version="1.0" encoding="UTF-8"?>\n${new XMLSerializer().serializeToString(clone)}`;
}

export async function svgToPng(svg: string, width: number, height: number, scale = 2): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(scale, 12000 / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * k); canvas.height = Math.round(height * k);
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('The image could not be created.'))), 'image/png'));
  } finally { URL.revokeObjectURL(url); }
}
