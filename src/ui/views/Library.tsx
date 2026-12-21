import { useMemo, useState } from 'react';
import type { Publication, SourceMeta } from '../../domain/types';
import { authorsShort, fullReference } from '../../domain/citation';
import { publicationYearLabel } from '../../domain/dates';
import { matchesQuery, newId, now, plural } from '../../domain/util';
import { publicationTypeLabel } from '../../domain/vocab';
import { placeFor } from '../../domain/rules';
import { findCandidates, type Candidate } from '../../analysis/candidates';
import { joinPages, pageAt } from '../../analysis/quoteMatch';
import { MAX_AI_CHARS, extractClaims, type ProposedClaim } from '../../ai/tasks';
import { useAct, useData, useIndex, useMessages, useNarrow, usePreferences, useSourceText, useStore } from '../state';
import { go, href } from '../router';
import { Button, ClaimLine, Confirm, Empty, PageHeader, Quote, shortYear, Switch } from '../components/basics';
import { ClaimEditor, type ClaimSeed } from '../components/ClaimEditor';
import { ImportDialog } from '../components/ImportDialog';
import { PublicationEditor } from '../components/PublicationEditor';
import { Inline } from '../components/markdown';
import { SourcePane, type Highlight, type PickedText } from '../components/SourcePane';

export function Library({ id }: { id?: string }) {
  const { pubs } = useIndex();
  if (!id) return <LibraryList />;
  const pub = pubs.get(id);
  if (!pub) return <div className="view"><Empty title="This publication is not in the library" actions={<a className="btn" href={href('library')}>Open the library</a>} /></div>;
  return <PublicationView key={pub.id} pub={pub} />;
}

function LibraryList() {
  const data = useData();
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState('');
  const [discipline, setDiscipline] = useState('');
  const [sort, setSort] = useState<'date' | 'author' | 'title' | 'added'>('date');
  const [dialog, setDialog] = useState<'import' | 'manual' | null>(null);
  const tags = [...new Set(data.publications.flatMap((p) => p.tags))].sort();
  const disciplines = [...new Set(data.publications.map((p) => p.discipline).filter((d): d is string => !!d))].sort();
  const claims = useMemo(() => { const m = new Map<string, number>(); for (const c of data.claims) m.set(c.publicationId, (m.get(c.publicationId) ?? 0) + 1); return m; }, [data.claims]);
  const withText = useMemo(() => new Set(data.sources.map((s) => s.publicationId)), [data.sources]);
  const list = data.publications.filter((p) => (!tag || p.tags.includes(tag)) && (!discipline || p.discipline === discipline) && matchesQuery(query, p.title, p.containerTitle, ...p.authors.map((a) => `${a.given ?? ''} ${a.family}`), ...(p.editors ?? []).map((a) => a.family), p.doi, ...p.tags))
    .sort((a, b) => sort === 'date' ? (a.year ?? 9999) - (b.year ?? 9999) : sort === 'author' ? authorsShort(a).localeCompare(authorsShort(b)) : sort === 'title' ? a.title.localeCompare(b.title) : b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="view">
      <PageHeader title="Library" lead="Publications and the texts attached to them." actions={<><Button onClick={() => setDialog('manual')}>Enter by hand</Button><Button kind="primary" onClick={() => setDialog('import')}>Add publications</Button></>} />
      {data.publications.length ? <>
        <div className="filters filters-row">
          <input type="search" aria-label="Search the library" placeholder="Search author, title or DOI" value={query} onChange={(e) => setQuery(e.target.value)} />
          {disciplines.length > 1 && <select aria-label="Discipline" value={discipline} onChange={(e) => setDiscipline(e.target.value)}><option value="">Any discipline</option>{disciplines.map((t) => <option key={t}>{t}</option>)}</select>}
          {tags.length > 0 && <select aria-label="Tag" value={tag} onChange={(e) => setTag(e.target.value)}><option value="">Any tag</option>{tags.map((t) => <option key={t}>{t}</option>)}</select>}
          <select aria-label="Order" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}><option value="date">By date</option><option value="author">By author</option><option value="title">By title</option><option value="added">Recently added</option></select>
          <span className="count" role="status">{plural(list.length, 'publication')}</span>
        </div>
        <ul className="pubs">
          {list.map((p) => (
            <li key={p.id}><a href={href('library', p.id)}>
              <span className="yr">{shortYear(p)}</span>
              <span className="pub-main"><span className="pub-title">{p.title}</span><span className="meta"><span>{authorsShort(p)}</span>{p.containerTitle && <span>in {p.containerTitle}</span>}{p.incomplete && <span className="flag">Incomplete record</span>}{p.tags.map((t) => <span key={t}>{t}</span>)}</span></span>
              <span className="pub-facts"><span>{claims.get(p.id) ? plural(claims.get(p.id)!, 'claim') : 'No claims'}</span><span className="dim">{withText.has(p.id) ? 'Text attached' : 'No text'}</span></span>
            </a></li>
          ))}
        </ul>
        {!list.length && <Empty title="No publication matches these filters" />}
      </> : <Empty title="The library is empty" actions={<><Button kind="primary" onClick={() => setDialog('import')}>Add publications</Button><Button onClick={() => setDialog('manual')}>Enter by hand</Button></>}>Import a BibTeX or RIS file from your reference manager, add a PDF or a text, or look up a DOI.</Empty>}
      {dialog === 'import' && <ImportDialog onClose={() => setDialog(null)} onManual={() => setDialog('manual')} />}
      {dialog === 'manual' && <PublicationEditor onClose={() => setDialog(null)} onSaved={(p) => go('library', p.id)} />}
    </div>
  );
}

type Panel = 'claims' | 'suggest' | 'annotations' | 'record';

function PublicationView({ pub }: { pub: Publication }) {
  const data = useData();
  const store = useStore();
  const act = useAct();
  const narrow = useNarrow();
  const sources = data.sources.filter((s) => s.publicationId === pub.id);
  const [sourceId, setSourceId] = useState(sources[0]?.id);
  const source = sources.find((s) => s.id === sourceId) ?? sources[0];
  const text = useSourceText(source?.id);
  const claims = data.claims.filter((c) => c.publicationId === pub.id);
  const annotations = data.annotations.filter((a) => a.publicationId === pub.id);
  const [panel, setPanel] = useState<Panel | 'text'>(source ? (narrow ? 'text' : 'claims') : 'record');
  const [dialog, setDialog] = useState<'edit' | 'attach' | 'delete' | 'detach' | null>(null);
  const [seed, setSeed] = useState<ClaimSeed | null>(null);
  const [active, setActive] = useState<string>();
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [draft, setDraft] = useState<{ start: number; end: number; quotation: string } | null>(null);

  const full = useMemo(() => (text ? joinPages(text.pages) : ''), [text]);
  const highlights: Highlight[] = [
    ...claims.filter((c) => c.anchor && c.anchor.sourceId === source?.id).map((c): Highlight => ({ id: c.id, start: c.anchor!.start, end: c.anchor!.end, kind: 'claim' })),
    ...annotations.filter((a) => a.anchor.sourceId === source?.id).map((a): Highlight => ({ id: a.id, start: a.anchor.start, end: a.anchor.end, kind: 'annotation' })),
    ...(panel === 'suggest' ? candidates.map((c): Highlight => ({ id: `s${c.start}`, start: c.start, end: c.end, kind: 'candidate' })) : []),
  ];
  const toSeed = (start: number, end: number, extra: ClaimSeed = {}): ClaimSeed => {
    const label = pageAt(text!.pages, start)?.label ?? '';
    return { publicationId: pub.id, quotation: full.slice(start, end).replace(/\s+/g, ' ').trim(), anchor: { sourceId: source!.id, start, end }, ...placeFor(source!, label), ...extra };
  };
  const pick = (p: PickedText): [number, number] => { let { start, end } = p; while (/\s/.test(full[start] ?? '')) start++; while (/\s/.test(full[end - 1] ?? '')) end--; return [start, end]; };
  const actions = useMemo(() => [
    { label: 'Record claim', run: (p: PickedText) => setSeed(toSeed(...pick(p))) },
    { label: 'Annotate', run: (p: PickedText) => { const [start, end] = pick(p); setDraft({ start, end, quotation: full.slice(start, end) }); setPanel('annotations'); } },
  ], [full, source?.id]); // the closures depend only on the text shown

  const options: { value: Panel | 'text'; label: string }[] = [
    ...(narrow && source ? [{ value: 'text' as const, label: 'Text' }] : []),
    { value: 'claims', label: `Claims ${claims.length || ''}`.trim() },
    ...(source ? [{ value: 'suggest' as const, label: 'Find claims' }, { value: 'annotations' as const, label: `Annotations ${annotations.length || ''}`.trim() }] : []),
    { value: 'record', label: 'Record' },
  ];
  const see = (id: string) => { setActive(undefined); window.setTimeout(() => setActive(id)); if (narrow) setPanel('text'); };
  const showText = source && (!narrow || panel === 'text');

  return (
    <div className="view view-wide">
      <PageHeader back={{ href: href('library'), label: 'Library' }} title={pub.title} lead={<>{pub.authors.length ? authorsShort(pub) : 'Author not recorded'}, {publicationYearLabel(pub)}</>}
        actions={<><Button onClick={() => setDialog('edit')}>Edit record</Button><Button kind={source ? 'plain' : 'primary'} onClick={() => setDialog('attach')}>Attach text</Button></>} />
      {pub.incomplete && <p className="notice">This record is incomplete. Add the author, date and publication details before citing it. <Button kind="quiet" onClick={() => setDialog('edit')}>Complete the record</Button></p>}
      <div className={source ? 'reader' : 'reader-none'}>
        {showText && <div className="reader-text">
          {sources.length > 1 && <select aria-label="Attached text" value={source.id} onChange={(e) => setSourceId(e.target.value)}>{sources.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>}
          {text === undefined && <p className="hint">Loading the text…</p>}
          {text === null && <p className="notice notice-error">The text could not be read from storage.</p>}
          {text && <SourcePane meta={source} pages={text.pages} highlights={highlights} activeId={active} actions={actions} />}
          <p className="hint">{narrow ? 'Press and hold' : 'Select'} a passage to record it as a claim or annotate it.</p>
        </div>}
        <div className="reader-side">
          {options.length > 1 && <Switch label="Panel" value={panel} onChange={setPanel} options={options} />}
          {panel === 'claims' && <div className="claim-list">{claims.map((c) => <div key={c.id} className="with-action"><ClaimLine claim={c} pub={pub} />{source && c.anchor?.sourceId === source.id && <Button kind="quiet" onClick={() => see(c.id)}>Show in text</Button>}</div>)}
            {!claims.length && <Empty title="No claims recorded from this publication">{source ? 'Select a passage in the text, or use “Find claims” for suggestions.' : 'Attach the text to select passages from it, or record a claim by hand.'}</Empty>}
            <p className="after-list"><Button small onClick={() => setSeed({ publicationId: pub.id })}>Record a claim by hand</Button></p></div>}
          {panel === 'suggest' && source && text && <Suggestions pub={pub} source={source} full={full} pages={text.pages} found={candidates} onFound={setCandidates} onSee={see} onUse={(c) => setSeed(toSeed(c.start, c.end, { type: c.type, origin: 'heuristic' }))}
            onUseAi={(c) => setSeed(toSeed(c.start, c.end, { type: c.type, confidence: c.confidence, normalized: c.normalized, normalizedOrigin: 'ai', origin: 'ai', concepts: c.concepts, attributedTo: c.attributedTo }))} />}
          {panel === 'annotations' && <div>
            {draft && <AnnotationForm quotation={draft.quotation} onCancel={() => setDraft(null)} onSave={(comment) => {
              void act(() => store.put('annotations', { id: newId('a'), projectId: data.project.id, publicationId: pub.id, anchor: { sourceId: source!.id, start: draft.start, end: draft.end }, quotation: draft.quotation, comment, createdAt: now() }), 'Annotation saved.').then((saved) => { if (saved) setDraft(null); });
            }} />}
            {annotations.map((a) => <article key={a.id} className="note-item"><Quote size="small" cite={source && text && a.anchor.sourceId === source.id ? pageAt(text.pages, a.anchor.start)?.label : undefined}>{a.quotation}</Quote><p>{a.comment}</p>
              <p className="meta"><Button kind="quiet" onClick={() => see(a.id)}>Show in text</Button><Button kind="quiet" onClick={() => void act(() => store.commit([{ op: 'delete', in: 'annotations', id: a.id }]), 'Annotation deleted.')}>Delete</Button></p></article>)}
            {!annotations.length && !draft && <Empty title="No annotations">Select a passage in the text and choose “Annotate”.</Empty>}
          </div>}
          {panel === 'record' && <Record pub={pub} sources={sources} onDelete={() => setDialog('delete')} onDetach={() => setDialog('detach')} />}
        </div>
      </div>
      {seed && <ClaimEditor seed={seed} onClose={() => setSeed(null)} onSaved={() => setPanel('claims')} />}
      {dialog === 'edit' && <PublicationEditor publication={pub} onClose={() => setDialog(null)} />}
      {dialog === 'attach' && <ImportDialog attachTo={pub} onClose={() => setDialog(null)} />}
      {dialog === 'delete' && <Confirm title="Delete this publication?" action="Delete" onClose={() => setDialog(null)} onConfirm={() => { void act(() => store.removePublications([pub.id]), 'Publication deleted.'); go('library'); }}>
        <p>{claims.length ? `This also deletes ${plural(claims.length, 'claim')} taken from it, with their relations.` : 'No claims depend on it.'}</p></Confirm>}
      {dialog === 'detach' && source && <Confirm title="Remove the attached text?" action="Remove text" onClose={() => setDialog(null)} onConfirm={() => { void act(() => store.removeSource(source.id), 'Text removed.'); setDialog(null); }}>
        <p>Claims are kept, but their quotations can no longer be compared with the source here.</p></Confirm>}
    </div>
  );
}

function AnnotationForm({ quotation, onSave, onCancel }: { quotation: string; onSave: (c: string) => void; onCancel: () => void }) {
  const [comment, setComment] = useState('');
  return <div className="note-item"><Quote size="small">{quotation}</Quote><textarea autoFocus rows={3} aria-label="Annotation" placeholder="Your comment" value={comment} onChange={(e) => setComment(e.target.value)} /><p className="actions actions-start"><Button kind="primary" small disabled={!comment.trim()} onClick={() => onSave(comment.trim())}>Save annotation</Button><Button small onClick={onCancel}>Cancel</Button></p></div>;
}

function Record({ pub, sources, onDelete, onDetach }: { pub: Publication; sources: SourceMeta[]; onDelete: () => void; onDetach: () => void }) {
  const FROM: Record<Publication['recordSource'], string> = { manual: 'Entered by hand', bibtex: 'Imported from BibTeX', ris: 'Imported from RIS', crossref: 'Retrieved from Crossref', openalex: 'Retrieved from OpenAlex', file: 'Created from a file', demo: 'Demonstration project' };
  const rows: [string, React.ReactNode][] = [
    ['Type', publicationTypeLabel(pub.type)], ['Language', [pub.language, pub.originalLanguage && `translated from ${pub.originalLanguage}`].filter(Boolean).join(', ')], ['Discipline', pub.discipline],
    ['DOI', pub.doi && <a href={`https://doi.org/${pub.doi}`} target="_blank" rel="noopener noreferrer">{pub.doi}</a>], ['ISBN', pub.isbn], ['Web address', pub.url && <a href={pub.url} target="_blank" rel="noopener noreferrer">{pub.url}</a>],
    ['Citation key', pub.citeKey], ['Tags', pub.tags.join(', ')], ['Record', FROM[pub.recordSource]],
  ];
  return (
    <div className="record">
      <p className="reference"><Inline text={fullReference(pub)} /></p>
      <dl className="facts facts-one">{rows.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      {pub.abstract && <><h3>Abstract</h3><p>{pub.abstract}</p></>}
      {pub.notes && <><h3>Notes</h3><p>{pub.notes}</p></>}
      {sources.map((s) => <div key={s.id}><h3>Attached text</h3><p>{s.name} <span className="dim">({plural(s.pageCount, s.labelKind === 'printed' ? 'page' : 'part')}, {s.charCount.toLocaleString('en')} characters)</span></p>{s.provenance && <p className="hint">{s.provenance}</p>}</div>)}
      <p className="actions actions-start">{sources.length > 0 && <Button small onClick={onDetach}>Remove text</Button>}<Button small kind="danger" onClick={onDelete}>Delete publication</Button></p>
    </div>
  );
}

function Suggestions({ pub, source, full, pages, found, onFound, onSee, onUse, onUseAi }: {
  pub: Publication; source: SourceMeta; full: string; pages: { label: string; text: string }[]; found: Candidate[]; onFound: (c: Candidate[]) => void; onSee: (id: string) => void; onUse: (c: Candidate) => void; onUseAi: (c: ProposedClaim) => void;
}) {
  const data = useData();
  const { aiReady, prefs, aiKey } = usePreferences();
  const { fail } = useMessages();
  const [focus, setFocus] = useState('');
  const [ran, setRan] = useState(false);
  const [range, setRange] = useState<[number, number]>([0, pages.length - 1]);
  const [busy, setBusy] = useState<AbortController | null>(null);
  const [ai, setAi] = useState<{ accepted: ProposedClaim[]; rejected: string[] } | null>(null);
  const recorded = (start: number, end: number) => data.claims.some((c) => c.anchor?.sourceId === source.id && c.anchor.start < end && c.anchor.end > start);

  const part = pages.slice(range[0], range[1] + 1);
  const size = part.reduce((n, p) => n + p.text.length + 2, 0);
  const offset = pages.slice(0, range[0]).reduce((n, p) => n + p.text.length + 2, 0);
  const askAi = async () => {
    const ctrl = new AbortController();
    setBusy(ctrl); setAi(null);
    try {
      const r = await extractClaims(prefs.ai, aiKey, part, { title: `${authorsShort(pub)}, ${pub.title}`, question: data.project.question, concepts: data.concepts.map((c) => c.name) }, ctrl.signal);
      setAi({ rejected: r.rejected, accepted: r.accepted.map((a) => ({ ...a, start: a.start + offset, end: a.end + offset, pageIndex: a.pageIndex + range[0] })) });
    } catch (e) { if (!ctrl.signal.aborted) fail(e); }
    setBusy(null);
  };

  return (
    <div className="suggest">
      <h3>Suggested passages</h3>
      <p className="hint">A local rule looks for wording that often introduces a claim, such as “there is no evidence” or “derived from”. It copies sentences from the text and does not interpret them.</p>
      <div className="inline-form"><input aria-label="Words of interest" placeholder="Words of interest, separated by commas" value={focus} onChange={(e) => setFocus(e.target.value)} />
        <Button onClick={() => { onFound(findCandidates(full, focus.split(','))); setRan(true); }}>Find passages</Button></div>
      {ran && !found.length && <p className="dim">No sentence matched. You can still select passages yourself.</p>}
      <ul className="candidates">{found.map((c) => (
        <li key={c.start} className="proposal"><p className="source-type">{c.text}</p><p className="meta"><span>{pageAt(pages, c.start)?.label}</span><span>{c.reasons.join('; ')}</span></p>
          <p className="meta">{recorded(c.start, c.end) ? <span>Already recorded</span> : <Button small onClick={() => onUse(c)}>Record claim</Button>}<Button kind="quiet" onClick={() => onSee(`s${c.start}`)}>Show in text</Button></p></li>
      ))}</ul>

      <h3>Extraction with a language model</h3>
      {!aiReady ? <p className="hint">Not set up. The suggestions above and manual selection work without it. To use a model, add your own provider in <a href={href('preferences')}>Preferences</a>.</p> : <>
        <p className="hint">The chosen part of this text and your research question will be sent to the provider you configured ({prefs.ai.model}). Every proposed quotation is checked against the source, and any that does not match word for word is discarded.</p>
        {pages.length > 1 && <div className="inline-form"><label>From <select value={range[0]} onChange={(e) => { const a = Number(e.target.value); setRange([a, Math.max(a, range[1])]); }}>{pages.map((p, i) => <option key={i} value={i}>{p.label}</option>)}</select></label><label>to <select value={range[1]} onChange={(e) => { const b = Number(e.target.value); setRange([Math.min(range[0], b), b]); }}>{pages.map((p, i) => <option key={i} value={i}>{p.label}</option>)}</select></label></div>}
        {size > MAX_AI_CHARS && <p className="hint hint-error">This part is too long ({size.toLocaleString('en')} characters). Choose fewer pages, up to {MAX_AI_CHARS.toLocaleString('en')} characters.</p>}
        <p className="actions actions-start"><Button disabled={!!busy || size > MAX_AI_CHARS} onClick={() => void askAi()}>{busy ? 'Reading…' : 'Propose claims'}</Button>{busy && <Button onClick={() => { busy.abort(); setBusy(null); }}>Cancel</Button>}</p>
      </>}
      {ai && <div aria-live="polite">
        <p>{plural(ai.accepted.length, 'proposal')}.{ai.rejected.length > 0 && ` ${plural(ai.rejected.length, 'proposal')} discarded because the quotation is not in the source.`}</p>
        <ul className="candidates">{ai.accepted.map((c) => <li key={c.start} className="proposal"><span className="machine">AI-generated restatement</span><p>{c.normalized}</p><p className="source-type">{c.quotation}</p>
          <p className="meta">{recorded(c.start, c.end) ? <span>Already recorded</span> : <Button small onClick={() => onUseAi(c)}>Review and record</Button>}</p></li>)}</ul>
      </div>}
    </div>
  );
}
