import type { ID, ProjectData, SourceText } from '../domain/types';
import { RECORD_STORES } from './adapter';
import { newId } from '../domain/util';

export const FORMAT = 'historiograph-project';
export const FORMAT_VERSION = 1;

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
  format: FORMAT, version: FORMAT_VERSION, exportedAt: at,
  notice: 'Extracted source text is included. Original PDF files are not; re-attach them after restoring if page images are needed.',
  data: { ...data, sources: data.sources.map((s) => ({ ...s, hasFile: false })) },
  sourceTexts,
});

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
