import type { PageLabelKind, SourcePage } from '../domain/types';

export interface ParsedPdf {
  pages: SourcePage[];
  labelKind: PageLabelKind;
  title?: string;
  author?: string;
  year?: number;
  /** Pages from which no text could be read, usually scans without OCR. */
  emptyPages: number;
}

async function load() {
  const pdfjs = await import('pdfjs-dist');
  if (!pdfjs.GlobalWorkerOptions.workerPort) {
    const { default: PdfWorker } = await import('pdfjs-dist/build/pdf.worker.min.mjs?worker&inline');
    pdfjs.GlobalWorkerOptions.workerPort = new PdfWorker();
  }
  return pdfjs;
}

interface TextItem { str: string; hasEOL: boolean; transform: number[]; height: number }

export async function parsePdf(data: ArrayBuffer, onProgress?: (done: number, total: number) => void): Promise<ParsedPdf> {
  const pdfjs = await load();
  const task = pdfjs.getDocument({ data: data.slice(0) });
  const doc = await task.promise;
  try {
    const labels = await doc.getPageLabels().catch(() => null);
    // Labels identical to file positions tell us nothing about printed pagination.
    const printed = !!labels && labels.some((l, i) => l && l !== String(i + 1));
    const pages: SourcePage[] = [];
    let emptyPages = 0;
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n);
      const content = await page.getTextContent();
      const text = assemble(content.items.filter((i): i is typeof i & TextItem => 'str' in i));
      if (!text) emptyPages++;
      pages.push({ label: printed ? labels![n - 1] || `PDF ${n}` : `PDF ${n}`, text });
      page.cleanup();
      onProgress?.(n, doc.numPages);
    }
    const meta = await doc.getMetadata().catch(() => null);
    const info = (meta?.info ?? {}) as Record<string, string | undefined>;
    return {
      pages, labelKind: printed ? 'printed' : 'sequence', emptyPages,
      title: info.Title?.trim() || undefined, author: info.Author?.trim() || undefined,
    };
  } finally { await task.destroy(); }
}

/** Rebuilds lines and paragraph breaks from positioned text runs. */
function assemble(items: TextItem[]): string {
  let out = '';
  let prevY: number | null = null;
  let lineHeight = 0;
  for (const it of items) {
    const y = it.transform[5]!;
    if (prevY !== null && it.str.trim()) {
      const drop = prevY - y;
      if (Math.abs(drop) > 1 && !out.endsWith('\n')) out += '\n';
      if (lineHeight && drop > lineHeight * 1.8 && !out.endsWith('\n\n')) out += '\n';
    }
    out += it.str;
    if (it.str.trim()) { prevY = y; lineHeight = it.height || lineHeight; }
    if (it.hasEOL && !out.endsWith('\n')) out += '\n';
  }
  return out.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

/** Draws one page so that the extracted text can be compared with the printed one. */
export async function renderPdfPage(data: ArrayBuffer, pageNumber: number, canvas: HTMLCanvasElement, width: number): Promise<void> {
  const pdfjs = await load();
  const task = pdfjs.getDocument({ data: data.slice(0) });
  const doc = await task.promise;
  try {
    const page = await doc.getPage(Math.min(pageNumber, doc.numPages));
    const base = page.getViewport({ scale: 1 });
    const ratio = Math.min(2, globalThis.devicePixelRatio || 1);
    const viewport = page.getViewport({ scale: (width / base.width) * ratio });
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    canvas.style.width = `${width}px`;
    await page.render({ canvas, viewport }).promise;
  } finally { await task.destroy(); }
}
