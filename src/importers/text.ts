import type { PageLabelKind, SourcePage } from '../domain/types';

export interface ParsedText { pages: SourcePage[]; labelKind: PageLabelKind; title?: string }

/**
 * Divides plain text or Markdown into citable parts.
 *
 * Printed page numbers are recognized only when the file marks them, as
 * "[p. 147]" or "{147}" on a line of its own. Otherwise the text is divided by form feeds,
 * headings or length, and the labels say so.
 */
export function parseText(raw: string, markdown = false): ParsedText {
  const text = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const title = markdown ? /^#\s+(.+)$/m.exec(text)?.[1]?.trim() : undefined;

  const marker = /^[ \t]*(?:\[(?:p|pg|page)\.?\s*([0-9ivxlcdm]+)\]|\{([0-9]+)\})[ \t]*$/gim;
  const marks = [...text.matchAll(marker)];
  if (marks.length >= 2) {
    const pages: SourcePage[] = [];
    const before = text.slice(0, marks[0]!.index).trim();
    if (before) pages.push({ label: 'front matter', text: before });
    marks.forEach((m, i) => {
      const body = text.slice(m.index + m[0].length, marks[i + 1]?.index ?? text.length).trim();
      if (body) pages.push({ label: (m[1] ?? m[2])!, text: body });
    });
    return { pages, labelKind: 'printed', title };
  }
  if (text.includes('\f')) {
    const pages = text.split('\f').map((t, i) => ({ label: `Leaf ${i + 1}`, text: t.trim() })).filter((p) => p.text);
    return { pages, labelKind: 'sequence', title };
  }
  if (markdown) {
    const heads = [...text.matchAll(/^#{1,4}\s+(.+?)\s*#*$/gm)];
    if (heads.length >= 2) {
      const pages: SourcePage[] = [];
      const lead = text.slice(0, heads[0]!.index).trim();
      if (lead) pages.push({ label: 'Opening', text: lead });
      heads.forEach((h, i) => {
        const body = text.slice(h.index + h[0].length, heads[i + 1]?.index ?? text.length).trim();
        if (body) pages.push({ label: `§ ${h[1]}`, text: body });
      });
      if (pages.length) return { pages, labelKind: 'section', title };
    }
  }
  return { pages: chunk(text.trim(), 3500).map((t, i, all) => ({ label: all.length === 1 ? 'Full text' : `Part ${i + 1}`, text: t })), labelKind: 'sequence', title };
}

function chunk(text: string, size: number): string[] {
  const out: string[] = [];
  let cur = '';
  for (const para of text.split(/\n{2,}/)) {
    if (cur && cur.length + para.length > size) { out.push(cur); cur = ''; }
    cur += (cur ? '\n\n' : '') + para;
  }
  if (cur.trim()) out.push(cur);
  return out;
}
