import type { AncientSource, Claim, ComparisonTable, Controversy, Origin, ProjectData, Publication, Reference, Relation, ResearchCase, SourceRef } from '../domain/types';
import { claimCitation, claimHolder, fullReference } from '../domain/citation';
import { formatPeriod, formatYear, publicationYearLabel } from '../domain/dates';
import { byId } from '../domain/util';
import { find, foundationKindLabel, LANGUAGE_TOPICS, PROPOSAL_KINDS, strengthLabel, weightLabel, causeLabel, gapStateLabel, ratingLabel, standingLabel, categoryLabel, cruxKindLabel, eventKindLabel, evidenceKindLabel, nameKindLabel, STATUSES, claimTypeLabel, versionKindLabel, confidenceLabel, equivalenceLabel, isMachine, ORIGIN_LABEL, relationTerm, statusLabel } from '../domain/vocab';
import { positionViews } from '../analysis/controversies';
import { toCsv } from './csv';
import { ratingOf, tally } from '../analysis/cases';
import { usesOf } from '../analysis/dependencies';
import { scopeText, TRACE_HEAD, traceRows } from '../analysis/trace';

const yearOf = (d: ProjectData) => { const p = byId(d.publications); return (c: Claim) => p.get(c.publicationId)?.year ?? 9999; };
export const chronological = (d: ProjectData, claims = d.claims): Claim[] => { const y = yearOf(d); return [...claims].sort((a, b) => y(a) - y(b)); };
const machineNote = (o: Origin): string => (isMachine(o) ? ` [${ORIGIN_LABEL[o]}; not reviewed by a person]` : '');
const oneLine = (s: string): string => s.replace(/\s+/g, ' ').trim();
const cellMd = (s: string): string => oneLine(s).replace(/\|/g, '\\|');

export function claimsCsv(d: ProjectData): string {
  const pubs = byId(d.publications), concepts = byId(d.concepts), sources = byId(d.ancientSources), names = byId(d.names);
  // Extra columns come last and only when they hold something, so that older spreadsheets and scripts keep working.
  const extra = d.claims.some((c) => c.sourceRefs?.length || c.nameIds?.length || c.evidence.some((e) => e.kind));
  return toCsv(
    ['id', 'claim', 'claim_origin', 'quotation', 'held_by', 'publication', 'publication_year', 'publication_date_label', 'page', 'locator', 'period_discussed', 'period_start', 'period_end', 'type', 'concepts', 'confidence', 'verification_status', 'evidence_for', 'evidence_against', 'citation', ...(extra ? ['evidence_kinds', 'primary_sources', 'names'] : [])],
    chronological(d).map((c) => {
      const p = pubs.get(c.publicationId);
      return [c.id, c.normalized, ORIGIN_LABEL[c.normalizedOrigin], c.quotation, claimHolder(c, p), p?.title, p?.year, p ? publicationYearLabel(p) : '', c.page, c.locator, formatPeriod(c.periodStart, c.periodEnd, c.periodLabel), c.periodStart, c.periodEnd,
        claimTypeLabel(c.type), c.conceptIds.map((i) => concepts.get(i)?.name).filter(Boolean).join('; '), confidenceLabel(c.confidence), statusLabel(c.status),
        c.evidence.filter((e) => e.stance === 'for').map((e) => e.text).join(' | '), c.evidence.filter((e) => e.stance === 'against').map((e) => e.text).join(' | '), claimCitation(c, p),
        ...(extra ? [[...new Set(c.evidence.flatMap((e) => (e.kind ? [evidenceKindLabel(e.kind)] : [])))].join('; '), (c.sourceRefs ?? []).map((r) => refText(sources.get(r.sourceId), r.passageId)).filter(Boolean).join('; '), (c.nameIds ?? []).map((i) => names.get(i)?.name).filter(Boolean).join('; ')] : [])];
    }),
  );
}

const refText = (s?: AncientSource, passageId?: string): string => (s ? `${s.title}${passageId ? `, ${s.passages.find((p) => p.id === passageId)?.label ?? ''}` : ''}` : '');

/** One row for each version of each passage, so that editions can be compared in a spreadsheet. */
export function sourcesCsv(d: ProjectData): string {
  const pubs = byId(d.publications);
  return toCsv(
    ['source', 'kind', 'evidence', 'number', 'date', 'findspot', 'holding', 'trismegistos', 'oraec', 'passage', 'signs', 'version', 'language', 'text', 'made_by', 'publication', 'locator', 'licence', 'disputed_places'],
    d.ancientSources.flatMap((s) => {
      const head = [s.title, categoryLabel(s.category), s.evidence.map(evidenceKindLabel).join('; '), s.siglum, s.dateLabel || formatPeriod(s.dateNotBefore, s.dateNotAfter), s.findspot, s.holding, s.ids.tm, s.ids.oraec];
      const rows = s.passages.flatMap((p) => {
        const tail = p.cruxes.map((c) => `${cruxKindLabel(c.kind)}: ${c.at}. ${c.question} ${c.options.map((o) => `${o.text}${o.proposedBy ? ` (${o.proposedBy})` : ''}`).join(' / ')}`).join(' | ');
        return (p.versions.length ? p.versions : [undefined]).map((v) => [...head, p.label, p.signs, v && versionKindLabel(v.kind), v?.language, v?.text, v?.credit, v?.publicationId && pubs.get(v.publicationId)?.title, v?.locator, v?.licence, tail]);
      });
      return rows.length ? rows : [[...head, ...Array<undefined>(10).fill(undefined)]];
    }),
  );
}

function sourceMarkdown(s: AncientSource, d: ProjectData): string[] {
  const pubs = byId(d.publications);
  const at = (id?: string, loc?: string) => { const p = id ? pubs.get(id) : undefined; return p ? ` (${claimHolderless(p)}${loc ? `, ${loc}` : ''})` : loc ? ` (${loc})` : ''; };
  const facts = [categoryLabel(s.category), s.siglum, s.dateLabel || formatPeriod(s.dateNotBefore, s.dateNotAfter), s.findspot && `found at ${s.findspot}`, s.holding, s.evidence.length && `evidence: ${s.evidence.map((e) => evidenceKindLabel(e).toLowerCase()).join(', ')}`, s.ids.tm && `TM ${s.ids.tm}`].filter(Boolean);
  const out = [`### ${s.title}`, '', `*${facts.join('; ')}.*`, '', ...(s.description ? [s.description, ''] : [])];
  for (const p of s.passages.slice(0, 40)) {
    out.push(`**${p.label}**`, '');
    if (p.signs) out.push(p.signs, '');
    for (const v of p.versions) out.push(`- ${v.style === 'literal' ? 'Literal translation' : v.style === 'contextual' ? 'Contextual translation' : versionKindLabel(v.kind)}${v.language && v.kind !== 'transliteration' ? ` (${v.language})` : ''}: ${oneLine(v.text)} — ${v.credit}${at(v.publicationId, v.locator)}${v.licence ? `, ${v.licence}` : ''}`);
    for (const n of p.language ?? []) out.push(`- ${find(LANGUAGE_TOPICS, n.topic)}, *${n.at}*: ${oneLine(n.text)}${at(n.publicationId, n.locator)}`);
    for (const c of p.commentary) out.push(`- ${evidenceKindLabel(c.kind)}: ${oneLine(c.text)}${at(c.publicationId, c.locator)}${machineNote(c.origin)}`);
    for (const c of p.cruxes) out.push(`- ${cruxKindLabel(c.kind)} (${c.settled ? 'settled' : 'open'}, ${c.certainty}): ${c.at}. ${c.question} ${c.options.map((o) => `*${o.text}*${o.proposedBy ? `, ${o.proposedBy}` : ''}${at(o.publicationId, o.locator)}`).join('; ')}.`);
    out.push('');
  }
  if (s.passages.length > 40) out.push(`*${s.passages.length - 40} more passages are left out here. The CSV export of primary sources has all of them.*`, '');
  if (s.events.length) out.push(...[...s.events].sort((a, b) => a.year - b.year).map((e) => `- ${formatYear(e.year)}, ${eventKindLabel(e.kind).toLowerCase()}: ${e.label}${at(e.publicationId, e.locator)}`), '');
  for (const x of s.proposals ?? []) out.push(`- Proposed ${find(PROPOSAL_KINDS, x.kind).toLowerCase()}${x.followed ? ' (followed here)' : ''}: ${x.text}${x.proposedBy ? `, ${x.proposedBy}` : ''}${x.argument ? `. ${x.argument}` : ''} (${x.certainty})${inBrackets(groundsText(d, x))}`);
  if (s.proposals?.length) out.push('');
  if (s.provenance) out.push(`*${s.provenance}*`, '');
  return out;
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

/** Publications, primary sources, claims and findings on which a statement rests, in one line. */
function groundsText(d: ProjectData, x: { refs?: Reference[]; sourceRefs?: SourceRef[]; claimIds?: string[]; findingIds?: string[] }): string {
  const pubs = byId(d.publications), claims = byId(d.claims), sources = byId(d.ancientSources);
  return [
    ...(x.sourceRefs ?? []).map((r) => refText(sources.get(r.sourceId), r.passageId)),
    ...(x.findingIds ?? []).map((i) => { const f = d.findings.find((y) => y.id === i); return f ? `corpus finding “${f.title}”` : ''; }),
    ...(x.claimIds ?? []).map((i) => { const c = claims.get(i); return c ? claimCitation(c, pubs.get(c.publicationId)) : ''; }),
    ...(x.refs ?? []).map((r) => { const p = r.publicationId ? pubs.get(r.publicationId) : undefined; return [p && claimHolderless(p), r.locator, r.note].filter(Boolean).join(', '); }),
  ].filter(Boolean).join('; ');
}
const inBrackets = (s: string): string => (s ? ` (${s})` : '');

const endText = (d: ProjectData, kind: string, id: string): string => {
  if (kind === 'name') return d.names.find((x) => x.id === id)?.name ?? '';
  if (kind === 'source') return d.ancientSources.find((x) => x.id === id)?.title ?? '';
  if (kind === 'concept') return d.concepts.find((x) => x.id === id)?.name ?? '';
  return d.claims.find((x) => x.id === id)?.normalized ?? '';
};

export const connectionsCsv = (d: ProjectData): string => toCsv(
  ['from', 'from_kind', 'connection', 'to', 'to_kind', 'how_it_is_known', 'grounds', 'against', 'period', 'references', 'origin'],
  d.connections.map((c) => [endText(d, c.from.kind, c.from.id), c.from.kind, c.label, endText(d, c.to.kind, c.to.id), c.to.kind, standingLabel(c.standing), c.argument, c.against, c.periodLabel, groundsText(d, c), ORIGIN_LABEL[c.origin]]),
);

const foundationTitles = (d: ProjectData, ids?: string[]): string => (ids ?? []).map((i) => d.foundations.find((f) => f.id === i)?.title).filter(Boolean).join('; ');

/** One row for each piece of evidence and each answer. Later columns are added at the end, so that older scripts keep working. */
export const casesCsv = (d: ProjectData): string => toCsv(
  ['case', 'question', 'evidence', 'evidence_kind', 'answer', 'recorded_judgement', 'your_judgement', 'reasoning', 'references', ...(d.foundations.length ? ['rests_on'] : [])],
  d.cases.flatMap((c) => c.evidence.flatMap((e) => c.hypotheses.map((h) => [c.title, c.question, e.text, evidenceKindLabel(e.kind), h.label, ratingLabel(ratingOf(e, h.id, false)), e.own?.[h.id] && ratingLabel(e.own[h.id]!), e.why, groundsText(d, e), ...(d.foundations.length ? [foundationTitles(d, e.restsOn)] : [])]))),
);

/** `periods` are the headings of the corpus index, in its order. */
export const findingsCsv = (d: ProjectData, periods: string[]): string => toCsv(
  ['finding', 'search', 'lemma_numbers', ...periods, 'reading', 'limits', 'references', 'weight', 'conditions', 'places_found', 'procedure'],
  d.findings.flatMap((f) => f.queries.map((q) => [f.title, q.label, q.all.map((g) => g.join(' or ')).join(' and '), ...periods.map((_, i) => q.counts[i] ?? 0), f.reading, f.limits, groundsText(d, f), f.weight && weightLabel(f.weight), scopeText(q.scope), q.hits?.reduce((a, b) => a + b, 0), f.procedure && [...f.procedure.steps, f.procedure.script].filter(Boolean).join(' | ')])),
);

/** What the arguments take for granted, with everything that rests on it. */
export const foundationsCsv = (d: ProjectData): string => toCsv(
  ['foundation', 'kind', 'statement', 'standing', 'alternatives', 'if_wrong', 'rests_on', 'evidence_resting_on_it', 'steps_resting_on_it', 'references', 'origin'],
  d.foundations.map((f) => { const uses = usesOf(d, f.id), say = (u: (typeof uses)[number], text: string) => `${u.case.title}: ${text}${u.indirect ? ' (indirectly)' : ''}`; return [f.title, foundationKindLabel(f.kind), f.statement, standingLabel(f.standing), f.alternatives.map((a) => a.text).join(' | '), f.ifWrong, foundationTitles(d, f.restsOn), uses.flatMap((u) => (u.evidence ? [say(u, u.evidence.text)] : [])).join(' | '), uses.flatMap((u) => (u.step ? [say(u, u.step.text)] : [])).join(' | '), groundsText(d, f), ORIGIN_LABEL[f.origin]]; }),
);

/** Every answer of every case followed down to passages, pages and searches. */
export const tracesCsv = (d: ProjectData): string => toCsv(TRACE_HEAD, d.cases.flatMap((c) => c.hypotheses.flatMap((h) => traceRows(d, c, h))));

function argumentMarkdown(c: ResearchCase, d: ProjectData): string[] {
  const letter = (i: number) => String.fromCharCode(65 + i), out: string[] = [];
  c.hypotheses.forEach((h, i) => {
    const a = h.argument;
    if (!a?.steps.length) return;
    const no = new Map(a.steps.map((s, k) => [s.id, k + 1]));
    out.push(`**The argument for ${letter(i)}. ${h.label}**`, '');
    for (const s of a.steps) {
      const from = s.from.map((x) => no.get(x)).filter(Boolean).join(', '), ev = s.evidenceIds.map((x) => c.evidence.find((e) => e.id === x)?.text).filter(Boolean).map((t) => `“${t}”`).join('; ');
      out.push(`${no.get(s.id)}. ${s.text} *${s.strength ? `${strengthLabel(s.strength)}${from ? `, from ${from}` : ''}` : s.standing ? standingLabel(s.standing) : 'Not graded'}.*${ev ? ` Evidence: ${ev}.` : ''}${s.restsOn.length ? ` Rests on: ${foundationTitles(d, s.restsOn)}.` : ''}${inBrackets(groundsText(d, s))}`);
    }
    out.push('', ...a.objections.map((o) => `- Objection${o.against ? ` to step ${no.get(o.against)}` : ''}: ${o.text}${o.reply ? ` *Reply:* ${o.reply}` : ''}${inBrackets(groundsText(d, o))}`), ...a.weaknesses.map((w) => `- Unresolved: ${w}`), '');
  });
  return out;
}

function caseMarkdown(c: ResearchCase, d: ProjectData): string[] {
  const letter = (i: number) => String.fromCharCode(65 + i), out = [`### ${c.title}`, '', `*${c.question}*`, '', c.background, '', '**Rival answers**', ''];
  c.hypotheses.forEach((h, i) => out.push(`- **${letter(i)}. ${h.label}.** ${h.summary}${h.heldBy ? ` ${h.heldBy}` : ''}${inBrackets(groundsText(d, h))}`));
  out.push('', `| Evidence | ${c.hypotheses.map((_, i) => letter(i)).join(' | ')} |`, `|---|${c.hypotheses.map(() => '---').join('|')}|`);
  for (const e of c.evidence) out.push(`| ${cellMd(e.text)}${e.why ? ` ${cellMd(e.why)}` : ''} [${evidenceKindLabel(e.kind).toLowerCase()}]${cellMd(inBrackets(groundsText(d, e)))}${e.restsOn?.length ? ` *Rests on: ${cellMd(foundationTitles(d, e.restsOn))}.*` : ''} | ${c.hypotheses.map((h) => { const mine = e.own?.[h.id]; return `${ratingLabel(ratingOf(e, h.id, false))}${mine ? ` (you: ${ratingLabel(mine).toLowerCase()})` : ''}`; }).join(' | ')} |`);
  out.push(`| **Against / in favour** | ${c.hypotheses.map((h) => { const t = tally(c, h.id, false); return `${t.against} / ${t.favours}`; }).join(' | ')} |`, '', ...argumentMarkdown(c, d));
  if (c.history.length) out.push('**How the answer has changed**', '', ...[...c.history].sort((a, b) => a.year - b.year).map((s) => `- ${s.yearLabel ?? formatYear(s.year)}, ${causeLabel(s.cause).toLowerCase()}: **${s.view}** ${s.why}${inBrackets(groundsText(d, s))}`), '');
  if (c.assessment) out.push('**Where the question stands**', '', c.assessment, '');
  for (const [title, list] of [['Unresolved', c.unresolved], ['What would decide it', c.decisive], ['Could not be consulted', c.inaccessible], ['Steps', c.steps.map((s) => `${s.done ? '(done) ' : ''}${s.text}`)]] as const) if (list.length) out.push(`**${title}**`, '', ...list.map((x) => `- ${x}`), '');
  if (c.conclusion) out.push('**Your conclusion**', '', c.conclusion, '');
  return out;
}

function tableMarkdown(t: ComparisonTable, d: ProjectData): string[] {
  const cell = (u: string, a: string) => { const c = t.cells.find((x) => x.unitId === u && x.aspectId === a); return c ? cellMd(`${c.text}${c.standing ? ` [${standingLabel(c.standing).toLowerCase()}]` : ''}${inBrackets(groundsText(d, c))}`) : '—'; };
  return [`### ${t.title}`, '', `*${t.question}*`, '', `| | ${t.units.map((u) => cellMd(u.label)).join(' | ')} |`, `|---|${t.units.map(() => '---').join('|')}|`, ...t.aspects.map((a) => `| **${cellMd(a.label)}** | ${t.units.map((u) => cell(u.id, a.id)).join(' | ')} |`), '', t.reading, '', `*Limits.* ${t.limits}`, ''];
}

export interface ReportOptions { cases: boolean; findings: boolean; connections: boolean; tables: boolean; sources: boolean; names: boolean; questions: boolean; claims: boolean; relations: boolean; controversies: boolean; concepts: boolean; gaps: boolean; notes: boolean; bibliography: boolean; onlyVerified: boolean }
export const DEFAULT_REPORT: ReportOptions = { cases: true, findings: true, connections: true, tables: true, sources: true, names: true, questions: true, claims: true, relations: true, controversies: true, concepts: true, gaps: true, notes: true, bibliography: true, onlyVerified: false };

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
  if (o.cases && d.cases.length) out.push('## Case studies', '', ...d.cases.flatMap((c) => caseMarkdown(c, d)));
  if (o.cases && d.foundations.length) out.push('## What the arguments rest on', '', ...d.foundations.map((f) => { const uses = usesOf(d, f.id), n = uses.filter((u) => u.evidence).length, m = uses.length - n; return `- **${f.title}** (${foundationKindLabel(f.kind).toLowerCase()}, ${standingLabel(f.standing).toLowerCase()}). ${f.statement}${f.alternatives.length ? ` *Otherwise:* ${f.alternatives.map((a) => a.text).join(' ')}` : ''} *If wrong:* ${f.ifWrong} ${n} pieces of evidence and ${m} steps rest on it.${inBrackets(groundsText(d, f))}`; }), '');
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
      if (c.sourceRefs?.length) out.push(`- Primary sources: ${c.sourceRefs.map((r) => refText(d.ancientSources.find((s) => s.id === r.sourceId), r.passageId)).join('; ')}`);
      for (const e of c.evidence) out.push(`- ${e.stance === 'for' ? 'Evidence' : 'Counter-evidence'}${e.kind ? ` (${evidenceKindLabel(e.kind).toLowerCase()})` : ''}: ${e.text}${machineNote(e.origin)}`);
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
  if (o.sources && d.ancientSources.length) out.push('## Primary sources', '', ...d.ancientSources.flatMap((s) => sourceMarkdown(s, d)));
  if (o.names && d.names.length) out.push('## Names', '', ...d.names.map((n) => `- **${n.name}**${n.transliteration ? ` (*${n.transliteration}*)` : ''}, ${nameKindLabel(n.kind).toLowerCase()}${formatPeriod(n.start, n.end, n.dateLabel) ? `, ${formatPeriod(n.start, n.end, n.dateLabel)}` : ''}. ${n.description}${n.roles.length ? ` ${n.roles.map((r) => `${r.periodLabel}: ${r.role} [${evidenceKindLabel(r.basis).toLowerCase()}]`).join('; ')}.` : ''}`), '');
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
  if (o.connections && d.connections.length) out.push('## Connections and how they are known', '', ...d.connections.map((c) => `- **${standingLabel(c.standing)}.** ${endText(d, c.from.kind, c.from.id)} – ${c.label} – ${endText(d, c.to.kind, c.to.id)}${c.periodLabel ? ` (${c.periodLabel})` : ''}. ${c.argument}${c.against ? ` *Against it, or limiting it:* ${c.against}` : ''}${inBrackets(groundsText(d, c))}`), '');
  if (o.tables && d.tables.length) out.push('## Comparisons', '', ...d.tables.flatMap((t) => tableMarkdown(t, d)));
  if (o.findings && d.findings.length) {
    out.push('## Findings in the Egyptian corpus', '', 'Counts are numbers of texts in the ORAEC edition of the corpus of the Thesaurus Linguae Aegyptiae (CC BY-SA 4.0).', '');
    for (const f of d.findings) {
      out.push(`### ${f.title}`, '', ...(f.weight ? [`${weightLabel(f.weight)}.`, ''] : []), `*${f.question}*`, '', ...f.queries.map((q) => `- ${q.label}: ${q.counts.reduce((a, b) => a + b, 0)} texts (lemma ${q.all.map((g) => g.join(' or ')).join(' with ')}${q.scope ? `; ${scopeText(q.scope)}` : ''})`), '');
      if (f.table) out.push(`| | ${f.table.columns.map(cellMd).join(' | ')} |`, `|---|${f.table.columns.map(() => '---').join('|')}|`, ...f.table.rows.map((r) => `| ${cellMd(r.label)} | ${r.cells.map(cellMd).join(' | ')} |`), '', `*${f.table.method}*`, '');
      out.push(f.reading, '', ...(f.procedure ? [`*Procedure.* ${f.procedure.steps.map((x, i) => `(${i + 1}) ${x}`).join(' ')} Covers: ${f.procedure.coverage}${f.procedure.script ? ` Repeat with ${f.procedure.script}.` : ''}`, ''] : []), `*Limits.* ${f.limits}`, '', ...(f.known ? [`*Known before.* ${f.known}`, ''] : []), ...(groundsText(d, f) ? [`Grounds: ${groundsText(d, f)}`, ''] : []));
    }
  }
  if (o.gaps) {
    const kept = d.gaps.filter((g) => g.status === 'pursuing');
    if (kept.length) out.push('## Research gaps under pursuit', '', 'These prompts describe the records in this project. None is evidence of originality.', '', ...kept.flatMap((g) => [`### ${g.title}`, '', ...(g.state ? [`*${gapStateLabel(g.state)}.*`, ''] : []), g.reasoning, '', ...(g.known ? [`*Known already.* ${g.known}`, ''] : []), `*Limitations.* ${g.limitations}`, '', `*Next step.* ${g.nextStep}`, ...(g.comment ? ['', g.comment] : []), '']));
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
