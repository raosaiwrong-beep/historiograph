import { useState } from 'react';
import type { AncientSource, Commentary, Crux, CruxOption, LanguageNote, Proposal, SourceEvent, SourcePassage, TextVersion } from '../../domain/types';
import { CERTAINTIES, CRUX_KINDS, EVENT_KINDS, EVIDENCE_KINDS, LANGUAGE_TOPICS, PROPOSAL_KINDS, SOURCE_CATEGORIES, VERSION_KINDS } from '../../domain/vocab';
import { formatYear, parseYear } from '../../domain/dates';
import { newId, now } from '../../domain/util';
import { fromAscii } from '../../egyptology/transliteration';
import { loadSigns, readCodes, tokensToUnicode } from '../../egyptology/signs';
import { useAct, useData, useStore } from '../state';
import { Button, Dialog, Field, Select } from './basics';
import { PublicationSelect } from './ancient';

const year = (v?: number | null) => (v != null ? formatYear(v) : '');
const opt = (s: string) => s.trim() || undefined;
const Foot = ({ onClose, onDelete, primary = 'Save' }: { onClose: () => void; onDelete?: () => void; primary?: string }) => <>{onDelete && <Button kind="danger" onClick={onDelete}>Delete</Button>}<Button onClick={onClose}>Cancel</Button><Button type="submit" kind="primary">{primary}</Button></>;

export function SourceEditor({ source, onClose, onSaved }: { source?: AncientSource; onClose: () => void; onSaved?: (s: AncientSource) => void }) {
  const data = useData();
  const store = useStore();
  const act = useAct();
  const [f, setF] = useState({
    title: source?.title ?? '', aliases: source?.aliases.join('; ') ?? '', category: source?.category ?? ('papyrus' as AncientSource['category']), evidence: source?.evidence ?? (['textual'] as AncientSource['evidence']),
    siglum: source?.siglum ?? '', language: source?.language ?? '', script: source?.script ?? '', genre: source?.genre ?? '', findspot: source?.findspot ?? '', holding: source?.holding ?? '',
    dynasty: source?.dynasty ?? '', reign: source?.reign ?? '', dateLabel: source?.dateLabel ?? '', from: year(source?.dateNotBefore), to: year(source?.dateNotAfter), description: source?.description ?? '',
    tm: source?.ids.tm ?? '', tla: source?.ids.tla ?? '', oraec: source?.ids.oraec ?? '', topbib: source?.ids.topbib ?? '', url: source?.ids.url ?? '',
  });
  const [error, setError] = useState('');
  const set = (p: Partial<typeof f>) => setF((x) => ({ ...x, ...p }));
  type TextKey = Exclude<keyof typeof f, 'category' | 'evidence'>;
  const text = (k: TextKey, label: string, hint?: string) => <Field label={label} hint={hint}>{(p) => <input {...p} value={f[k]} onChange={(e) => set({ [k]: e.target.value })} />}</Field>;
  const save = async () => {
    const a = parseYear(f.from), b = parseYear(f.to);
    if (!f.title.trim()) { setError('Give the source a name.'); return; }
    if ((f.from.trim() && a === null) || (f.to.trim() && b === null)) { setError('Enter dates as years, such as 1550 BCE.'); return; }
    if (a !== null && b !== null && b < a) { setError('The date range ends before it begins.'); return; }
    const t = now();
    const value: AncientSource = {
      ...(source ?? { id: newId('o'), projectId: data.project.id, events: [], passages: [], origin: 'researcher', createdAt: t }), updatedAt: t,
      title: f.title.trim(), aliases: f.aliases.split(';').map((s) => s.trim()).filter(Boolean), category: f.category, evidence: f.evidence, siglum: opt(f.siglum), language: opt(f.language), script: opt(f.script), genre: opt(f.genre),
      findspot: opt(f.findspot), holding: opt(f.holding), dynasty: opt(f.dynasty), reign: opt(f.reign), dateLabel: opt(f.dateLabel), dateNotBefore: a, dateNotAfter: b, description: f.description.trim(),
      ids: { tm: opt(f.tm), tla: opt(f.tla), oraec: opt(f.oraec), topbib: opt(f.topbib), url: opt(f.url) },
    };
    if (await act(() => store.put('ancientSources', value), 'Source saved.')) { onSaved?.(value); onClose(); }
  };
  const kinds = EVIDENCE_KINDS.filter((k) => k.value !== 'interpretation') as { value: AncientSource['evidence'][number]; label: string }[];
  return <Dialog wide title={source ? 'Edit source' : 'Add a primary source'} onClose={onClose} onSubmit={() => void save()} footer={<Foot onClose={onClose} />}>
    <div className="form">
      <Field label="Name" wide error={error}>{(p) => <input {...p} value={f.title} onChange={(e) => set({ title: e.target.value })} />}</Field>
      {text('aliases', 'Other names', 'Separate them with semicolons.')}{text('siglum', 'Inventory number or siglum')}
      <Field label="Kind of source">{(p) => <Select {...p} value={f.category} onChange={(category) => set({ category })} options={SOURCE_CATEGORIES} />}</Field>
      <fieldset className="checks"><legend>It offers evidence that is</legend>{kinds.map((k) => <label key={k.value} className="check"><input type="checkbox" checked={f.evidence.includes(k.value)} onChange={(e) => set({ evidence: e.target.checked ? [...f.evidence, k.value] : f.evidence.filter((x) => x !== k.value) })} /> {k.label}</label>)}</fieldset>
      {text('language', 'Language')}{text('script', 'Script')}{text('genre', 'Genre')}{text('findspot', 'Findspot')}{text('holding', 'Where it is now')}
      {text('dynasty', 'Dynasty', 'A number, such as 19.')}{text('reign', 'Reign')}{text('dateLabel', 'Date, in words')}
      {text('from', 'Not before', 'Such as 1550 BCE.')}{text('to', 'Not after')}
      <Field label="Description" wide>{(p) => <textarea {...p} rows={3} value={f.description} onChange={(e) => set({ description: e.target.value })} />}</Field>
      {text('tm', 'Trismegistos number')}{text('tla', 'TLA text ID')}{text('oraec', 'ORAEC number')}{text('topbib', 'Topographical Bibliography number')}{text('url', 'Other web address')}
    </div>
  </Dialog>;
}

export function EventEditor({ event, onClose, onSave, onDelete }: { event?: SourceEvent; onClose: () => void; onSave: (e: SourceEvent) => void; onDelete?: () => void }) {
  const [f, setF] = useState({ kind: event?.kind ?? ('found' as SourceEvent['kind']), year: year(event?.year), label: event?.label ?? '', note: event?.note ?? '', publicationId: event?.publicationId, locator: event?.locator ?? '' });
  const [error, setError] = useState('');
  const save = () => {
    const y = parseYear(f.year);
    if (y === null || !f.label.trim()) { setError('A year and a short description are needed.'); return; }
    onSave({ id: event?.id ?? newId('w'), kind: f.kind, year: y, label: f.label.trim(), note: opt(f.note), publicationId: f.publicationId, locator: opt(f.locator), origin: 'researcher' });
  };
  return <Dialog title={event ? 'Edit event' : 'Add an event'} onClose={onClose} onSubmit={save} footer={<Foot onClose={onClose} onDelete={onDelete} />}>
    <p className="hint">Record what changed the evidence: a find, a first publication, a new reading or a new date. Relations between claims can then point to it.</p>
    <Field label="Kind">{(p) => <Select {...p} value={f.kind} onChange={(kind) => setF({ ...f, kind })} options={EVENT_KINDS} />}</Field>
    <Field label="Year" error={error}>{(p) => <input {...p} value={f.year} onChange={(e) => setF({ ...f, year: e.target.value })} />}</Field>
    <Field label="What happened">{(p) => <input {...p} value={f.label} onChange={(e) => setF({ ...f, label: e.target.value })} />}</Field>
    <Field label="Why it matters">{(p) => <textarea {...p} rows={2} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />}</Field>
    <Field label="Stated in">{(p) => <PublicationSelect {...p} value={f.publicationId} onChange={(publicationId) => setF({ ...f, publicationId })} />}</Field>
    <Field label="Page or locator">{(p) => <input {...p} value={f.locator} onChange={(e) => setF({ ...f, locator: e.target.value })} />}</Field>
  </Dialog>;
}

export function PassageEditor({ passage, onClose, onSave, onDelete }: { passage?: SourcePassage; onClose: () => void; onSave: (p: SourcePassage) => void; onDelete?: () => void }) {
  const [f, setF] = useState<SourcePassage>(passage ?? { id: newId('g'), label: '', versions: [], commentary: [], cruxes: [] });
  const [error, setError] = useState('');
  const [unknown, setUnknown] = useState<string[]>([]);
  const set = (p: Partial<SourcePassage>) => setF((x) => ({ ...x, ...p }));
  const version = (id: string, p: Partial<TextVersion>) => set({ versions: f.versions.map((v) => (v.id === id ? { ...v, ...p, origin: 'researcher' } : v)) });
  const comment = (id: string, p: Partial<Commentary>) => set({ commentary: f.commentary.map((v) => (v.id === id ? { ...v, ...p, origin: 'researcher' } : v)) });
  const convert = async () => { const t = readCodes(f.encoding ?? '', await loadSigns()); setUnknown(t.filter((x) => x.kind === 'unknown').map((x) => x.text)); set({ signs: tokensToUnicode(t.filter((x) => x.kind !== 'unknown')) }); };
  const save = () => {
    if (!f.label.trim()) { setError('Say which passage this is, such as a line or column number.'); return; }
    const versions = f.versions.filter((v) => v.text.trim());
    if (versions.some((v) => !v.credit.trim())) { setError('Say who made each version of the text.'); return; }
    onSave({ ...f, label: f.label.trim(), signs: f.signs?.trim() || undefined, encoding: f.encoding?.trim() || undefined, versions, commentary: f.commentary.filter((c) => c.text.trim()), language: f.language?.some((c) => c.text.trim()) ? f.language.filter((c) => c.text.trim()) : undefined });
  };
  return <Dialog wide title={passage ? 'Edit passage' : 'Add a passage'} onClose={onClose} onSubmit={save} footer={<Foot onClose={onClose} onDelete={onDelete} />}>
    <div className="form">
      <Field label="Passage" wide error={error} hint="Line, column, chapter or scene.">{(p) => <input {...p} value={f.label} onChange={(e) => set({ label: e.target.value })} />}</Field>
      <Field label="Signs by Gardiner number" wide hint={unknown.length ? `Not in the sign list and left out: ${unknown.join(', ')}` : 'Such as i-mn:n-Htp:t*p. Signs are converted in reading order.'}>{(p) => <input {...p} className="code" value={f.encoding ?? ''} onChange={(e) => set({ encoding: e.target.value })} />}</Field>
      <p className="field-wide"><Button small disabled={!f.encoding?.trim()} onClick={() => void convert()}>Convert to signs</Button></p>
      <Field label="Original signs or text" wide>{(p) => <textarea {...p} className="glyphs" rows={2} value={f.signs ?? ''} onChange={(e) => set({ signs: e.target.value })} />}</Field>
      <fieldset className="field-wide"><legend>Transliterations, translations and editions</legend>
        {f.versions.map((v, i) => { const n = `Version ${i + 1}`; return <div className="version-edit" key={v.id}>
          <Select aria-label={`${n}: kind`} value={v.kind} onChange={(kind) => version(v.id, { kind })} options={VERSION_KINDS} />
          <input aria-label={`${n}: language`} placeholder="Language" value={v.language ?? ''} onChange={(e) => version(v.id, { language: opt(e.target.value) })} />
          <input aria-label={`${n}: made by`} placeholder="Made by" value={v.credit} onChange={(e) => version(v.id, { credit: e.target.value })} />
          <textarea aria-label={`${n}: text`} className={v.kind === 'transliteration' ? 'translit' : 'source-type'} rows={3} value={v.text} onChange={(e) => version(v.id, { text: e.target.value })} />
          {v.kind === 'translation' && <select aria-label={`${n}: how close to the original`} value={v.style ?? ''} onChange={(e) => version(v.id, { style: (e.target.value || undefined) as TextVersion['style'] })}><option value="">Not stated how close</option><option value="literal">Literal</option><option value="contextual">In context</option></select>}
          <PublicationSelect aria-label={`${n}: publication`} value={v.publicationId} onChange={(publicationId) => version(v.id, { publicationId })} />
          <input aria-label={`${n}: page or locator`} placeholder="Page or locator" value={v.locator ?? ''} onChange={(e) => version(v.id, { locator: opt(e.target.value) })} />
          <p className="actions actions-start">{v.kind === 'transliteration' && <Button small onClick={() => version(v.id, { text: fromAscii(v.text) })}>Turn mAat into mꜣꜥt</Button>}<Button kind="quiet" aria-label={`Remove ${n.toLowerCase()}`} onClick={() => set({ versions: f.versions.filter((x) => x.id !== v.id) })}>Remove</Button></p>
        </div>; })}
        <Button small onClick={() => set({ versions: [...f.versions, { id: newId('v'), kind: f.versions.length ? 'translation' : 'transliteration', text: '', credit: '', origin: 'researcher' }] })}>Add a version</Button>
      </fieldset>
      <fieldset className="field-wide"><legend>Commentary</legend>
        {f.commentary.map((c, i) => <div className="evidence-edit" key={c.id}>
          <Select aria-label={`Comment ${i + 1}: kind`} value={c.kind} onChange={(kind) => comment(c.id, { kind })} options={EVIDENCE_KINDS} />
          <textarea rows={2} aria-label={`Comment ${i + 1}: text`} value={c.text} onChange={(e) => comment(c.id, { text: e.target.value })} />
          <PublicationSelect aria-label={`Comment ${i + 1}: publication`} value={c.publicationId} onChange={(publicationId) => comment(c.id, { publicationId })} />
          <Button kind="quiet" aria-label={`Remove comment ${i + 1}`} onClick={() => set({ commentary: f.commentary.filter((x) => x.id !== c.id) })}>Remove</Button></div>)}
        <Button small onClick={() => set({ commentary: [...f.commentary, { id: newId('y'), kind: 'interpretation', text: '', origin: 'researcher' }] })}>Add a comment</Button>
      </fieldset>
      <fieldset className="field-wide"><legend>Notes on the language</legend>
        {(f.language ?? []).map((c, i) => { const change = (p: Partial<LanguageNote>) => set({ language: f.language!.map((x) => (x.id === c.id ? { ...x, ...p, origin: 'researcher' } : x)) }); return <div className="evidence-edit" key={c.id}>
          <Select aria-label={`Note ${i + 1}: subject`} value={c.topic} onChange={(topic) => change({ topic })} options={LANGUAGE_TOPICS} />
          <input aria-label={`Note ${i + 1}: words concerned`} placeholder="Words concerned" className="translit" value={c.at} onChange={(e) => change({ at: e.target.value })} />
          <textarea rows={2} aria-label={`Note ${i + 1}: text`} value={c.text} onChange={(e) => change({ text: e.target.value })} />
          <PublicationSelect aria-label={`Note ${i + 1}: publication`} value={c.publicationId} onChange={(publicationId) => change({ publicationId })} />
          <Button kind="quiet" aria-label={`Remove note ${i + 1}`} onClick={() => set({ language: f.language!.filter((x) => x.id !== c.id) })}>Remove</Button></div>; })}
        <Button small onClick={() => set({ language: [...(f.language ?? []), { id: newId('y'), topic: 'grammar', at: '', text: '', origin: 'researcher' }] })}>Add a note</Button>
      </fieldset>
    </div>
  </Dialog>;
}

export function CruxEditor({ crux, onClose, onSave, onDelete }: { crux?: Crux; onClose: () => void; onSave: (c: Crux) => void; onDelete?: () => void }) {
  const [f, setF] = useState<Crux>(crux ?? { id: newId('z'), kind: 'reading', at: '', question: '', options: [{ id: newId('j'), text: '' }, { id: newId('j'), text: '' }], certainty: 'uncertain', settled: false, origin: 'researcher' });
  const [error, setError] = useState('');
  const set = (p: Partial<Crux>) => setF((x) => ({ ...x, ...p }));
  const option = (id: string, p: Partial<CruxOption>) => set({ options: f.options.map((o) => (o.id === id ? { ...o, ...p } : o)) });
  const save = () => {
    const options = f.options.filter((o) => o.text.trim());
    if (!f.at.trim() || !f.question.trim() || options.length < 2) { setError('Name the place and the question, and give at least two proposals.'); return; }
    onSave({ ...f, at: f.at.trim(), question: f.question.trim(), note: opt(f.note ?? ''), options, origin: 'researcher' });
  };
  return <Dialog wide title={crux ? 'Edit disputed place' : 'Record a disputed place'} onClose={onClose} onSubmit={save} footer={<Foot onClose={onClose} onDelete={onDelete} />}>
    <div className="form">
      <Field label="What is disputed" hint={CRUX_KINDS.find((k) => k.value === f.kind)?.description}>{(p) => <Select {...p} value={f.kind} onChange={(kind) => set({ kind })} options={CRUX_KINDS} />}</Field>
      <Field label="Words, signs or object">{(p) => <input {...p} value={f.at} onChange={(e) => set({ at: e.target.value })} />}</Field>
      <Field label="Question" wide>{(p) => <input {...p} value={f.question} onChange={(e) => set({ question: e.target.value })} />}</Field>
      <fieldset className="field-wide"><legend>Proposals</legend>
        {f.options.map((o, i) => <div className="version-edit" key={o.id}>
          <input className="span" aria-label={`Proposal ${i + 1}`} placeholder="Proposed reading or meaning" value={o.text} onChange={(e) => option(o.id, { text: e.target.value })} />
          <input aria-label={`Proposal ${i + 1}: proposed by`} placeholder="Proposed by" value={o.proposedBy ?? ''} onChange={(e) => option(o.id, { proposedBy: opt(e.target.value) })} />
          <textarea aria-label={`Proposal ${i + 1}: argument`} placeholder="Argument" rows={2} value={o.argument ?? ''} onChange={(e) => option(o.id, { argument: e.target.value || undefined })} />
          <PublicationSelect aria-label={`Proposal ${i + 1}: publication`} value={o.publicationId} onChange={(publicationId) => option(o.id, { publicationId })} />
          <input aria-label={`Proposal ${i + 1}: page or locator`} placeholder="Page or locator" value={o.locator ?? ''} onChange={(e) => option(o.id, { locator: opt(e.target.value) })} />
          <p><Button kind="quiet" aria-label={`Remove proposal ${i + 1}`} onClick={() => set({ options: f.options.filter((x) => x.id !== o.id) })}>Remove</Button></p></div>)}
        <Button small onClick={() => set({ options: [...f.options, { id: newId('j'), text: '' }] })}>Add a proposal</Button>
      </fieldset>
      <Field label="How certain is the present reading?">{(p) => <Select {...p} value={f.certainty} onChange={(certainty) => set({ certainty })} options={CERTAINTIES} />}</Field>
      <label className="check"><input type="checkbox" checked={f.settled} onChange={(e) => set({ settled: e.target.checked })} /> I consider this settled</label>
      <Field label="Your assessment" wide>{(p) => <textarea {...p} rows={2} value={f.note ?? ''} onChange={(e) => set({ note: e.target.value })} />}</Field>
    </div>
    {error && <p className="notice notice-error" role="alert">{error}</p>}
  </Dialog>;
}

/** A rival date or attribution. The one marked as followed is the one the record itself gives. */
export function ProposalEditor({ proposal, onClose, onSave, onDelete }: { proposal?: Proposal; onClose: () => void; onSave: (p: Proposal) => void; onDelete?: () => void }) {
  const [f, setF] = useState<Proposal>(proposal ?? { id: newId('q'), kind: 'date', text: '', certainty: 'uncertain', refs: [], origin: 'researcher' });
  const [error, setError] = useState('');
  const set = (p: Partial<Proposal>) => setF((x) => ({ ...x, ...p })), first = f.refs[0];
  const ref = (p: Partial<Proposal['refs'][number]>) => { const r = { ...first, ...p }; set({ refs: r.publicationId || r.locator || r.note ? [r, ...f.refs.slice(1)] : f.refs.slice(1) }); };
  const save = () => { if (!f.text.trim()) { setError('Say what is proposed.'); return; } onSave({ ...f, text: f.text.trim(), proposedBy: opt(f.proposedBy ?? ''), argument: opt(f.argument ?? ''), origin: 'researcher' }); };
  return <Dialog title={proposal ? 'Edit proposal' : 'Add a date or attribution'} onClose={onClose} onSubmit={save} footer={<Foot onClose={onClose} onDelete={onDelete} />}>
    <div className="form">
      <Field label="Concerns">{(p) => <Select {...p} value={f.kind} onChange={(kind) => set({ kind })} options={PROPOSAL_KINDS} />}</Field>
      <Field label="Certainty">{(p) => <Select {...p} value={f.certainty} onChange={(certainty) => set({ certainty })} options={CERTAINTIES} />}</Field>
      <Field label="Proposal" wide error={error}>{(p) => <input {...p} value={f.text} onChange={(e) => set({ text: e.target.value })} />}</Field>
      {f.kind === 'date' && <><Field label="Not before" hint="A year, such as 1300 BCE.">{(p) => <input {...p} defaultValue={year(f.notBefore)} onChange={(e) => set({ notBefore: parseYear(e.target.value) })} />}</Field><Field label="Not after">{(p) => <input {...p} defaultValue={year(f.notAfter)} onChange={(e) => set({ notAfter: parseYear(e.target.value) })} />}</Field></>}
      <Field label="Proposed by">{(p) => <input {...p} value={f.proposedBy ?? ''} onChange={(e) => set({ proposedBy: e.target.value })} />}</Field>
      <Field label="Argument" wide>{(p) => <textarea {...p} rows={3} value={f.argument ?? ''} onChange={(e) => set({ argument: e.target.value })} />}</Field>
      <Field label="Stated in">{(p) => <PublicationSelect {...p} value={first?.publicationId} onChange={(publicationId) => ref({ publicationId })} />}</Field>
      <Field label="Page or locator">{(p) => <input {...p} value={first?.locator ?? ''} onChange={(e) => ref({ locator: opt(e.target.value) })} />}</Field>
      <label className="check field-wide"><input type="checkbox" checked={!!f.followed} onChange={(e) => set({ followed: e.target.checked || undefined })} /> This is the one the record follows</label>
    </div>
  </Dialog>;
}
