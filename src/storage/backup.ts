import type { ID, ProjectData, SourceText } from '../domain/types';
import { ADDED_STORES, FOUNDATION_STORES, RECORD_STORES, RESEARCH_STORES } from './adapter';
import { newId } from '../domain/util';

export const FORMAT = 'historiograph-project';
/** Newest format this version reads. */
export const FORMAT_VERSION = 4;

/**
 * Version 2 adds original sources, names, chronologies and the fields that point
 * at them. Version 3 adds research cases, corpus findings, graded connections and
 * comparisons. Version 4 adds foundations, reconstructed arguments, rival dates, analysed
 * words and searches inside the texts. A project is written in the lowest version that can hold it, so
 * that earlier releases can still open whatever they understand.
 */
export function formatNeeded(data: ProjectData): 1 | 2 | 3 | 4 {
  const detailed = data.foundations?.length > 0
    || data.cases?.some((c) => c.hypotheses.some((h) => h.argument) || c.evidence.some((e) => e.restsOn?.length))
    || data.findings?.some((f) => f.procedure || f.weight || f.queries.some((q) => q.scope))
    || data.ancientSources?.some((s) => s.proposals?.length || s.passages.some((p) => p.words?.length || p.language?.length || p.versions.some((v) => v.style)));
  if (detailed) return 4;
  if (RESEARCH_STORES.some((s) => data[s]?.length > 0)) return 3;
  const extended = ADDED_STORES.some((s) => data[s].length > 0) || !!data.project.chronologies?.length || !!data.project.modules?.length;
  return extended ? 2 : 1;
}

export interface Backup {
  format: typeof FORMAT;
  version: number;
  exportedAt: string;
  /** Original PDF files are not embedded; their extracted text is. */
  notice: string;
  data: ProjectData;
  sourceTexts: SourceText[];
}

export const makeBackup = (data: ProjectData, sourceTexts: SourceText[], at = new Date().toISOString()): Backup => ({
  format: FORMAT, version: formatNeeded(data), exportedAt: at,
  notice: 'Extracted source text is included. Original PDF files are not; re-attach them after restoring if page images are needed.',
  data: withoutEmptyAdditions({ ...data, sources: data.sources.map((s) => ({ ...s, hasFile: false })) }),
  sourceTexts,
});

/** Files of an earlier version must look exactly as the release that introduced it wrote them. */
function withoutEmptyAdditions(data: ProjectData): ProjectData {
  const version = formatNeeded(data), copy: Partial<ProjectData> = { ...data };
  if (version < 4) for (const s of FOUNDATION_STORES) delete copy[s];
  if (version < 3) for (const s of RESEARCH_STORES) delete copy[s];
  if (version < 2) for (const s of ADDED_STORES) delete copy[s];
  return copy as ProjectData;
}

export function parseBackup(json: string): Backup {
  let raw: unknown;
  try { raw = JSON.parse(json); } catch { throw new Error('This file is not valid JSON.'); }
  const b = raw as Partial<Backup>;
  if (!b || typeof b !== 'object' || b.format !== FORMAT) throw new Error('This file is not a Historiograph project export.');
  if (typeof b.version !== 'number' || b.version > FORMAT_VERSION) throw new Error(`This file was written by a newer version of Historiograph (format ${b.version}).`);
  const project = b.data?.project;
  if (!project?.id || typeof project.title !== 'string') throw new Error('The project record is missing from this file.');
  const data = { ...b.data, project: { ...project, questions: project.questions ?? [] } } as ProjectData;
  for (const key of RECORD_STORES) {
    const list = data[key] ?? [];
    if (!Array.isArray(list) || list.some((r) => !r || typeof r.id !== 'string')) throw new Error(`The “${key}” section of this file is damaged.`);
    (data[key] as unknown) = list.map((r) => ({ ...r, projectId: project.id }));
  }
  const sourceTexts = Array.isArray(b.sourceTexts) ? b.sourceTexts : [];
  return { ...(b as Backup), data, sourceTexts: sourceTexts.map((t) => ({ ...t, projectId: project.id })) };
}

/**
 * Gives every record a fresh id so that a restored copy can sit beside the
 * original. Ids are unique random tokens, so a whole-document replacement is safe
 * and also reaches ids embedded in note bodies.
 */
export function cloneWithNewIds(backup: Backup): Backup {
  const map = new Map<ID, ID>();
  const add = (id: ID, prefix: string) => map.set(id, newId(prefix));
  const { data } = backup;
  add(data.project.id, 'p');
  for (const s of RECORD_STORES) for (const r of data[s]) add(r.id, s[0]!);
  const swap = (value: unknown): unknown => {
    if (typeof value === 'string') return map.get(value) ?? value.replace(/\[\[claim:([a-z0-9]+)\]\]/gi, (m, id: string) => (map.has(id) ? `[[claim:${map.get(id)}]]` : m));
    if (Array.isArray(value)) return value.map(swap);
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, swap(v)]));
    return value;
  };
  const next = swap({ data, sourceTexts: backup.sourceTexts }) as Pick<Backup, 'data' | 'sourceTexts'>;
  next.data.project.title = `${data.project.title} (copy)`;
  next.data.project.isDemo = false;
  return { ...backup, ...next };
}
