import type { CorpusQuery, Hypothesis, ID, ProjectData, QueryScope, Reference, ResearchCase, SourceRef } from '../domain/types';
import { shortCitation } from '../domain/citation';
import { foundationKindLabel, ratingLabel, standingLabel, strengthLabel } from '../domain/vocab';
import { PERIODS } from '../egyptology/corpus';
import { ratingOf } from './cases';

export type TraceKind = 'answer' | 'step' | 'evidence' | 'foundation' | 'finding' | 'search' | 'procedure' | 'passage' | 'source' | 'page' | 'objection' | 'missing';
export interface TraceNode {
  kind: TraceKind;
  /** "Follows", "Favours", "Disputed": the grade of this link. */
  grade?: string;
  text: string;
  /** Section and record of the application. */
  link?: { view: 'sources' | 'library' | 'corpus' | 'foundations' | 'cases'; id: ID };
  url?: string;
  children: TraceNode[];
}

const node = (kind: TraceKind, text: string, x: Partial<TraceNode> = {}): TraceNode => ({ kind, text, children: [], ...x });

/** The parameters of a search in words, so that a reader could set them again. */
export function scopeText(s?: QueryScope): string {
  if (!s) return 'anywhere in one text, in all texts of the corpus';
  const parts = [s.mode === 'phrase' ? (s.within && s.within > 1 ? `one after the other, at most ${s.within} words apart` : 'side by side in this order') : s.mode === 'sentence' ? 'in one sentence' : 'anywhere in one text'];
  if (s.periods?.length) parts.push(s.periods.map((p) => PERIODS[p]).join(', '));
  if (s.place) parts.push(`place “${s.place}”`);
  if (s.type) parts.push(`object “${s.type}”`);
  if (s.once) parts.push('identical sentences counted once');
  return parts.join('; ');
}
export const queryText = (q: CorpusQuery): string => `${q.label}: lemma ${q.all.map((g) => g.join(' or ')).join(q.scope?.mode === 'phrase' ? ' then ' : ' with ')}, ${scopeText(q.scope)}. ${q.counts.reduce((a, b) => a + b, 0)} texts${q.hits ? `, ${q.hits.reduce((a, b) => a + b, 0)} places` : ''}`;

/**
 * Follows one answer of a case down to what can be looked up: steps, evidence, foundations,
 * and at the end passages, pages and searches. A branch that ends nowhere is marked as missing.
 */
export function traceAnswer(d: ProjectData, c: ResearchCase, h: Hypothesis): TraceNode {
  const pubs = new Map(d.publications.map((p) => [p.id, p]));
  const page = (r: Reference): TraceNode => {
    const p = r.publicationId ? pubs.get(r.publicationId) : undefined;
    if (!p) return node('page', [r.locator, r.note].filter(Boolean).join(': ') || 'Reference without a work');
    const n = node('page', `${shortCitation(p)}${r.locator ? `, ${r.locator}` : ''}${r.note ? `: ${r.note}` : ''}`, { link: { view: 'library', id: p.id }, url: p.url ?? (p.doi && `https://doi.org/${p.doi}`) });
    if (!r.locator) n.children.push(node('missing', 'No page is given.'));
    return n;
  };
  const place = (r: SourceRef): TraceNode => {
    const s = d.ancientSources.find((x) => x.id === r.sourceId), g = s?.passages.find((x) => x.id === r.passageId);
    if (!s) return node('missing', 'The source has been deleted.');
    const number = s.ids.oraec?.replace('oraec', '');
    return node(g ? 'passage' : 'source', `${s.title}${g ? `, ${g.label}` : ''}${number ? ` (ORAEC ${number})` : ''}`, { link: { view: 'sources', id: s.id }, url: number ? `https://github.com/oraec/corpus_raw_data/blob/main/oraec${number}.json` : s.ids.url });
  };
  const finding = (id: ID): TraceNode => {
    const f = d.findings.find((x) => x.id === id);
    if (!f) return node('missing', 'The finding has been deleted.');
    const n = node('finding', f.title, { link: { view: 'corpus', id } });
    n.children.push(...f.queries.map((q) => node('search', queryText(q))));
    if (f.procedure) n.children.push(node('procedure', [...f.procedure.steps, `Covers: ${f.procedure.coverage}`, ...(f.procedure.script ? [`Repeat with: ${f.procedure.script}`] : [])].join(' ')));
    else if (f.table) n.children.push(node('procedure', f.table.method));
    n.children.push(...f.refs.map(page));
    return n;
  };
  const claim = (id: ID): TraceNode[] => { const x = d.claims.find((y) => y.id === id); return x ? [page({ publicationId: x.publicationId, locator: x.page ? `p. ${x.page}` : x.locator, note: x.normalized })] : []; };
  const ends = (x: { refs: Reference[]; sourceRefs?: SourceRef[]; findingIds?: ID[]; claimIds?: ID[] }): TraceNode[] => [...(x.sourceRefs ?? []).map(place), ...(x.findingIds ?? []).map(finding), ...(x.claimIds ?? []).flatMap(claim), ...x.refs.map(page)];
  const foundation = (id: ID, above: ID[]): TraceNode[] => {
    const f = d.foundations.find((x) => x.id === id);
    if (!f || above.includes(id)) return [];
    const n = node('foundation', `${foundationKindLabel(f.kind)}: ${f.statement}`, { grade: standingLabel(f.standing), link: { view: 'foundations', id } });
    n.children.push(...f.restsOn.flatMap((x) => foundation(x, [...above, id])), ...ends(f));
    // An assumption is, by its nature, what no document states.
    if (!n.children.length) n.children.push(node('missing', f.kind === 'assumption' ? 'An assumption: no source states it.' : 'Nothing is recorded that would show this.'));
    return [n];
  };
  const evidence = (id: ID): TraceNode[] => {
    const e = c.evidence.find((x) => x.id === id);
    if (!e) return [];
    const n = node('evidence', e.text, { grade: ratingLabel(ratingOf(e, h.id, false)), link: { view: 'cases', id: c.id } });
    n.children.push(...ends(e), ...(e.restsOn ?? []).flatMap((x) => foundation(x, [])));
    if (!n.children.length) n.children.push(node('missing', 'Nothing is recorded where this can be looked up.'));
    return [n];
  };
  const top = node('answer', `${h.label}. ${h.summary}`, { link: { view: 'cases', id: c.id } });
  const steps = h.argument?.steps ?? [], number = new Map(steps.map((s, i) => [s.id, i + 1]));
  if (steps.length) {
    top.children.push(...steps.map((s) => {
      const from = s.from.map((x) => number.get(x)).filter(Boolean);
      const n = node('step', `${number.get(s.id)}. ${s.text}${from.length ? ` (from ${from.join(', ')})` : ''}`, { grade: s.strength ? strengthLabel(s.strength) : s.standing && standingLabel(s.standing) });
      n.children.push(...s.evidenceIds.flatMap(evidence), ...ends(s), ...s.restsOn.flatMap((x) => foundation(x, [])));
      if (!n.children.length && !from.length) n.children.push(node('missing', 'Nothing is recorded where this can be looked up.'));
      return n;
    }));
    const cited = new Set(steps.flatMap((s) => s.evidenceIds));
    top.children.push(...c.evidence.filter((e) => !cited.has(e.id) && ratingOf(e, h.id, false) === 'against').flatMap((e) => evidence(e.id)));
    top.children.push(...h.argument!.objections.map((o) => node('objection', `${o.against ? `Against step ${number.get(o.against)}: ` : ''}${o.text}${o.reply ? ` Reply: ${o.reply}` : ''}`, { children: ends(o) })));
  } else top.children.push(...c.evidence.filter((e) => ['favours', 'against'].includes(ratingOf(e, h.id, false))).flatMap((e) => evidence(e.id)));
  top.children.push(...ends(h));
  return top;
}

export const walk = (n: TraceNode, visit: (n: TraceNode, depth: number) => void, depth = 0): void => { visit(n, depth); n.children.forEach((x) => walk(x, visit, depth + 1)); };

/** What the branches end in. Each passage, page and search counts once. */
export function endsOf(root: TraceNode): { passages: number; pages: number; searches: number; missing: TraceNode[] } {
  const seen = { passage: new Set<string>(), page: new Set<string>(), search: new Set<string>() }, missing: TraceNode[] = [];
  walk(root, (n) => {
    if (n.kind === 'passage' || n.kind === 'source') seen.passage.add(n.text);
    else if (n.kind === 'page') seen.page.add(n.text);
    else if (n.kind === 'search' || n.kind === 'procedure') seen.search.add(n.text);
    else if (n.kind === 'missing') missing.push(n);
  });
  return { passages: seen.passage.size, pages: seen.page.size, searches: seen.search.size, missing };
}

export const TRACE_LABEL: Record<TraceKind, string> = { answer: 'Answer', step: 'Step', evidence: 'Evidence', foundation: 'Rests on', finding: 'Finding', search: 'Search', procedure: 'Procedure', passage: 'Passage', source: 'Source', page: 'Page', objection: 'Objection', missing: 'Open end' };

export function traceMarkdown(d: ProjectData, c: ResearchCase, h: Hypothesis): string {
  const out = [`# ${c.title}`, '', c.question, ''], root = traceAnswer(d, c, h);
  walk(root, (n, depth) => out.push(depth ? `${'  '.repeat(depth - 1)}- **${TRACE_LABEL[n.kind]}**${n.grade ? ` (${n.grade.toLowerCase()})` : ''}: ${n.text}${n.url ? ` <${n.url}>` : ''}` : `## ${n.text}\n`));
  if (h.argument?.weaknesses.length) out.push('', '## Unresolved weaknesses', '', ...h.argument.weaknesses.map((w) => `- ${w}`));
  return `${out.join('\n')}\n`;
}
export const TRACE_HEAD = ['case', 'answer', 'depth', 'kind', 'grade', 'text', 'link'];
export function traceRows(d: ProjectData, c: ResearchCase, h: Hypothesis): string[][] {
  const rows: string[][] = [];
  walk(traceAnswer(d, c, h), (n, depth) => rows.push([c.title, h.label, String(depth), TRACE_LABEL[n.kind], n.grade ?? '', n.text, n.url ?? '']));
  return rows;
}
