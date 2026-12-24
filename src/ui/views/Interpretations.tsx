import { useMemo } from 'react';
import type { Claim, EvidenceKind, ProjectData, Relation } from '../../domain/types';
import { relationTerm, eventKindLabel } from '../../domain/vocab';
import { claimHolder, shortCitation } from '../../domain/citation';
import { formatYear, publicationYearLabel } from '../../domain/dates';
import { groupBy, plural } from '../../domain/util';
import { evidenceProfile, openCruxes, subjects, subjectTimeline, traceClaim, type DiscoveryRef, type Entry, type Step, type Subject, type SubjectKind, type Tally } from '../../analysis/interpretations';
import { useData, useIndex } from '../state';
import { href } from '../router';
import { CiteLink, Empty, PageHeader, RelationMark, StatusTag } from '../components/basics';
import { KindTag } from '../components/ancient';
import { CruxCard } from './Sources';

const KIND_LABEL: Record<SubjectKind, string> = { source: 'Primary sources', name: 'Names', concept: 'Concepts', controversy: 'Controversies' };
const VIEW_OF = { source: 'sources', name: 'names', concept: 'concepts', controversy: 'controversies' } as const;

/** How readings of one source, name or idea followed on each other. An id may name a subject or a single claim. */
export function Interpretations({ id }: { id?: string }) {
  const data = useData();
  const list = useMemo(() => subjects(data), [data]);
  if (!id) return <List list={list} data={data} />;
  if (data.claims.some((c) => c.id === id)) return <ClaimTrace id={id} />;
  const subject = list.find((s) => s.id === id);
  return subject ? <SubjectView s={subject} /> : <div className="view"><Empty title="Nothing has been recorded about this yet" actions={<a className="btn" href={href('interpretations')}>All subjects</a>}>Link a claim to it, and the history of its interpretation starts here.</Empty></div>;
}

function List({ list, data }: { list: Subject[]; data: ProjectData }) {
  const cruxes = openCruxes(data);
  return <div className="view">
    <PageHeader title="Interpretations" lead="How a reading of one source, name or idea began, who took it up or rejected it, and what discoveries came in between." />
    {!list.length && <Empty title="No subject has claims yet">Give claims a concept, or link them to a primary source. Each one then gets a history here.</Empty>}
    {[...groupBy(list, (s) => s.kind)].map(([kind, of]) => <section key={kind} className="block"><h2>{KIND_LABEL[kind]}</h2><ul className="open-list">{of.map((s) => <li key={s.id}><a href={href('interpretations', s.id)}>{s.title}</a><span className="dim">{plural(s.publications, 'publication')}, {plural(s.claims.length, 'claim')}</span></li>)}</ul></section>)}
    {cruxes.length > 0 && <section className="block"><h2>Open disputes over readings</h2>{cruxes.map(({ source, passage, crux }) => <CruxCard key={crux.id} c={crux} where={<a href={href('sources', source.id)}>{source.title}, {passage.label}</a>} />)}</section>}
  </div>;
}

function Profile({ claims }: { claims: Claim[] }) {
  const p = evidenceProfile(claims);
  const shown = (Object.entries(p) as [EvidenceKind | 'unclassified', number][]).filter(([, n]) => n);
  return shown.length ? <p className="meta">{shown.map(([k, n]) => <span key={k}>{k === 'unclassified' ? 'Unclassified' : <KindTag kind={k} />} {n}</span>)}</p> : <p className="dim">No evidence is recorded for these claims.</p>;
}

function SubjectView({ s }: { s: Subject }) {
  const data = useData();
  const entries = subjectTimeline(data, s);
  const cruxes = openCruxes(data).filter((c) => c.source.id === s.id);
  return <div className="view">
    <PageHeader back={{ href: href('interpretations'), label: 'Interpretations' }} title={s.title} lead={`${plural(s.publications, 'publication')} in order of date, with the discoveries recorded between them.`} actions={<a className="btn" href={href(VIEW_OF[s.kind], s.id)}>Open the record</a>} />
    <section className="block"><h2>Evidence cited</h2><Profile claims={s.claims} /></section>
    <section className="block"><h2>History</h2><ol className="events events-wide">{entries.map((e) => <EntryRow key={e.kind === 'event' ? e.ref.event.id : e.pub.id} e={e} />)}</ol>
      <p className="hint">Only relations recorded in this project are shown. Two works without a link may still be connected.</p></section>
    {cruxes.length > 0 && <section className="block"><h2>Open disputes over readings</h2>{cruxes.map(({ passage, crux }) => <CruxCard key={crux.id} c={crux} where={<span>{passage.label}</span>} />)}</section>}
  </div>;
}

const EventText = ({ r }: { r: DiscoveryRef }) => <><p><strong>{r.event.label}</strong></p>{r.event.note && <p className="hint">{r.event.note}</p>}<p className="meta"><span>{eventKindLabel(r.event.kind)}</span><a href={href('sources', r.source.id)}>{r.source.title}</a></p></>;

function EntryRow({ e }: { e: Entry }) {
  if (e.kind === 'event') return <li className="event-find"><span className="yr">{formatYear(e.at)}</span><div><EventText r={e.ref} />{e.prompted.length > 0 && <p className="hint">Prompted {plural(e.prompted.length, 'recorded response')}.</p>}</div></li>;
  return <li><span className="yr">{publicationYearLabel(e.pub).replace(/ \(.*\)$/, '')}</span><div>
    <p><a href={href('library', e.pub.id)}>{shortCitation(e.pub)}</a> <cite className="dim">{e.pub.title}</cite></p>
    {e.claims.map(({ claim, responses }) => <div key={claim.id} className="entry-claim"><p><a href={href('interpretations', claim.id)}>{claim.normalized}</a></p>
      <p className="meta"><StatusTag status={claim.status} />{[...new Set(claim.evidence.map((x) => x.kind))].map((k) => k && <KindTag key={k} kind={k} />)}</p>
      {responses.map(({ relation }) => <Response key={relation.id} r={relation} focus={claim.id} />)}</div>)}
  </div></li>;
}

function Response({ r, focus }: { r: Relation; focus: string }) {
  const { claims } = useIndex();
  const other = claims.get(r.from === focus ? r.to : r.from);
  if (!other) return null;
  const term = relationTerm(r.type);
  return <p className="response"><RelationMark relation={r} /> <span>{r.from === focus ? term.label : term.inverse} <CiteLink claim={other} short />{r.basis === 'inferred' && <span className="dim"> (inferred)</span>}{r.rationale && <span className="hint-line">{r.rationale}</span>}</span></p>;
}

const say = (t: Tally) => [t.support && `${t.support} in support`, t.revision && `${t.revision} revising`, t.opposition && `${t.opposition} opposed`].filter(Boolean).join(', ') || 'none recorded';

function ClaimTrace({ id }: { id: string }) {
  const data = useData();
  const { pubs, claims } = useIndex();
  const t = useMemo(() => traceClaim(data, id), [data, id])!;
  const c = t.claim, pub = pubs.get(c.publicationId);
  const steps = (list: Step[], none: string) => (list.length ? <ol className="events events-wide">{list.map((s) => { const p = pubs.get(s.claim.publicationId), term = relationTerm(s.relation.type), via = claims.get(s.via); const forward = s.relation.from === s.claim.id;
    return <li key={s.claim.id}><span className="yr">{p ? publicationYearLabel(p).replace(/ \(.*\)$/, '') : ''}</span><div><p><a href={href('interpretations', s.claim.id)}>{s.claim.normalized}</a></p>
      <p className="response"><RelationMark relation={s.relation} /> <span>{claimHolder(s.claim, p)} {(forward ? term.label : term.inverse).toLowerCase()} {s.depth === 1 ? 'this claim' : via && <CiteLink claim={via} short />}{s.relation.basis === 'inferred' && <span className="dim"> (inferred)</span>}<span className="hint-line">{s.relation.rationale}</span></span></p></div></li>; })}</ol> : <p className="dim">{none}</p>);
  return <div className="view">
    <PageHeader back={{ href: href('interpretations'), label: 'Interpretations' }} title={c.normalized} lead={`${claimHolder(c, pub)}${pub ? `, ${publicationYearLabel(pub)}` : ''}`} actions={<><a className="btn" href={href('claims', c.id)}>Open the claim</a><a className="btn" href={href('genealogy', c.id)}>Show in genealogy</a></>} />
    <section className="block"><h2>Where it came from</h2>{steps(t.earlier, 'No earlier claim is recorded as its source. In this project the interpretation begins here, which does not mean that it was new.')}</section>
    <section className="block"><h2>What later scholars did with it</h2><p>Direct responses: {say(t.tally)}.</p>{steps(t.later, 'No later response is recorded.')}</section>
    {t.turns.length > 0 && <section className="block"><h2>Did new evidence change the debate?</h2>
      <p className="hint">Responses recorded before and after each later find, publication or date. A change in the numbers is a prompt to read further, not proof that the find caused it.</p>
      <ol className="events events-wide">{t.turns.map((x) => <li key={x.ref.event.id} className="event-find"><span className="yr">{formatYear(x.ref.event.year)}</span><div><EventText r={x.ref} /><p>Before: {say(x.before)}. After: {say(x.after)}.</p>
        {x.prompted.length ? x.prompted.map((r) => <p key={r.id} className="response"><RelationMark relation={r} /> <span><strong>Recorded as its cause.</strong> <CiteLink claim={claims.get(r.from)!} short /> {relationTerm(r.type).label.toLowerCase()} <CiteLink claim={claims.get(r.to)!} short /></span></p>) : <p className="dim">No recorded relation says that this event prompted a response.</p>}</div></li>)}</ol></section>}
    {t.resemblances.length > 0 && <section className="block"><h2>Similar claims without a known link</h2><ul>{t.resemblances.map(({ relation, claim }) => <li key={relation.id}><CiteLink claim={claim} short />: {claim.normalized}</li>)}</ul></section>}
  </div>;
}
