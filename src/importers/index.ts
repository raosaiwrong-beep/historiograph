import type { Publication, SourceMeta, SourceText, StoredFile } from '../domain/types';
import { makeCiteKey, parsePeople } from '../domain/citation';
import { fold, newId, now } from '../domain/util';
import { importBibtex, type Draft } from './bibtex';
import { importRis } from './ris';
import { parseText, type ParsedText } from './text';

export interface SourceBundle { meta: SourceMeta; text: SourceText; file?: StoredFile }
export interface FileImport {
  records: Publication[];
  sources: SourceBundle[];
  duplicates: string[];
  warnings: string[];
}

export function toPublication(draft: Draft, projectId: string): Publication {
  const t = now();
  const p: Publication = { tags: [], year: null, ...stripUndefined(draft), id: newId('b'), projectId, createdAt: t, updatedAt: t };
  p.citeKey ||= makeCiteKey(p);
  return p;
}
const stripUndefined = <T extends object>(o: T): T => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== '')) as T;

/** Same DOI, or same title and year. */
export function findDuplicate(p: Draft | Publication, existing: Publication[]): Publication | undefined {
  const key = (s: string) => fold(s).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  return existing.find((e) => (p.doi && e.doi && p.doi.toLowerCase() === e.doi.toLowerCase()) || (key(e.title) === key(p.title) && (e.year ?? null) === (p.year ?? null)));
}

export function makeSource(publicationId: string, projectId: string, name: string, kind: SourceMeta['kind'], parsed: Pick<ParsedText, 'pages' | 'labelKind'>, file?: ArrayBuffer): SourceBundle {
  const id = newId('s');
  return {
    meta: { id, projectId, publicationId, name, kind, pageCount: parsed.pages.length, charCount: parsed.pages.reduce((n, p) => n + p.text.length, 0), labelKind: parsed.labelKind, hasFile: !!file, addedAt: now() },
    text: { id, projectId, pages: parsed.pages },
    file: file && { id, projectId, type: 'application/pdf', data: file },
  };
}

const MAX_BYTES = 80 * 1024 * 1024;

/** Reads any supported file. If publicationId is given, text is attached to it. */
export async function importFile(file: File, projectId: string, existing: Publication[], publicationId?: string, onProgress?: (msg: string) => void): Promise<FileImport> {
  const out: FileImport = { records: [], sources: [], duplicates: [], warnings: [] };
  if (file.size > MAX_BYTES) throw new Error(`“${file.name}” is larger than 80 MB. Split it, or import only the pages you need.`);
  if (file.size === 0) throw new Error(`“${file.name}” is empty.`);
  const ext = file.name.split('.').pop()!.toLowerCase();

  if (ext === 'bib' || ext === 'bibtex' || ext === 'ris') {
    const text = await file.text();
    const result = ext === 'ris' ? importRis(text) : importBibtex(text);
    out.warnings.push(...result.warnings);
    for (const r of result.records) {
      if (findDuplicate(r, [...existing, ...out.records])) out.duplicates.push(r.title);
      else out.records.push(toPublication(r, projectId));
    }
    return out;
  }

  let parsed: Pick<ParsedText, 'pages' | 'labelKind'> & { title?: string; author?: string };
  let data: ArrayBuffer | undefined;
  let kind: SourceMeta['kind'];
  if (ext === 'pdf') {
    data = await file.arrayBuffer();
    const { parsePdf } = await import('./pdf');
    let pdf;
    try { pdf = await parsePdf(data, (n, total) => onProgress?.(`Reading ${file.name}: page ${n} of ${total}`)); }
    catch (e) { throw new Error(/password/i.test(String(e)) ? `“${file.name}” is protected by a password.` : `“${file.name}” could not be read as a PDF.`); }
    if (pdf.emptyPages === pdf.pages.length) out.warnings.push(`“${file.name}” contains no readable text; it is probably a scan. The record was created, but quotations cannot be checked until you attach a version with recognized text.`);
    else if (pdf.emptyPages) out.warnings.push(`${pdf.emptyPages} of ${pdf.pages.length} pages in “${file.name}” contain no readable text.`);
    parsed = pdf; kind = 'pdf';
  } else if (['txt', 'text', 'md', 'markdown'].includes(ext)) {
    const md = ext === 'md' || ext === 'markdown';
    parsed = parseText(await file.text(), md); kind = md ? 'markdown' : 'text';
  } else throw new Error(`“${file.name}” is not a supported type. Use PDF, TXT, Markdown, BibTeX or RIS.`);

  let target = publicationId;
  if (!target) {
    const title = parsed.title || file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
    const pub = toPublication({ type: 'other', title, authors: parsed.author ? parsePeople(parsed.author) : [], year: null, tags: [], recordSource: 'file', incomplete: true }, projectId);
    out.records.push(pub);
    out.warnings.push(`Bibliographic details for “${title}” were not in the file. Complete the record before citing it.`);
    target = pub.id;
  }
  out.sources.push(makeSource(target, projectId, file.name, kind, parsed, data));
  return out;
}
export { lookupDoi } from './registries';
