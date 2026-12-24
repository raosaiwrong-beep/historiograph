import { useMemo, useState, type ReactNode } from 'react';
import type { AncientSource, Claim, Crux, Proposal, SourceEvent, SourcePassage, SourceWord, TextVersion } from '../../domain/types';
import { categoryLabel, CERTAINTIES, cruxKindLabel, EVIDENCE_KINDS, eventKindLabel, LANGUAGE_TOPICS, SOURCE_CATEGORIES, versionKindLabel } from '../../domain/vocab';
import { formatYear } from '../../domain/dates';
import { groupBy, matchesQuery, plural } from '../../domain/util';
import { compareWordings, type Piece } from '../../analysis/wordDiff';
import { useAct, useData, useIndex, useStore } from '../state';
import { go, href } from '../router';
import { Button, ClaimLine, Confirm, Empty, PageHeader, Switch } from '../components/basics';
import { Cite, dateOf, Glyphs, KindTag, OutLinks, sourceLinks, Translit } from '../components/ancient';
import { CruxEditor, EventEditor, PassageEditor, ProposalEditor, SourceEditor } from '../components/SourceEditors';
import { ConnectionsOf, Grounds } from '../components/research';
import { OraecImport } from '../components/OraecImport';
import type { Change } from '../../storage/store';

const about = (claims: Claim[], id: string) => claims.filter((c) => c.sourceRefs?.some((r) => r.sourceId === id));
const crises = (s: AncientSource) => s.passages.flatMap((p) => p.cruxes.filter((c) => !c.settled));

export function Sources({ id }: { id?: string }) {
  const data = useData();
  const [dialog, setDialog] = useState<'add' | 'oraec' | null>(null);
  const [f, setF] = useState({ query: '', category: '', evidence: '' });
  const current = data.ancientSources.find((s) => s.id === id);
  if (id) return current ? <SourceView key={current.id} s={current} /> : <div className="view"><Empty title="This source no longer exists" actions={<a className="btn" href={href('sources')}>All primary sources</a>} /></div>;
  const list = data.ancientSources.filter((s) => (!f.category || s.category === f.category) && (!f.evidence || s.evidence.includes(f.evidence as AncientSource['evidence'][number]))
    && matchesQuery(f.query, s.title, ...s.aliases, s.siglum, s.findspot, s.description, s.dateLabel, ...s.passages.flatMap((p) => p.versions.map((v) => v.text))))
    .sort((a, b) => (a.dateNotBefore ?? 99999) - (b.dateNotBefore ?? 99999) || a.title.localeCompare(b.title));
  const present = SOURCE_CATEGORIES.filter((c) => data.ancientSources.some((s) => s.category === c.value));
  const oraec = data.project.modules?.includes('egyptology');
  return (
    <div className="view">
      <PageHeader title="Primary sources" lead="Papyri, inscriptions, objects and sites themselves, apart from the modern works that discuss them." actions={<>{oraec && <Button onClick={() => setDialog('oraec')}>Import from ORAEC</Button>}<Button kind="primary" onClick={() => setDialog('add')}>Add source</Button></>} />
      {data.ancientSources.length > 0 ? <>
        <div className="filters filters-row">
          <input type="search" aria-label="Search primary sources" placeholder="Search names, places and texts" value={f.query} onChange={(e) => setF({ ...f, query: e.target.value })} />
          <select aria-label="Kind of source" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}><option value="">Any kind</option>{present.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}</select>
          <select aria-label="Evidence it offers" value={f.evidence} onChange={(e) => setF({ ...f, evidence: e.target.value })}><option value="">Any evidence</option>{EVIDENCE_KINDS.filter((k) => k.value !== 'interpretation').map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}</select>
        </div>
        <p className="count" role="status">{plural(list.length, 'source')}</p>
        <ul className="index">{list.map((s) => { const n = about(data.claims, s.id).length, open = crises(s).length; return <li key={s.id}><a href={href('sources', s.id)}><span className="index-title">{s.title}</span>{s.description && <span className="index-text">{s.description.split('\n')[0]}</span>}
          <span className="meta"><span>{categoryLabel(s.category)}</span>{dateOf(s) && <span>{dateOf(s)}</span>}<span>{plural(s.passages.length, 'passage')}</span><span>{plural(n, 'claim')}</span>{open > 0 && <span>{plural(open, 'disputed place')}</span>}</span></a></li>; })}</ul>
      </> : <Empty title="No primary sources yet" actions={<Button onClick={() => setDialog('add')}>Add source</Button>}>Add a papyrus, an inscription, an object or a site. You can then set transliterations and translations side by side, record disputed readings, and see every publication that argues from it.</Empty>}
      {dialog === 'add' && <SourceEditor onClose={() => setDialog(null)} onSaved={(s) => go('sources', s.id)} />}
      {dialog === 'oraec' && <OraecImport onClose={() => setDialog(null)} />}
    </div>
  );
}

type Open = { what: 'edit' | 'delete' } | { what: 'event'; event?: SourceEvent } | { what: 'passage'; passage?: SourcePassage } | { what: 'crux'; passage: SourcePassage; crux?: Crux } | { what: 'proposal'; proposal?: Proposal } | null;

function SourceView({ s }: { s: AncientSource }) {
  const data = useData();
  const store = useStore();
  const act = useAct();
  const { pubs } = useIndex();
  const [dialog, setDialog] = useState<Open>(null);
  const [layout, setLayout] = useState<'parallel' | 'compare'>('parallel');
  const [limit, setLimit] = useState(30);
  const claims = about(data.claims, s.id);
  const close = () => setDialog(null);
  const save = (patch: Partial<AncientSource>, done: string, more: Change[] = []) => { void act(() => store.commit([{ op: 'put', in: 'ancientSources', value: { ...s, ...patch, updatedAt: new Date().toISOString() } }, ...more]), done).then((ok) => { if (ok) close(); }); };
  const upsert = <T extends { id: string }>(list: T[], v: T): T[] => (list.some((x) => x.id === v.id) ? list.map((x) => (x.id === v.id ? v : x)) : [...list, v]);
  const removePassage = (p: SourcePassage) => save({ passages: s.passages.filter((x) => x.id !== p.id) }, 'Passage deleted.',
    claims.filter((c) => c.sourceRefs!.some((r) => r.passageId === p.id)).map((c): Change => ({ op: 'put', in: 'claims', value: { ...c, sourceRefs: c.sourceRefs!.map((r) => (r.passageId === p.id ? { sourceId: r.sourceId } : r)) } })));
  const removeEvent = (e: SourceEvent) => save({ events: s.events.filter((x) => x.id !== e.id) }, 'Event deleted.', data.relations.filter((r) => r.promptedBy?.eventId === e.id).map((r): Change => ({ op: 'put', in: 'relations', value: { ...r, promptedBy: undefined } })));
  const facts: [string, ReactNode][] = [
    ['Kind', categoryLabel(s.category)], ['Evidence', s.evidence.length ? s.evidence.map((e) => <KindTag key={e} kind={e} />) : null], ['Date', dateOf(s)], ['Dynasty', s.dynasty && (data.project.modules?.includes('egyptology') ? <a href={href('reigns', s.dynasty)}>{s.dynasty}</a> : s.dynasty)], ['Reign', s.reign], ['Number', s.siglum], ['Language', [s.language, s.script].filter(Boolean).join(', ')],
    ['Genre', s.genre], ['Findspot', s.findspot], ['Now in', s.holding], ['Also called', s.aliases.join('; ')], ['Databases', sourceLinks(s.ids).length ? <OutLinks links={sourceLinks(s.ids)} /> : null],
  ];
  const names = data.names.filter((n) => n.sourceIds.includes(s.id) || n.roles.some((r) => r.sourceId === s.id));
  const several = s.passages.some((p) => rivals(p.versions).length > 1);
  return (
    <div className="view view-wide">
      <PageHeader back={{ href: href('sources'), label: 'Primary sources' }} title={s.title} actions={<><Button onClick={() => setDialog({ what: 'edit' })}>Edit</Button>{claims.length > 0 && <a className="btn" href={href('interpretations', s.id)}>Trace interpretations</a>}</>} />
      {s.description && s.description.split('\n').map((l, i) => <p key={i} className="description">{l}</p>)}
      <dl className="facts">{facts.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      {s.provenance && <p className="hint">{s.provenance}</p>}

      <section className="block"><div className="block-head"><h2>Date and attribution</h2><Button small onClick={() => setDialog({ what: 'proposal' })}>Add a proposal</Button></div>
        {s.proposals?.length ? <><p className="hint">Rival proposals stand side by side. The one the record follows is marked. The others are not wrong because of that.</p><ul className="proposals">{s.proposals.map((p) => <li key={p.id}><p><strong>{p.text}</strong>{p.proposedBy && ` (${p.proposedBy})`}{p.argument && <>. {p.argument}</>}</p><p className="meta"><span>{p.kind === 'date' ? 'Date' : 'Attribution'}</span>{p.kind === 'date' && (p.notBefore != null || p.notAfter != null) && <span>{dateOf({ dateNotBefore: p.notBefore ?? p.notAfter, dateNotAfter: p.notAfter ?? p.notBefore })}</span>}<span>{CERTAINTIES.find((x) => x.value === p.certainty)?.label}</span>{p.followed && <strong>Followed here</strong>}<Button kind="quiet" aria-label={`Edit proposal: ${p.text}`} onClick={() => setDialog({ what: 'proposal', proposal: p })}>Edit</Button></p><Grounds refs={p.refs} /></li>)}</ul></>
          : <p className="dim">No rival date or attribution is recorded.</p>}
      </section>

      <section className="block"><div className="block-head"><h2>Text</h2><div className="actions">{several && <Switch label="Layout of the text" value={layout} onChange={setLayout} options={[{ value: 'parallel', label: 'In parallel' }, { value: 'compare', label: 'Compare versions' }]} />}<Button small onClick={() => setDialog({ what: 'passage' })}>Add passage</Button></div></div>
        {!s.passages.length && <p className="dim">No passage is recorded.</p>}
        {layout === 'compare' && several ? <Compare s={s} /> : s.passages.slice(0, limit).map((p) => <Passage key={p.id} p={p} claims={claims.filter((c) => c.sourceRefs!.some((r) => r.passageId === p.id))} onEdit={() => setDialog({ what: 'passage', passage: p })} onCrux={(crux) => setDialog({ what: 'crux', passage: p, crux })} />)}
        {layout === 'parallel' && s.passages.length > limit && <p><Button onClick={() => setLimit(limit + 60)}>Show more of {s.passages.length} passages</Button></p>}
      </section>

      <section className="block"><div className="block-head"><h2>How it became known</h2><Button small onClick={() => setDialog({ what: 'event' })}>Add event</Button></div>
        {s.events.length ? <ol className="events">{[...s.events].sort((a, b) => a.year - b.year).map((e) => <li key={e.id}><span className="yr">{formatYear(e.year)}</span><div><p>{e.label}</p>{e.note && <p className="hint">{e.note}</p>}<p className="meta"><span>{eventKindLabel(e.kind)}</span><Cite publicationId={e.publicationId} locator={e.locator} /><Button kind="quiet" aria-label={`Edit event: ${e.label}`} onClick={() => setDialog({ what: 'event', event: e })}>Edit</Button></p></div></li>)}</ol> : <p className="dim">No find, publication or new reading is recorded.</p>}
      </section>

      <section className="block"><h2>Publications that argue from it</h2>
        {claims.length ? <Discussions claims={claims} source={s} /> : <p className="dim">No claim points to this source yet. Open a claim, choose Edit, and link the source.</p>}
      </section>
      <ConnectionsOf id={s.id} />
      {names.length > 0 && <section className="block"><h2>Names</h2><p>{names.map((n, i) => <span key={n.id}>{i > 0 && ', '}<a href={href('names', n.id)}>{n.name}</a></span>)}</p></section>}
      <p><Button kind="danger" onClick={() => setDialog({ what: 'delete' })}>Delete source</Button></p>

      {dialog?.what === 'edit' && <SourceEditor source={s} onClose={close} />}
      {dialog?.what === 'event' && <EventEditor event={dialog.event} onClose={close} onSave={(e) => save({ events: upsert(s.events, e) }, 'Event saved.')} onDelete={dialog.event && (() => removeEvent(dialog.event!))} />}
      {dialog?.what === 'passage' && <PassageEditor passage={dialog.passage} onClose={close} onSave={(p) => save({ passages: upsert(s.passages, p) }, 'Passage saved.')} onDelete={dialog.passage && (() => removePassage(dialog.passage!))} />}
      {dialog?.what === 'proposal' && <ProposalEditor proposal={dialog.proposal} onClose={close} onSave={(p) => save({ proposals: upsert(s.proposals ?? [], p).map((x) => (p.followed && x.id !== p.id && x.kind === p.kind ? { ...x, followed: undefined } : x)) }, 'Proposal saved.')} onDelete={dialog.proposal && (() => save({ proposals: s.proposals!.filter((x) => x.id !== dialog.proposal!.id) }, 'Proposal deleted.'))} />}
      {dialog?.what === 'crux' && <CruxEditor crux={dialog.crux} onClose={close} onSave={(c) => save({ passages: s.passages.map((p) => (p.id === dialog.passage.id ? { ...p, cruxes: upsert(p.cruxes, c) } : p)) }, 'Disputed place saved.')}
        onDelete={dialog.crux && (() => save({ passages: s.passages.map((p) => (p.id === dialog.passage.id ? { ...p, cruxes: p.cruxes.filter((c) => c.id !== dialog.crux!.id) } : p)) }, 'Disputed place deleted.'))} />}
      {dialog?.what === 'delete' && <Confirm title={`Delete “${s.title}”?`} action="Delete source" onClose={close} onConfirm={() => { void act(() => store.removeAncientSource(s.id), 'Source deleted. The claims are kept.'); go('sources'); }}><p>Its passages, versions and disputed places are deleted with it. Claims stay, without the link to this source.</p></Confirm>}
    </div>
  );

  function Discussions({ claims: list }: { claims: Claim[]; source: AncientSource }) {
    const rows = [...groupBy(list, (c) => c.publicationId)].sort((a, b) => (pubs.get(a[0])?.year ?? 9999) - (pubs.get(b[0])?.year ?? 9999));
    return <div className="claim-list">{rows.flatMap(([, cs]) => cs.map((c) => { const p = c.sourceRefs!.find((r) => r.sourceId === s.id)?.passageId; const label = p && s.passages.find((x) => x.id === p)?.label; const kinds = [...new Set(c.evidence.map((e) => e.kind).filter((k) => !!k))];
      return <ClaimLine key={c.id} claim={c} pub={pubs.get(c.publicationId)} note={<>{label && <span>On {label}</span>}{kinds.map((k) => <KindTag key={k} kind={k!} />)}</>} />; }))}</div>;
  }
}

const Body = ({ v }: { v: TextVersion }) => (v.kind === 'transliteration' ? <p><Translit>{v.text}</Translit></p> : <p className="source-type">{v.text}</p>);
const Credit = ({ v }: { v: TextVersion }) => <p className="hint">{v.credit}{v.publicationId && <>. <Cite publicationId={v.publicationId} locator={v.locator} /></>}{!v.publicationId && v.locator ? `, ${v.locator}` : ''}{v.licence && `. ${v.licence}`}</p>;

function Passage({ p, claims, onEdit, onCrux }: { p: SourcePassage; claims: Claim[]; onEdit: () => void; onCrux: (c?: Crux) => void }) {
  const { pubs } = useIndex();
  const count = Math.min(3, Math.max(1, p.versions.length));
  return <article className="passage" aria-label={`Passage ${p.label}`}>
    <div className="block-head"><h3>{p.label}</h3><span className="meta"><Button kind="quiet" aria-label={`Edit passage ${p.label}`} onClick={onEdit}>Edit</Button><Button kind="quiet" aria-label={`Record a disputed place in ${p.label}`} onClick={() => onCrux()}>Record a disputed place</Button></span></div>
    {p.signs && <p><Glyphs big>{p.signs}</Glyphs></p>}
    {p.encoding && <p className="hint code">{p.encoding}</p>}
    {p.versions.length > 0 && <div className={`parallel parallel-${count}`}>{p.versions.map((v) => <div key={v.id}><h4>{versionKindLabel(v.kind)}{v.language && v.kind !== 'transliteration' ? `, ${v.language}` : ''}{v.style && `, ${v.style === 'literal' ? 'literal' : 'in context'}`}</h4><Body v={v} /><Credit v={v} /></div>)}</div>}
    {!!p.words?.length && <Words words={p.words} />}
    {!!p.language?.length && <div className="commentary"><h4>Language</h4><ul className="plain">{p.language.map((n) => <li key={n.id}><span className="kind">{LANGUAGE_TOPICS.find((t) => t.value === n.topic)?.label}</span> {n.at && <><Translit>{n.at}</Translit>. </>}{n.text} <Cite publicationId={n.publicationId} locator={n.locator} /></li>)}</ul></div>}
    {p.commentary.length > 0 && <div className="commentary"><h4>Commentary</h4><ul className="plain">{p.commentary.map((c) => <li key={c.id}><KindTag kind={c.kind} /> {c.text} <Cite publicationId={c.publicationId} locator={c.locator} /></li>)}</ul></div>}
    {p.cruxes.map((c) => <CruxCard key={c.id} c={c} onEdit={() => onCrux(c)} />)}
    {claims.length > 0 && <p className="hint">Discussed in {claims.map((c, i) => <span key={c.id}>{i > 0 && '; '}<a href={href('claims', c.id)}>{pubs.get(c.publicationId)?.authors[0]?.family ?? 'Unknown'} {pubs.get(c.publicationId)?.year}</a></span>)}</p>}
  </article>;
}

const STATE = { restored: 'supplied by an editor', damaged: 'damaged', added: 'added by an editor' };
/** Each word with its dictionary form, so that a reader can see what is written, what is supplied, and what is analysis. */
function Words({ words }: { words: SourceWord[] }) {
  const data = useData(), search = !!data.project.modules?.includes('egyptology');
  const n = (s: SourceWord['state']) => words.filter((w) => w.state === s).length, lost = n('restored') + n('added');
  const note = [lost && `${lost} supplied by an editor`, n('damaged') && `${n('damaged')} damaged`].filter(Boolean).join(', ');
  return <details className="words"><summary>Word by word <span className="dim">{plural(words.length, 'word')}{note && `: ${note}`}</span></summary>
    <div className="matrix-wrap" tabIndex={0} role="region" aria-label="Analysis of each word"><table className="matrix word-table"><thead><tr><th scope="col">Written</th><th scope="col">Dictionary form</th><th scope="col">Meaning here, as in the corpus</th><th scope="col">Form</th></tr></thead>
      <tbody>{words.map((w, i) => <tr key={i} className={w.state && `word-${w.state}`}><th scope="row"><Translit>{w.w}</Translit>{w.state && <span className="hint-line">{STATE[w.state]}</span>}</th><td>{w.form && (search && w.lemma ? <a href={href('corpus', `word.${w.lemma}`)}><Translit>{w.form}</Translit></a> : <Translit>{w.form}</Translit>)}</td><td>{w.gloss}</td><td>{[w.pos, w.verb].filter(Boolean).join(': ')}</td></tr>)}</tbody></table></div>
    <p className="hint">Analysis by the editors of the corpus, not by this project. {search && 'A dictionary form opens the search of the corpus for that word.'}</p></details>;
}

export function CruxCard({ c, onEdit, where }: { c: Crux; onEdit?: () => void; where?: ReactNode }) {
  return <div className="crux">
    <p className="meta"><strong>{cruxKindLabel(c.kind)}</strong><span>{c.settled ? 'Settled' : 'Open'}</span><span>{CERTAINTIES.find((x) => x.value === c.certainty)?.label}</span>{where}{onEdit && <Button kind="quiet" aria-label={`Edit disputed place ${c.at}`} onClick={onEdit}>Edit</Button>}</p>
    <p><span className="source-type">{c.at}</span>. {c.question}</p>
    <ol>{c.options.map((o) => <li key={o.id}><strong>{o.text}</strong>{o.proposedBy && ` (${o.proposedBy})`}{o.argument && <>. {o.argument}</>} <Cite publicationId={o.publicationId} locator={o.locator} />{o.claimId && <> <a href={href('claims', o.claimId)}>Claim</a></>}</li>)}</ol>
    {c.note && <p className="hint">{c.note}</p>}
  </div>;
}

const Marked = ({ pieces }: { pieces: Piece[] }) => <>{pieces.map((p, i) => (p.only ? <mark key={i} className="differs">{p.text}</mark> : <span key={i}>{p.text}</span>)).flatMap((x, i) => (i ? [' ', x] : [x]))}</>;

/** Sets two editions or translations of the whole text beside each other, passage by passage. */
/** Two excerpts by the same translator are one version, not two to compare. */
const keyOf = (v: TextVersion) => `${versionKindLabel(v.kind)}${v.language && v.kind !== 'transliteration' ? ` (${v.language})` : ''}: ${v.credit}`;
const rivals = (vs: TextVersion[]): TextVersion[] => { const t = vs.filter((v) => v.kind !== 'transliteration'), one = (l: TextVersion[]) => l.filter((v, i) => l.findIndex((x) => keyOf(x) === keyOf(v)) === i); return one(t).length > 1 ? one(t) : one(vs.filter((v) => v.kind === 'transliteration')); };

function Compare({ s }: { s: AncientSource }) {
  const labels = useMemo(() => [...groupBy(s.passages.flatMap((p) => p.versions), keyOf)].map(([label, vs]) => ({ label, n: vs.length })).sort((a, b) => b.n - a.n), [s]);
  const all = s.passages.map((p) => rivals(p.versions)).filter((v) => v.length > 1);
  // Start with two versions in one language, where a comparison of words means something.
  const best = all.map((v) => v.flatMap((x, i) => v.slice(i + 1).filter((y) => y.language === x.language).map((y) => [x, y])).at(0)).find(Boolean) ?? all[0]!;
  const [a, setA] = useState(keyOf(best[0]!));
  const [b, setB] = useState(keyOf(best[1]!));
  const rows = s.passages.map((p) => ({ p, x: p.versions.find((v) => keyOf(v) === a), y: p.versions.find((v) => keyOf(v) === b) })).filter((r) => r.x || r.y);
  const pick = (value: string, set: (v: string) => void, label: string) => <select aria-label={label} value={value} onChange={(e) => set(e.target.value)}>{labels.map((l) => <option key={l.label} value={l.label}>{l.label}</option>)}</select>;
  return <>
    <div className="filters filters-row">{pick(a, setA, 'First version')}{pick(b, setB, 'Second version')}</div>
    <p className="hint">Where both versions are in the same language, words that only one of them has are underlined. A different word is not always a different interpretation.</p>
    {rows.map(({ p, x, y }) => { const same = x && y && x.kind === y.kind && x.language === y.language, d = same ? compareWordings(x.text, y.text) : null; const cls = (v: TextVersion) => (v.kind === 'transliteration' ? 'translit' : 'source-type');
      return <article key={p.id} className="passage" aria-label={`Passage ${p.label}`}><h3>{p.label}</h3><div className="parallel parallel-2">{[x, y].map((v, i) => <div key={i}>{v ? <><p className={cls(v)}>{d ? <Marked pieces={i ? d.b : d.a} /> : v.text}</p><Credit v={v} /></> : <p className="dim">Not in this version.</p>}</div>)}</div></article>; })}
  </>;
}
