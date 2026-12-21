import type { Claim, Controversy, Origin, ProjectData, Publication, Relation } from '../domain/types';
import { claimCitation, claimHolder, fullReference } from '../domain/citation';
import { formatPeriod, publicationYearLabel } from '../domain/dates';
import { byId } from '../domain/util';
import { STATUSES, claimTypeLabel, confidenceLabel, equivalenceLabel, isMachine, ORIGIN_LABEL, relationTerm, statusLabel } from '../domain/vocab';
import { positionViews } from '../analysis/controversies';
import { toCsv } from './csv';

const yearOf = (d: ProjectData) => { const p = byId(d.publications); return (c: Claim) => p.get(c.publicationId)?.year ?? 9999; };
export const chronological = (d: ProjectData, claims = d.claims): Claim[] => { const y = yearOf(d); return [...claims].sort((a, b) => y(a) - y(b)); };
const machineNote = (o: Origin): string => (isMachine(o) ? ` [${ORIGIN_LABEL[o]}; not reviewed by a person]` : '');
const oneLine = (s: string): string => s.replace(/\s+/g, ' ').trim();
const cellMd = (s: string): string => oneLine(s).replace(/\|/g, '\\|');

export function claimsCsv(d: ProjectData): string {
  const pubs = byId(d.publications), concepts = byId(d.concepts);
  return toCsv(
    ['id', 'claim', 'claim_origin', 'quotation', 'held_by', 'publication', 'publication_year', 'publication_date_label', 'page', 'locator', 'period_discussed', 'period_start', 'period_end', 'type', 'concepts', 'confidence', 'verification_status', 'evidence_for', 'evidence_against', 'citation'],
    chronological(d).map((c) => {
      const p = pubs.get(c.publicationId);
      return [c.id, c.normalized, ORIGIN_LABEL[c.normalizedOrigin], c.quotation, claimHolder(c, p), p?.title, p?.year, p ? publicationYearLabel(p) : '', c.page, c.locator, formatPeriod(c.periodStart, c.periodEnd, c.periodLabel), c.periodStart, c.periodEnd,
        claimTypeLabel(c.type), c.conceptIds.map((i) => concepts.get(i)?.name).filter(Boolean).join('; '), confidenceLabel(c.confidence), statusLabel(c.status),
        c.evidence.filter((e) => e.stance === 'for').map((e) => e.text).join(' | '), c.evidence.filter((e) => e.stance === 'against').map((e) => e.text).join(' | '), claimCitation(c, p)];
    }),
  );
}

export function relationsCsv(d: ProjectData): string {
  const claims = byId(d.claims), pubs = byId(d.publications);
  const cite = (id: string) => { const c = claims.get(id); return c ? claimCitation(c, pubs.get(c.publicationId)) : ''; };
  return toCsv(
    ['from_id', 'from_citation', 'from_claim', 'relation', 'basis', 'to_id', 'to_citation', 'to_claim', 'rationale', 'evidence_quotation', 'evidence_source', 'evidence_locator', 'origin'],
    d.relations.map((r) => [r.from, cite(r.from), claims.get(r.from)?.normalized, relationTerm(r.type).label, r.basis, r.to, cite(r.to), claims.get(r.to)?.normalized, r.rationale, r.evidenceQuote, r.evidencePublicationId ? pubs.get(r.evidencePublicationId)?.title : '', r.evidenceLocator, ORIGIN_LABEL[r.origin]]),
  );
}

export function timelineCsv(d: ProjectData): string {
  const pubs = byId(d.publications);
  return toCsv(
    ['date_argued', 'date_argued_label', 'held_by', 'claim', 'period_discussed', 'period_start', 'period_end', 'verification_status', 'citation'],
    chronological(d).map((c) => { const p = pubs.get(c.publicationId); return [p?.year, p ? publicationYearLabel(p) : '', claimHolder(c, p), c.normalized, formatPeriod(c.periodStart, c.periodEnd, c.periodLabel), c.periodStart, c.periodEnd, statusLabel(c.status), claimCitation(c, p)]; }),
  );
}

export function controversiesCsv(d: ProjectData): string {
  const pubs = byId(d.publications);
  return toCsv(
    ['controversy', 'central_question', 'position', 'summary', 'proponents', 'claims', 'supporting_evidence', 'counterarguments', 'methodological_disagreements', 'unresolved_issues', 'origin'],
    d.controversies.flatMap((v) => positionViews(v, d).map((p) => [
      v.title, v.centralQuestion, p.position.label, p.position.summary, p.proponents.join('; '), p.claims.map((c) => `${c.normalized} (${claimCitation(c, pubs.get(c.publicationId))})`).join(' | '),
      p.evidenceFor.map((e) => e.text).join(' | '), p.counter.map((e) => `${e.text} (${claimCitation(e.claim, pubs.get(e.claim.publicationId))})`).join(' | '), v.methodological.join(' | '), v.unresolved.join(' | '), ORIGIN_LABEL[v.origin],
    ])),
  );
}

export function controversyMarkdown(v: Controversy, d: ProjectData, level = 3): string {
  const h = '#'.repeat(level);
  const pubs = byId(d.publications);
  const cite = (c: Claim) => claimCitation(c, pubs.get(c.publicationId));
  const out = [`${h} ${v.title}${machineNote(v.origin)}`, '', `**Central question.** ${v.centralQuestion}`, '', '| Position | Proponents | Supporting evidence | Counterarguments |', '|---|---|---|---|'];
  for (const p of positionViews(v, d)) {
    out.push(`| **${cellMd(p.position.label)}.** ${cellMd(p.position.summary)} | ${cellMd(p.proponents.join(', '))} | ${p.evidenceFor.map((e) => `${cellMd(e.text)} (${cellMd(cite(e.claim))})`).join('<br>') || '—'} | ${p.counter.map((e) => `${cellMd(e.text)} (${cellMd(cite(e.claim))})`).join('<br>') || '—'} |`);
  }
  if (v.methodological.length) out.push('', '**Methodological disagreements**', '', ...v.methodological.map((m) => `- ${m}`));
  if (v.unresolved.length) out.push('', '**Unresolved issues**', '', ...v.unresolved.map((m) => `- ${m}`));
  if (v.consensusNote) out.push('', `**On consensus.** ${v.consensusNote}`);
  return `${out.join('\n')}\n`;
}

/** Turns [[claim:id]] references in notes into citations. */
export function resolveNoteReferences(body: string, d: ProjectData): string {
  const claims = byId(d.claims), pubs = byId(d.publications);
  return body.replace(/\[\[claim:([a-z0-9]+)\]\]/gi, (_m, id: string) => { const c = claims.get(id); return c ? `(${claimCitation(c, pubs.get(c.publicationId))})` : '[reference to a deleted claim]'; });
}

export interface ReportOptions { questions: boolean; claims: boolean; relations: boolean; controversies: boolean; concepts: boolean; gaps: boolean; notes: boolean; bibliography: boolean; onlyVerified: boolean }
export const DEFAULT_REPORT: ReportOptions = { questions: true, claims: true, relations: true, controversies: true, concepts: true, gaps: true, notes: true, bibliography: true, onlyVerified: false };

export function markdownReport(d: ProjectData, o: ReportOptions, date = new Date()): string {
  const pubs = byId(d.publications), claims = byId(d.claims), concepts = byId(d.concepts);
  const cite = (c: Claim) => claimCitation(c, pubs.get(c.publicationId));
  const chosen = chronological(d, o.onlyVerified ? d.claims.filter((c) => c.status === 'verified') : d.claims);
  const ids = new Set(chosen.map((c) => c.id));
  const count = (s: Claim['status']) => d.claims.filter((c) => c.status === s).length;
  const out: string[] = [`# ${d.project.title}`, '', `*${d.project.question}*`, ''];
  if (d.project.description) out.push(d.project.description, '');
  out.push(`Exported from Historiograph on ${date.toISOString().slice(0, 10)}. The project holds ${d.publications.length} publications and ${d.claims.length} claims. By status: ${STATUSES.filter((s) => count(s.value)).map((s) => `${s.label.toLowerCase()}, ${count(s.value)}`).join('; ')}. “Source located” means that software found the quotation in the attached text; no one has judged the reading.${o.onlyVerified ? ' Only manually verified claims are included below.' : ''}`, '');
  if (d.project.isDemo && !d.project.description) out.push('> This is the Historiograph demonstration project. Quotations come from public-domain texts; restatements, relations and assessments are illustrative editorial work.', '');
  if (o.questions && d.project.questions.length) out.push('## Research questions', '', ...d.project.questions.map((q) => `- **${q.status === 'open' ? 'Open' : q.status === 'partial' ? 'Partly answered' : 'Resolved'}.** ${q.text}${q.note ? ` ${q.note}` : ''}`), '');
  if (o.claims) {
    out.push('## Claims in chronological order', '');
    for (const c of chosen) {
      out.push(`### ${c.normalized}`, '');
      if (c.quotation) out.push(...c.quotation.split(/\n+/).map((l) => `> ${l}`), '>', `> — ${cite(c)}`, '');
      else out.push(`*No quotation is recorded.* ${cite(c)}`, '');
      out.push(`- Status: ${statusLabel(c.status)}. Confidence in the reading: ${confidenceLabel(c.confidence).toLowerCase()}. Restatement by: ${ORIGIN_LABEL[c.normalizedOrigin].toLowerCase()}.`);
      const period = formatPeriod(c.periodStart, c.periodEnd, c.periodLabel);
      if (period) out.push(`- Period discussed: ${period}`);
      const names = c.conceptIds.map((i) => concepts.get(i)?.name).filter(Boolean);
      if (names.length) out.push(`- Concepts: ${names.join('; ')}`);
      for (const e of c.evidence) out.push(`- ${e.stance === 'for' ? 'Evidence' : 'Counter-evidence'}: ${e.text}${machineNote(e.origin)}`);
      out.push('');
    }
  }
  if (o.relations) {
    const rels = d.relations.filter((r) => ids.has(r.from) && ids.has(r.to));
    const list = (rs: Relation[]) => rs.flatMap((r) => [`- ${cite(claims.get(r.from)!)} **${relationTerm(r.type).label.toLowerCase()}** ${cite(claims.get(r.to)!)}. ${r.rationale}${r.evidenceQuote ? ` Evidence: “${oneLine(r.evidenceQuote)}”${r.evidenceLocator ? ` (${r.evidenceLocator})` : ''}` : ''}${machineNote(r.origin)}`]);
    const doc = rels.filter((r) => r.basis === 'documented'), inf = rels.filter((r) => r.basis === 'inferred');
    out.push('## Intellectual genealogy', '');
    if (doc.length) out.push('### Documented relations', '', 'A source states each of these connections.', '', ...list(doc), '');
    if (inf.length) out.push('### Inferred relations', '', 'A reader proposes each of these connections; no source states them.', '', ...list(inf), '');
  }
  if (o.controversies && d.controversies.length) out.push('## Controversies', '', ...d.controversies.map((v) => controversyMarkdown(v, d)), '');
  if (o.concepts && d.concepts.some((c) => c.attestations.length)) {
    out.push('## Concepts compared', '');
    for (const k of d.concepts.filter((c) => c.attestations.length)) {
      out.push(`### ${k.name}`, '', k.scopeNote, '', '| Term | Tradition | Period | Meaning in context | Source |', '|---|---|---|---|---|');
      for (const a of k.attestations) { const p = a.publicationId ? pubs.get(a.publicationId) : undefined; out.push(`| ${cellMd(a.term)} (${cellMd(a.language)}) | ${cellMd(a.tradition)} | ${cellMd(a.periodLabel)} | ${cellMd(a.meaning)} | ${p ? cellMd(`${claimHolderless(p)}${a.locator ? `, ${a.locator}` : ''}`) : '—'} |`); }
      const at = byId(k.attestations);
      if (k.comparisons.length) out.push('', ...k.comparisons.map((x) => `- ${at.get(x.a)?.term} / ${at.get(x.b)?.term}: **${equivalenceLabel(x.judgement).toLowerCase()}**. ${x.reasoning}`));
      out.push('');
    }
  }
  if (o.gaps) {
    const kept = d.gaps.filter((g) => g.status === 'pursuing');
    if (kept.length) out.push('## Research gaps under pursuit', '', 'These prompts describe the records in this project. None is evidence of originality.', '', ...kept.flatMap((g) => [`### ${g.title}`, '', g.reasoning, '', `*Limitations.* ${g.limitations}`, '', `*Next step.* ${g.nextStep}`, ...(g.comment ? ['', g.comment] : []), '']));
  }
  if (o.notes && d.notes.length) out.push('## Notes', '', ...d.notes.flatMap((n) => [`### ${n.title}`, '', resolveNoteReferences(n.body, d).replace(/^(#{1,3}) /gm, '###$1 '), '']));
  if (o.bibliography) out.push('## Bibliography', '', ...[...d.publications].map(fullReference).sort((a, b) => a.localeCompare(b)).map((r) => `- ${r}`), '');
  return `${out.join('\n').replace(/\n{3,}/g, '\n\n').trim()}\n`;
}
const claimHolderless = (p: Publication): string => `${p.authors[0]?.family ?? 'Anonymous'}, ${publicationYearLabel(p)}`;

export function graphJson(d: ProjectData): string {
  const pubs = byId(d.publications);
  return JSON.stringify({
    graph: { label: d.project.title, directed: true },
    nodes: chronological(d).map((c) => { const p = pubs.get(c.publicationId); return { id: c.id, label: c.normalized, quotation: c.quotation, year: p?.year ?? null, heldBy: claimHolder(c, p), citation: claimCitation(c, p), status: c.status }; }),
    edges: d.relations.map((r) => ({ id: r.id, source: r.from, target: r.to, relation: r.type, basis: r.basis, rationale: r.rationale, evidenceQuotation: r.evidenceQuote ?? null, evidenceLocator: r.evidenceLocator ?? null, origin: r.origin })),
  }, null, 2);
}

export function graphMl(d: ProjectData): string {
  const x = (s: unknown) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
  const pubs = byId(d.publications);
  const keys: [string, 'node' | 'edge', string][] = [['label', 'node', 'string'], ['quotation', 'node', 'string'], ['year', 'node', 'int'], ['citation', 'node', 'string'], ['status', 'node', 'string'], ['relation', 'edge', 'string'], ['basis', 'edge', 'string'], ['rationale', 'edge', 'string'], ['evidence', 'edge', 'string']];
  const row = (vals: Record<string, unknown>) => Object.entries(vals).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => `      <data key="${k}">${x(v)}</data>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<graphml xmlns="http://graphml.graphdrawing.org/xmlns">\n${keys.map(([k, f, t]) => `  <key id="${k}" for="${f}" attr.name="${k}" attr.type="${t}"/>`).join('\n')}\n  <graph id="genealogy" edgedefault="directed">\n${d.claims.map((c) => { const p = pubs.get(c.publicationId); return `    <node id="${x(c.id)}">\n${row({ label: c.normalized, quotation: c.quotation, year: p?.year, citation: claimCitation(c, p), status: c.status })}\n    </node>`; }).join('\n')}\n${d.relations.map((r) => `    <edge id="${x(r.id)}" source="${x(r.from)}" target="${x(r.to)}">\n${row({ relation: r.type, basis: r.basis, rationale: r.rationale, evidence: r.evidenceQuote })}\n    </edge>`).join('\n')}\n  </graph>\n</graphml>\n`;
}
