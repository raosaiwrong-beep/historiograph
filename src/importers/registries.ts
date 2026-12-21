import type { PersonName, PublicationType } from '../domain/types';
import { parsePerson } from '../domain/citation';
import { cleanDoi, type Draft } from './bibtex';

/**
 * Bibliographic registries.
 *
 * Every registry implements the same small interface, so another one (Zotero's web
 * API, a library catalogue, an institutional proxy) can be added without touching
 * the interface code.
 */
export interface Registry {
  id: 'crossref' | 'openalex';
  label: string;
  lookupDoi(doi: string, signal?: AbortSignal): Promise<Draft>;
}

export class RegistryError extends Error {
  kind: 'not-found' | 'unreachable' | 'invalid';
  constructor(kind: 'not-found' | 'unreachable' | 'invalid', message: string) { super(message); this.kind = kind; }
}

/** Asks once more after a dropped connection or a busy server; public services have both. */
async function request(url: string, signal?: AbortSignal): Promise<Response> {
  const ask = () => fetch(url, { signal, headers: { Accept: 'application/json' } });
  const first = await ask().catch(() => null);
  if (first && first.status !== 429 && first.status < 500) return first;
  await new Promise((done) => setTimeout(done, 1000));
  return ask();
}

async function getJson(url: string, label: string, signal?: AbortSignal): Promise<unknown> {
  let res: Response;
  try { res = await request(url, signal); }
  catch { throw new RegistryError('unreachable', `${label} could not be reached from this browser.`); }
  if (res.status === 404) throw new RegistryError('not-found', `${label} has no record for this DOI.`);
  if (!res.ok) throw new RegistryError('unreachable', `${label} answered with an error (${res.status}).`);
  try { return await res.json(); } catch { throw new RegistryError('unreachable', `${label} returned an unreadable answer.`); }
}

const plain = (s?: string): string | undefined => s?.replace(/<[^>]+>(?=[.,;:?!)])/g, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim() || undefined;

interface CrossrefWork {
  DOI?: string; type?: string; title?: string[]; subtitle?: string[]; 'container-title'?: string[]; publisher?: string; 'publisher-location'?: string;
  author?: { family?: string; given?: string; name?: string }[]; editor?: { family?: string; given?: string; name?: string }[]; translator?: { family?: string; given?: string; name?: string }[];
  issued?: { 'date-parts'?: (number | null)[][] }; volume?: string; issue?: string; page?: string; ISBN?: string[]; language?: string; abstract?: string;
}
const CR_TYPES: Record<string, PublicationType> = {
  'journal-article': 'article', book: 'book', monograph: 'book', 'edited-book': 'book', 'reference-book': 'book', 'book-chapter': 'chapter', 'book-section': 'chapter', 'proceedings-article': 'chapter', dissertation: 'thesis', report: 'report',
};

export function mapCrossref(w: CrossrefWork): Draft {
  const names = (l?: CrossrefWork['author']): PersonName[] => (l ?? []).map((a) => ({ family: a.family ?? a.name ?? '', given: a.given })).filter((a) => a.family);
  const title = [plain(w.title?.[0])?.replace(/\s*:$/, ''), plain(w.subtitle?.[0])].filter(Boolean).join(': ');
  if (!title) throw new RegistryError('invalid', 'The Crossref record has no title.');
  return {
    type: CR_TYPES[w.type ?? ''] ?? 'other', title, authors: names(w.author), editors: names(w.editor), translators: names(w.translator),
    year: w.issued?.['date-parts']?.[0]?.[0] ?? null, containerTitle: plain(w['container-title']?.[0]), publisher: w.publisher, place: w['publisher-location'],
    volume: w.volume, issue: w.issue, pages: w.page?.replace(/-/g, '–'), isbn: w.ISBN?.[0], doi: w.DOI, language: w.language, abstract: plain(w.abstract), tags: [], recordSource: 'crossref',
  };
}

interface OpenAlexWork {
  doi?: string; type?: string; title?: string; display_name?: string; publication_year?: number; language?: string;
  authorships?: { author?: { display_name?: string } }[]; biblio?: { volume?: string | null; issue?: string | null; first_page?: string | null; last_page?: string | null };
  primary_location?: { source?: { display_name?: string; host_organization_name?: string } | null } | null;
}
const OA_TYPES: Record<string, PublicationType> = { article: 'article', review: 'article', book: 'book', 'book-chapter': 'chapter', dissertation: 'thesis', report: 'report' };

export function mapOpenAlex(w: OpenAlexWork): Draft {
  const title = plain(w.title ?? w.display_name);
  if (!title) throw new RegistryError('invalid', 'The OpenAlex record has no title.');
  const b = w.biblio ?? {};
  return {
    type: OA_TYPES[w.type ?? ''] ?? 'other', title, authors: (w.authorships ?? []).map((a) => a.author?.display_name).filter((n): n is string => !!n).map(parsePerson),
    year: w.publication_year ?? null, containerTitle: w.primary_location?.source?.display_name, publisher: w.primary_location?.source?.host_organization_name,
    volume: b.volume ?? undefined, issue: b.issue ?? undefined, pages: b.first_page ? (b.last_page && b.last_page !== b.first_page ? `${b.first_page}–${b.last_page}` : b.first_page) : undefined,
    doi: w.doi ? cleanDoi(w.doi) : undefined, language: w.language, tags: [], recordSource: 'openalex',
  };
}

export const REGISTRIES: Registry[] = [
  {
    id: 'crossref', label: 'Crossref',
    lookupDoi: async (doi, signal) => mapCrossref(((await getJson(`https://api.crossref.org/works/${encodeURIComponent(doi)}`, 'Crossref', signal)) as { message: CrossrefWork }).message ?? {}),
  },
  {
    id: 'openalex', label: 'OpenAlex',
    lookupDoi: async (doi, signal) => mapOpenAlex((await getJson(`https://api.openalex.org/works/doi:${encodeURIComponent(doi)}`, 'OpenAlex', signal)) as OpenAlexWork),
  },
];

/** Tries each registry in turn and reports honestly why each one failed. */
export async function lookupDoi(input: string, registries = REGISTRIES): Promise<{ record: Draft; from: string } | { failures: string[]; doi: string }> {
  const doi = cleanDoi(input);
  if (!doi) throw new RegistryError('invalid', 'That does not look like a DOI. A DOI begins with “10.” and contains a slash.');
  const failures: string[] = [];
  for (const r of registries) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12_000);
    try { return { record: { ...(await r.lookupDoi(doi, ctrl.signal)), doi }, from: r.label }; }
    catch (e) { failures.push((e as Error).message); }
    finally { clearTimeout(timer); }
  }
  return { failures, doi };
}
