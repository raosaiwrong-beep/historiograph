import type { Claim, ID, ProjectData, Publication, Relation } from '../domain/types';
import { byId } from '../domain/util';

export interface GraphNode { claim: Claim; pub?: Publication; x: number; y: number; w: number; h: number; column: number }
export interface GraphEdge { relation: Relation; path: string; labelX: number; labelY: number }
export interface GraphColumn { pub: Publication; x: number; y: number; size: number }
export interface GraphLayout { nodes: GraphNode[]; edges: GraphEdge[]; columns: GraphColumn[]; width: number; height: number; orientation: Orientation }
export type Orientation = 'across' | 'down';

export const NODE = { w: 208, h: 82 };
const GAP = { main: 92, cross: 16, header: 58 };
const LANE = 14;

/** Something that takes up height in a column: a claim, or a line passing through to a later one. */
interface Slot { id: string; claim?: Claim; h: number; y: number; near: Slot[] }

/**
 * Chronological layout. Each publication is a column in order of date, so reading
 * across the graph is reading forward in time; a force-directed layout would lose
 * exactly the information a genealogy exists to show.
 *
 * A relation that skips over publications gets a lane of its own in every column it
 * passes. Without one it would run behind unrelated claims and seem to involve them.
 */
export function layoutGenealogy(data: ProjectData, claimIds: Set<ID>, relations: Relation[], orientation: Orientation = 'across'): GraphLayout {
  const pubs = byId(data.publications);
  const claims = data.claims.filter((c) => claimIds.has(c.id));
  const order = [...new Set(claims.map((c) => c.publicationId))]
    .map((id) => pubs.get(id)).filter((p): p is Publication => !!p)
    .sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999) || a.title.localeCompare(b.title));
  const columnOf = new Map<ID, number>();
  const slots = new Map<string, Slot>();
  const columns: Slot[][] = order.map((p, ci) => claims.filter((c) => c.publicationId === p.id).map((claim) => {
    const slot: Slot = { id: claim.id, claim, h: NODE.h + GAP.cross, y: 0, near: [] };
    slots.set(claim.id, slot); columnOf.set(claim.id, ci);
    return slot;
  }));
  const shown = relations.filter((r) => columnOf.has(r.from) && columnOf.has(r.to));
  const across = orientation === 'across';

  const lanes = new Map<ID, Slot[]>();
  for (const r of shown) {
    const a = columnOf.get(r.from)!, b = columnOf.get(r.to)!, step = a < b ? 1 : -1;
    const chain: Slot[] = [];
    if (across) for (let ci = a + step; ci * step < b * step; ci += step) {
      const lane: Slot = { id: `${r.id}@${ci}`, h: LANE, y: 0, near: [] };
      columns[ci]!.push(lane); chain.push(lane);
    }
    lanes.set(r.id, chain);
    const path = [slots.get(r.from)!, ...chain, slots.get(r.to)!];
    for (let i = 1; i < path.length; i++) { path[i]!.near.push(path[i - 1]!); path[i - 1]!.near.push(path[i]!); }
  }
  arrange(columns);

  const nodes: GraphNode[] = [];
  const heads: GraphColumn[] = [];
  if (across) {
    const top = Math.min(0, ...columns.flatMap((col) => col.map((s) => s.y - s.h / 2)));
    columns.forEach((col, ci) => {
      const x = ci * (NODE.w + GAP.main);
      heads.push({ pub: order[ci]!, x, y: 0, size: NODE.w });
      for (const s of col) {
        s.y += GAP.header - top;
        if (s.claim) nodes.push({ claim: s.claim, pub: order[ci], x, y: s.y - NODE.h / 2, w: NODE.w, h: NODE.h, column: ci });
      }
    });
  } else {
    // Vertical: at most two claims abreast so the graph fits a phone.
    let y = 0;
    columns.forEach((col, ci) => {
      heads.push({ pub: order[ci]!, x: 0, y, size: NODE.w * 2 + GAP.cross });
      y += GAP.header;
      col.forEach((s, i) => nodes.push({ claim: s.claim!, pub: order[ci], x: (i % 2) * (NODE.w + GAP.cross), y: y + Math.floor(i / 2) * (NODE.h + GAP.cross), w: NODE.w, h: NODE.h, column: ci }));
      y += Math.ceil(col.length / 2) * (NODE.h + GAP.cross) + 34;
    });
  }

  const at = new Map(nodes.map((n) => [n.claim.id, n]));
  const drawn: Drawn[] = shown.map((relation) => {
    const a = at.get(relation.from)!, b = at.get(relation.to)!;
    return { relation, a, b, sides: sidesOf(a, b, across), lanes: lanes.get(relation.id)!.map((s) => s.y) };
  });
  const port = spreadPorts(drawn);
  const edges: GraphEdge[] = drawn.map((d) => ({ relation: d.relation, ...route(d, port(d.relation.id, d.a), port(d.relation.id, d.b)) }));
  return {
    nodes, edges, columns: heads, orientation,
    width: Math.max(NODE.w, ...nodes.map((n) => n.x + n.w)),
    height: Math.max(NODE.h, ...nodes.map((n) => n.y + n.h), ...(across ? columns.flatMap((col) => col.map((s) => s.y + s.h / 2)) : [])),
  };
}

const mean = (list: number[]): number => list.reduce((a, b) => a + b, 0) / list.length;

/** Orders each column so that connected things sit level, then settles exact heights. */
function arrange(columns: Slot[][]) {
  const stack = (col: Slot[]) => { let y = -col.reduce((n, s) => n + s.h, 0) / 2; for (const s of col) { s.y = y + s.h / 2; y += s.h; } };
  columns.forEach(stack);
  const wish = (s: Slot) => (s.near.length ? mean(s.near.map((n) => n.y)) : s.y);
  for (let pass = 0; pass < 16; pass++) for (const col of pass % 2 ? [...columns].reverse() : columns) {
    const at = new Map(col.map((s) => [s, wish(s)]));
    col.sort((a, b) => at.get(a)! - at.get(b)!);
    stack(col);
  }
  // Move everything as close to its wish as the order and the minimum distances allow
  // (least squares under an ordering constraint, solved by pooling neighbours).
  for (let pass = 0; pass < 12; pass++) for (const col of pass % 2 ? [...columns].reverse() : columns) {
    let offset = 0;
    const offsets = col.map((s, i) => (offset += i ? (col[i - 1]!.h + s.h) / 2 : 0));
    const pools: { sum: number; weight: number; count: number }[] = [];
    col.forEach((s, i) => {
      const weight = s.claim ? 1 : 2;
      pools.push({ sum: (wish(s) - offsets[i]!) * weight, weight, count: 1 });
      while (pools.length > 1 && pools[pools.length - 2]!.sum / pools[pools.length - 2]!.weight > pools[pools.length - 1]!.sum / pools[pools.length - 1]!.weight) {
        const last = pools.pop()!, into = pools[pools.length - 1]!;
        into.sum += last.sum; into.weight += last.weight; into.count += last.count;
      }
    });
    let i = 0;
    for (const p of pools) for (let n = 0; n < p.count; n++, i++) col[i]!.y = p.sum / p.weight + offsets[i]!;
  }
}

function push<K, V>(m: Map<K, V[]>, k: K, v: V) { const l = m.get(k); if (l) l.push(v); else m.set(k, [v]); }

type Side = 'left' | 'right' | 'top' | 'bottom';
interface Drawn { relation: Relation; a: GraphNode; b: GraphNode; sides: [Side, Side]; lanes: number[] }

function sidesOf(a: GraphNode, b: GraphNode, across: boolean): [Side, Side] {
  if (across) return a.column === b.column ? ['right', 'right'] : a.x < b.x ? ['right', 'left'] : ['left', 'right'];
  if (Math.abs(a.y - b.y) > 1) return a.y < b.y ? ['bottom', 'top'] : ['top', 'bottom'];
  return a.x < b.x ? ['right', 'left'] : ['left', 'right'];
}

/**
 * Gives every line its own point on the edge of a claim. Two claims can be related
 * twice, once as support and once as opposition, and neither line may hide the other.
 */
function spreadPorts(drawn: Drawn[]): (relation: ID, node: GraphNode) => number {
  const ends = new Map<string, { relation: ID; toward: number }[]>();
  for (const { relation, a, b, sides, lanes } of drawn) {
    const upright = (s: Side) => s === 'left' || s === 'right';
    push(ends, `${a.claim.id}|${sides[0]}`, { relation: relation.id, toward: lanes.length ? lanes[0]! - NODE.h / 2 : upright(sides[0]) ? b.y : b.x });
    push(ends, `${b.claim.id}|${sides[1]}`, { relation: relation.id, toward: lanes.length ? lanes[lanes.length - 1]! - NODE.h / 2 : upright(sides[1]) ? a.y : a.x });
  }
  const offsets = new Map<string, number>();
  for (const [key, list] of ends) {
    const [claim, side] = key.split('|') as [ID, Side];
    const room = (side === 'left' || side === 'right' ? NODE.h : NODE.w) - 20;
    const step = list.length > 1 ? Math.min(14, room / (list.length - 1)) : 0;
    list.sort((x, y) => x.toward - y.toward || x.relation.localeCompare(y.relation));
    list.forEach((e, i) => offsets.set(`${e.relation}|${claim}`, (i - (list.length - 1) / 2) * step));
  }
  return (relation, node) => offsets.get(`${relation}|${node.claim.id}`) ?? 0;
}

function route({ a, b, sides, lanes }: Drawn, pa: number, pb: number): { path: string; labelX: number; labelY: number } {
  const f = (n: number) => Math.round(n * 10) / 10;
  const point = (n: GraphNode, s: Side, p: number): [number, number] =>
    s === 'left' ? [n.x, n.y + n.h / 2 + p] : s === 'right' ? [n.x + n.w, n.y + n.h / 2 + p] : s === 'top' ? [n.x + n.w / 2 + p, n.y] : [n.x + n.w / 2 + p, n.y + n.h];
  const out: Record<Side, [number, number]> = { left: [-1, 0], right: [1, 0], top: [0, -1], bottom: [0, 1] };
  const [x1, y1] = point(a, sides[0], pa), [x2, y2] = point(b, sides[1], pb);
  if (lanes.length) {
    // Level through each column that is passed, curving only in the gaps between columns.
    const dir = out[sides[0]][0], bend = GAP.main * 0.5 * dir;
    let path = `M${f(x1)},${f(y1)}`, x = x1, y = y1;
    lanes.forEach((ly, i) => {
      const enter = x1 + dir * (GAP.main + i * (NODE.w + GAP.main)), leave = enter + dir * NODE.w;
      path += `C${f(x + bend)},${f(y)} ${f(enter - bend)},${f(ly)} ${f(enter)},${f(ly)}L${f(leave)},${f(ly)}`;
      x = leave; y = ly;
    });
    path += `C${f(x + bend)},${f(y)} ${f(x2 - bend)},${f(y2)} ${f(x2)},${f(y2)}`;
    return { path, labelX: (x1 + x2) / 2, labelY: lanes[Math.floor(lanes.length / 2)]! };
  }
  const loop = sides[0] === sides[1];
  const span = out[sides[0]][0] ? Math.abs(x2 - x1) : Math.abs(y2 - y1);
  const bend = loop ? 46 : Math.max(Math.min(40, span / 2), span * 0.42);
  const c1 = [x1 + out[sides[0]][0] * bend, y1 + out[sides[0]][1] * bend], c2 = [x2 + out[sides[1]][0] * bend, y2 + out[sides[1]][1] * bend];
  return { path: `M${f(x1)},${f(y1)}C${f(c1[0]!)},${f(c1[1]!)} ${f(c2[0]!)},${f(c2[1]!)} ${f(x2)},${f(y2)}`, labelX: (x1 + x2) / 2 + (loop ? 34 : 0), labelY: (y1 + y2) / 2 };
}

/** Claims reachable from a focus claim within a number of steps. */
export function neighbourhood(focus: ID, relations: Relation[], depth: number): Set<ID> {
  const seen = new Set([focus]);
  let edge = [focus];
  for (let d = 0; d < depth; d++) {
    const next: ID[] = [];
    for (const r of relations) for (const [a, b] of [[r.from, r.to], [r.to, r.from]] as const)
      if (edge.includes(a) && !seen.has(b)) { seen.add(b); next.push(b); }
    edge = next;
  }
  return seen;
}
