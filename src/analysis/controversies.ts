import type { Claim, Concept, Controversy, Gap, ID, Position, ProjectData, Publication, Relation } from '../domain/types';
import { claimHolder } from '../domain/citation';
import { relationTerm } from '../domain/vocab';
import { byId, newId, now, truncate } from '../domain/util';

/**
 * Organizes recorded disagreements into draft controversy maps.
 *
 * Input is only what the researcher has recorded: opposing relations separate
 * claims, supporting relations join them. The result is a draft to edit; the
 * grouping rule is shown beside every position. Counting adherents is deliberately
 * never used to rank positions.
 */

const joins = (r: Relation) => relationTerm(r.type).family === 'support';
export const opposes = (r: Relation) => relationTerm(r.type).family === 'opposition';

class Groups {
  private parent = new Map<ID, ID>();
  find(x: ID): ID {
    let p = this.parent.get(x) ?? x;
    while (p !== (this.parent.get(p) ?? p)) p = this.parent.get(p)!;
    this.parent.set(x, p);
    return p;
  }
  union(a: ID, b: ID) { this.parent.set(this.find(a), this.find(b)); }
}

export function proposeControversies(data: ProjectData): Controversy[] {
  const claims = byId(data.claims);
  const pubs = byId(data.publications);
  const concepts = byId(data.concepts);
  const edges = data.relations.filter((r) => claims.has(r.from) && claims.has(r.to) && (joins(r) || opposes(r)));

  const component = new Groups();
  for (const e of edges) component.union(e.from, e.to);
  const members = new Map<ID, Set<ID>>();
  for (const e of edges) for (const id of [e.from, e.to]) {
    const root = component.find(id);
    if (!members.has(root)) members.set(root, new Set());
    members.get(root)!.add(id);
  }

  const drafts: Controversy[] = [];
  for (const ids of members.values()) {
    const inside = edges.filter((e) => ids.has(e.from));
    const against = inside.filter(opposes);
    if (!against.length) continue;

    const camp = new Groups();
    const hostile = (a: ID, b: ID) => against.some((r) => {
      const x = camp.find(r.from), y = camp.find(r.to);
      return (x === a && y === b) || (x === b && y === a);
    });
    const via = new Map<ID, Set<string>>();
    const merge = (a: ID, b: ID, why: string) => {
      const x = camp.find(a), y = camp.find(b);
      if (x === y || hostile(x, y)) return;
      const notes = new Set([...(via.get(x) ?? []), ...(via.get(y) ?? []), why]);
      camp.union(x, y);
      via.set(camp.find(x), notes);
    };
    for (const e of inside.filter(joins)) merge(e.from, e.to, 'joined by recorded relations of support');
    // Claims that oppose the same target and share a concept are placed together.
    for (const e of against) for (const f of against) {
      if (e.id >= f.id) continue;
      for (const [a, x, b, y] of [[e.from, e.to, f.from, f.to], [e.from, e.to, f.to, f.from], [e.to, e.from, f.from, f.to], [e.to, e.from, f.to, f.from]] as const) {
        if (a === b || camp.find(x) !== camp.find(y)) continue;
        const shared = claims.get(a)!.conceptIds.some((c) => claims.get(b)!.conceptIds.includes(c));
        if (shared) merge(a, b, 'they oppose the same position and share a concept');
      }
    }

    const camps = new Map<ID, ID[]>();
    for (const id of ids) { const k = camp.find(id); camps.set(k, [...(camps.get(k) ?? []), id]); }
    const byYear = (a: ID, b: ID) => year(claims.get(a)!, pubs) - year(claims.get(b)!, pubs);
    const positions: Position[] = [...camps.entries()]
      .map(([root, list]) => ({ root, list: list.sort(byYear) }))
      .sort((a, b) => byYear(a.list[0]!, b.list[0]!))
      .map(({ root, list }, i) => {
        // The best-connected claim is offered as the wording of the position.
        const lead = [...list].sort((a, b) => degree(b, inside) - degree(a, inside) || byYear(a, b))[0]!;
        return {
          id: newId('ps'),
          label: `Position ${String.fromCharCode(65 + (i % 26))}`,
          summary: claims.get(lead)!.normalized,
          claimIds: list,
          grouping: list.length === 1 ? 'A single claim with no recorded ally.' : `${list.length} claims grouped because ${[...(via.get(root) ?? [])].join(' and ')}.`,
        };
      });
    if (positions.length < 2) continue;

    const count = new Map<ID, number>();
    for (const id of ids) for (const c of claims.get(id)!.conceptIds) count.set(c, (count.get(c) ?? 0) + 1);
    const top = [...count].sort((a, b) => b[1] - a[1]).map(([id]) => concepts.get(id)?.name).filter((n): n is string => !!n).slice(0, 2);
    const topic = top.length ? top.join(' and ') : truncate(positions[0]!.summary, 60);
    const t = now();
    drafts.push({
      id: newId('v'), projectId: data.project.id,
      title: topic,
      centralQuestion: `What is at issue between these sources concerning ${top.length ? top.map((n) => n.toLowerCase()).join(' and ') : 'this point'}?`,
      positions,
      methodological: [...ids].map((id) => claims.get(id)!).filter((c) => c.type === 'methodological').map((c) => `${claimHolder(c, pubs.get(c.publicationId))}: ${c.normalized}`),
      unresolved: unanswered(inside, claims, pubs),
      origin: 'heuristic', createdAt: t, updatedAt: t,
    });
  }
  return drafts.sort((a, b) => size(b) - size(a));
}

const size = (c: Controversy) => c.positions.reduce((n, p) => n + p.claimIds.length, 0);
const degree = (id: ID, rs: Relation[]) => rs.filter((r) => r.from === id || r.to === id).length;
const year = (c: Claim, pubs: Map<ID, Publication>) => pubs.get(c.publicationId)?.year ?? 9999;

function unanswered(rels: Relation[], claims: Map<ID, Claim>, pubs: Map<ID, Publication>): string[] {
  return rels.filter(opposes)
    .filter((r) => !rels.some((o) => opposes(o) && o.to === r.from))
    .slice(0, 5)
    .map((r) => {
      const a = claims.get(r.from)!, b = claims.get(r.to)!;
      return `No reply is recorded to ${claimHolder(a, pubs.get(a.publicationId))}’s objection to ${claimHolder(b, pubs.get(b.publicationId))}: “${truncate(a.normalized, 110)}”`;
    });
}

export interface PositionView {
  position: Position;
  claims: Claim[];
  proponents: string[];
  evidenceFor: { text: string; claim: Claim }[];
  /** Objections from other positions and from evidence recorded against these claims. */
  counter: { text: string; claim: Claim; relation?: Relation }[];
}

export function positionViews(c: Controversy, data: ProjectData): PositionView[] {
  const claims = byId(data.claims);
  const pubs = byId(data.publications);
  return c.positions.map((position) => {
    const own = position.claimIds.map((id) => claims.get(id)).filter((x): x is Claim => !!x);
    const ids = new Set(position.claimIds);
    return {
      position,
      claims: own,
      proponents: [...new Set(own.map((k) => claimHolder(k, pubs.get(k.publicationId))))],
      evidenceFor: own.flatMap((claim) => claim.evidence.filter((e) => e.stance === 'for').map((e) => ({ text: e.text, claim }))),
      counter: [
        ...own.flatMap((claim) => claim.evidence.filter((e) => e.stance === 'against').map((e) => ({ text: e.text, claim }))),
        ...data.relations.filter((r) => opposes(r) && ids.has(r.to) && !ids.has(r.from) && claims.has(r.from))
          .map((r) => ({ text: claims.get(r.from)!.normalized, claim: claims.get(r.from)!, relation: r })),
      ],
    };
  });
}

export type { Concept, Gap };
