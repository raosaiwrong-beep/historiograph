import type { AncientSource, Claim, EvidenceKind, ID, ProjectData, Publication, Relation, SourceEvent } from '../domain/types';
import { relationTerm, type RelationFamily } from '../domain/vocab';
import { byId } from '../domain/util';

/**
 * How interpretations of one subject developed. Everything here is read off the
 * researcher's own records; nothing is inferred about scholarship that is not
 * recorded in the project.
 */
export type SubjectKind = 'source' | 'name' | 'concept' | 'controversy';
export interface Subject { kind: SubjectKind; id: ID; title: string; claims: Claim[]; publications: number }

export function subjects(data: ProjectData): Subject[] {
  const make = (kind: SubjectKind, id: ID, title: string, claims: Claim[]): Subject => ({ kind, id, title, claims, publications: new Set(claims.map((c) => c.publicationId)).size });
  return [
    ...data.ancientSources.map((s) => make('source', s.id, s.title, data.claims.filter((c) => c.sourceRefs?.some((r) => r.sourceId === s.id)))),
    ...data.names.map((n) => make('name', n.id, n.name, data.claims.filter((c) => c.nameIds?.includes(n.id)))),
    ...data.concepts.map((k) => make('concept', k.id, k.name, data.claims.filter((c) => c.conceptIds.includes(k.id)))),
    ...data.controversies.map((v) => { const ids = new Set(v.positions.flatMap((p) => p.claimIds)); return make('controversy', v.id, v.title, data.claims.filter((c) => ids.has(c.id))); }),
  ].filter((s) => s.claims.length > 0).sort((a, b) => b.publications - a.publications || b.claims.length - a.claims.length || a.title.localeCompare(b.title));
}

export type DiscoveryRef = { event: SourceEvent; source: AncientSource };
export type Entry =
  | { at: number; kind: 'publication'; pub: Publication; claims: { claim: Claim; responses: { relation: Relation; other: Claim; later: boolean }[] }[] }
  | { at: number; kind: 'event'; ref: DiscoveryRef; prompted: Relation[] };

/** Finds and rereadings recorded on the sources that these claims discuss. */
export function relevantEvents(data: ProjectData, claims: Claim[], extraSource?: ID): DiscoveryRef[] {
  const ids = new Set(claims.flatMap((c) => (c.sourceRefs ?? []).map((r) => r.sourceId)));
  if (extraSource) ids.add(extraSource);
  const claimIds = new Set(claims.map((c) => c.id));
  for (const r of data.relations) if (r.promptedBy && claimIds.has(r.from) && claimIds.has(r.to)) ids.add(r.promptedBy.sourceId);
  return data.ancientSources.filter((s) => ids.has(s.id)).flatMap((source) => source.events.map((event) => ({ event, source })));
}

const yearOf = (p?: Publication): number => p?.year ?? 9999;

/** Publications in the order in which they argued, with discoveries placed between them. */
export function subjectTimeline(data: ProjectData, subject: Subject): Entry[] {
  const pubs = byId(data.publications), here = new Map(subject.claims.map((c) => [c.id, c]));
  const entries: Entry[] = [];
  for (const id of new Set(subject.claims.map((c) => c.publicationId))) {
    const pub = pubs.get(id);
    if (!pub) continue;
    entries.push({
      at: yearOf(pub), kind: 'publication', pub,
      claims: subject.claims.filter((c) => c.publicationId === id).map((claim) => ({
        claim,
        responses: data.relations.flatMap((relation) => {
          const otherId = relation.from === claim.id ? relation.to : relation.to === claim.id ? relation.from : undefined;
          const other = otherId ? here.get(otherId) : undefined;
          return other ? [{ relation, other, later: yearOf(pubs.get(other.publicationId)) > yearOf(pub) }] : [];
        }).filter((r) => !r.later),
      })),
    });
  }
  for (const ref of relevantEvents(data, subject.claims, subject.kind === 'source' ? subject.id : undefined))
    entries.push({ at: ref.event.year, kind: 'event', ref, prompted: data.relations.filter((r) => r.promptedBy?.eventId === ref.event.id && here.has(r.from) && here.has(r.to)) });
  // A discovery made in the same year as a publication is shown before it.
  return entries.sort((a, b) => a.at - b.at || Number(a.kind === 'publication') - Number(b.kind === 'publication'));
}

export interface Step { claim: Claim; relation: Relation; via: ID; depth: number; family: RelationFamily }
export interface Turn { ref: DiscoveryRef; before: Tally; after: Tally; prompted: Relation[] }
export type Tally = Record<'support' | 'revision' | 'opposition', number>;
export interface Trace { claim: Claim; earlier: Step[]; later: Step[]; resemblances: { relation: Relation; claim: Claim }[]; tally: Tally; turns: Turn[] }

const tally = (steps: Step[]): Tally => ({
  support: steps.filter((s) => s.family === 'support' || s.family === 'influence').length,
  revision: steps.filter((s) => s.family === 'revision').length,
  opposition: steps.filter((s) => s.family === 'opposition').length,
});

/**
 * Follows recorded relations from one claim: back to what it drew on, and forward
 * to those who took it up, altered it or rejected it. Mere resemblance is listed
 * separately, because it says nothing about descent.
 */
export function traceClaim(data: ProjectData, id: ID): Trace | null {
  const claims = byId(data.claims), pubs = byId(data.publications);
  const claim = claims.get(id);
  if (!claim) return null;
  const year = (c: Claim) => yearOf(pubs.get(c.publicationId));
  const walk = (forward: boolean): Step[] => {
    const seen = new Set([id]), out: Step[] = [];
    let edge = [claim];
    for (let depth = 1; edge.length; depth++) {
      const next: Claim[] = [];
      for (const at of edge) for (const relation of data.relations) {
        const otherId = relation.from === at.id ? relation.to : relation.to === at.id ? relation.from : undefined;
        const other = otherId ? claims.get(otherId) : undefined;
        const family = relationTerm(relation.type).family;
        if (!other || family === 'similarity' || seen.has(other.id) || (forward ? year(other) < year(at) : year(other) > year(at))) continue;
        // Within one publication nobody responds to anybody.
        if (year(other) === year(at) && other.publicationId === at.publicationId) continue;
        seen.add(other.id); next.push(other);
        out.push({ claim: other, relation, via: at.id, depth, family });
      }
      edge = next;
    }
    return out.sort((a, b) => year(a.claim) - year(b.claim));
  };
  const earlier = walk(false), later = walk(true);
  const direct = later.filter((s) => s.depth === 1);
  const involved = [claim, ...earlier.map((s) => s.claim), ...later.map((s) => s.claim)];
  const turns = relevantEvents(data, involved).filter((ref) => ref.event.year > year(claim)).sort((a, b) => a.event.year - b.event.year).map((ref): Turn => ({
    ref,
    before: tally(later.filter((s) => year(s.claim) < ref.event.year)),
    after: tally(later.filter((s) => year(s.claim) >= ref.event.year)),
    prompted: data.relations.filter((r) => r.promptedBy?.eventId === ref.event.id),
  }));
  return {
    claim, earlier, later, tally: tally(direct), turns,
    resemblances: data.relations.filter((r) => relationTerm(r.type).family === 'similarity' && (r.from === id || r.to === id)).flatMap((relation) => { const c = claims.get(relation.from === id ? relation.to : relation.from); return c ? [{ relation, claim: c }] : []; }),
  };
}

/** Which kinds of evidence a set of claims rests on, as recorded. */
export function evidenceProfile(claims: Claim[]): Record<EvidenceKind | 'unclassified', number> {
  const out = { textual: 0, archaeological: 0, scientific: 0, interpretation: 0, unclassified: 0 };
  for (const c of claims) for (const e of c.evidence) out[e.kind ?? 'unclassified']++;
  return out;
}

export interface OpenCrux { source: AncientSource; passage: AncientSource['passages'][number]; crux: AncientSource['passages'][number]['cruxes'][number] }
export const openCruxes = (data: ProjectData): OpenCrux[] =>
  data.ancientSources.flatMap((source) => source.passages.flatMap((passage) => passage.cruxes.filter((c) => !c.settled).map((crux) => ({ source, passage, crux }))));
