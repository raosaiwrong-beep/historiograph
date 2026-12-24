import type { Claim, ProjectData, Publication, Relation, SourceText } from '../../src/domain/types';

const T = '2026-01-01T00:00:00.000Z';
export const pub = (id: string, year: number | null, over: Partial<Publication> = {}): Publication => ({
  id, projectId: 'p', type: 'book', title: `Title ${id}`, authors: [{ family: id.toUpperCase() }], year, tags: [], recordSource: 'manual', createdAt: T, updatedAt: T, ...over,
} as Publication);
export const claim = (id: string, publicationId: string, normalized: string, over: Partial<Claim> = {}): Claim => ({
  id, projectId: 'p', publicationId, quotation: '', normalized, normalizedOrigin: 'researcher', type: 'interpretive', conceptIds: [], evidence: [],
  confidence: 'moderate', status: 'unverified', history: [], origin: 'researcher', createdAt: T, updatedAt: T, ...over,
});
export const relation = (id: string, from: string, to: string, type: Relation['type'], over: Partial<Relation> = {}): Relation => ({
  id, projectId: 'p', from, to, type, basis: 'inferred', rationale: 'because', origin: 'researcher', createdAt: T, ...over,
});
export const project = (over: Partial<ProjectData> = {}): ProjectData => ({
  project: { id: 'p', title: 'Test project', question: 'Why?', questions: [], createdAt: T, updatedAt: T },
  publications: [], sources: [], annotations: [], claims: [], relations: [], concepts: [], controversies: [], gaps: [], notes: [], cases: [], findings: [], connections: [], tables: [], foundations: [], ...over,
} as ProjectData);
export const text = (id: string, ...pages: string[]): SourceText => ({ id, projectId: 'p', pages: pages.map((t, i) => ({ label: String(i + 1), text: t })) });
