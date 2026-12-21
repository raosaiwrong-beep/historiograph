import { useState } from 'react';
import type { Attestation, Comparison, Concept, Equivalence } from '../../domain/types';
import { EQUIVALENCES, equivalenceLabel } from '../../domain/vocab';
import { formatYear, parseYear } from '../../domain/dates';
import { shortCitation } from '../../domain/citation';
import { newId, now, plural } from '../../domain/util';
import { useAct, useData, useIndex, useStore } from '../state';
import { go, href } from '../router';
import { Button, ClaimLine, Dialog, Empty, Field, OriginTag, PageHeader, Select } from '../components/basics';

export function Concepts({ id }: { id?: string }) {
  const data = useData();
  const [adding, setAdding] = useState(false);
  const current = data.concepts.find((c) => c.id === id);
  if (id) return current ? <ConceptView key={current.id} k={current} /> : <div className="view"><Empty title="This concept no longer exists" actions={<a className="btn" href={href('concepts')}>All concepts</a>} /></div>;
  const uses = (k: Concept) => data.claims.filter((c) => c.conceptIds.includes(k.id)).length;
  const sorted = [...data.concepts].sort((a, b) => b.attestations.length - a.attestations.length || uses(b) - uses(a));
  return (
    <div className="view">
      <PageHeader title="Concepts" lead="How a term was used in different traditions, languages and periods. A shared name is not treated as a shared meaning." actions={<Button kind="primary" onClick={() => setAdding(true)}>Add concept</Button>} />
      <ul className="index">{sorted.map((k) => <li key={k.id}><a href={href('concepts', k.id)}><span className="index-title">{k.name}</span>{k.scopeNote && <span className="index-text">{k.scopeNote}</span>}<span className="meta"><span>{plural(uses(k), 'claim')}</span><span>{k.attestations.length ? `${plural(k.attestations.length, 'attestation')}: ${[...new Set(k.attestations.map((a) => a.tradition))].join(', ')}` : 'No attestations'}</span></span></a></li>)}</ul>
      {!data.concepts.length && <Empty title="No concepts yet">Concepts are created when you tag a claim, or you can add one here to compare its uses.</Empty>}
      {adding && <ConceptEditor onClose={() => setAdding(false)} onSaved={(k) => go('concepts', k.id)} />}
    </div>
  );
}

function ConceptView({ k }: { k: Concept }) {
  const data = useData();
  const store = useStore();
  const act = useAct();
  const { pubs, claims } = useIndex();
  const [dialog, setDialog] = useState<'edit' | 'attest' | Attestation | { a: string; b: string } | null>(null);
  const used = data.claims.filter((c) => c.conceptIds.includes(k.id));
  const pairs = k.attestations.flatMap((a, i) => k.attestations.slice(i + 1).map((b) => ({ a, b, c: k.comparisons.find((x) => (x.a === a.id && x.b === b.id) || (x.a === b.id && x.b === a.id)) })));
  const save = (value: Concept, done: string) => act(() => store.put('concepts', value), done);
  const rows: [string, (a: Attestation) => React.ReactNode][] = [
    ['Language', (a) => a.language], ['Period', (a) => a.periodLabel], ['Discipline', (a) => a.discipline], ['Meaning in context', (a) => a.meaning], ['Context', (a) => a.context],
    ['Source', (a) => { const p = a.publicationId ? pubs.get(a.publicationId) : undefined; return p ? <a href={href('library', p.id)}>{shortCitation(p)}{a.locator ? `, ${a.locator}` : ''}</a> : <span className="dim">Not recorded</span>; }],
    ['Claims', (a) => a.claimIds.filter((i) => claims.has(i)).length ? <ul className="cited">{a.claimIds.filter((i) => claims.has(i)).map((i) => <li key={i}><a href={href('claims', i)}>{claims.get(i)!.normalized}</a></li>)}</ul> : null],
  ];
  const visible = rows.filter(([, f]) => k.attestations.some((a) => f(a)));
  return (
    <div className="view view-wide">
      <PageHeader back={{ href: href('concepts'), label: 'Concepts' }} title={k.name} lead={k.scopeNote} actions={<><Button onClick={() => setDialog('edit')}>Edit</Button><Button kind="primary" onClick={() => setDialog('attest')}>Add attestation</Button></>} />
      {k.attestations.length ? <>
        <div className="matrix-wrap" tabIndex={0} role="region" aria-label="Attestations compared">
          <table className="matrix"><thead><tr><td />{k.attestations.map((a) => <th key={a.id} scope="col"><span className="matrix-trad">{a.tradition}</span><span className="matrix-term">{a.term}</span><Button kind="quiet" onClick={() => setDialog(a)} aria-label={`Edit ${a.term}`}>Edit</Button></th>)}</tr></thead>
            <tbody>{visible.map(([label, f]) => <tr key={label}><th scope="row">{label}</th>{k.attestations.map((a) => <td key={a.id} data-label={label}>{f(a) || <span className="dim">—</span>}</td>)}</tr>)}</tbody></table>
        </div>
        <section className="block"><h2>Are they the same concept?</h2>
          <p className="hint">Each pair stays “not assessed” until you give a judgement with reasons. Nothing is treated as equivalent automatically.</p>
          <ul className="pairs">{pairs.map(({ a, b, c }) => <li key={a.id + b.id}><div><p><strong>{a.term}</strong> <span className="dim">({a.tradition})</span> and <strong>{b.term}</strong> <span className="dim">({b.tradition})</span></p>{c?.reasoning && <p>{c.reasoning}</p>}</div>
            <p className="meta"><span className={`eq eq-${c?.judgement ?? 'not-assessed'}`}>{equivalenceLabel(c?.judgement ?? 'not-assessed')}</span>{c && <OriginTag origin={c.origin} />}<Button kind="quiet" aria-label={`${c && c.judgement !== 'not-assessed' ? 'Revise' : 'Assess'} ${a.term} and ${b.term}`} onClick={() => setDialog({ a: a.id, b: b.id })}>{c && c.judgement !== 'not-assessed' ? 'Revise' : 'Assess'}</Button></p></li>)}</ul>
          {!pairs.length && <p className="dim">Add a second attestation to compare.</p>}
        </section>
      </> : <Empty title="No attestations recorded" actions={<Button onClick={() => setDialog('attest')}>Add attestation</Button>}>An attestation records one use of the concept: the term, its language, tradition and period, and what it means there.</Empty>}
      <section className="block"><h2>Claims about this concept</h2><div className="claim-list">{used.sort((a, b) => (pubs.get(a.publicationId)?.year ?? 9999) - (pubs.get(b.publicationId)?.year ?? 9999)).map((c) => <ClaimLine key={c.id} claim={c} pub={pubs.get(c.publicationId)} />)}</div>{!used.length && <p className="dim">None.</p>}</section>
      <p><Button kind="danger" onClick={() => { void act(() => store.removeConcept(k.id), 'Concept deleted. The claims are kept.'); go('concepts'); }}>Delete concept</Button></p>
      {dialog === 'edit' && <ConceptEditor k={k} onClose={() => setDialog(null)} />}
      {(dialog === 'attest' || (dialog && typeof dialog === 'object' && 'term' in dialog)) && <AttestationEditor concept={k} a={dialog === 'attest' ? undefined : dialog} onClose={() => setDialog(null)} onSave={(a) => { void save({ ...k, attestations: k.attestations.some((x) => x.id === a.id) ? k.attestations.map((x) => (x.id === a.id ? a : x)) : [...k.attestations, a] }, 'Attestation saved.').then((saved) => { if (saved) setDialog(null); }); }}
        onDelete={(aid) => { void save({ ...k, attestations: k.attestations.filter((x) => x.id !== aid), comparisons: k.comparisons.filter((x) => x.a !== aid && x.b !== aid) }, 'Attestation deleted.').then((saved) => { if (saved) setDialog(null); }); }} />}
      {dialog && typeof dialog === 'object' && 'b' in dialog && <CompareDialog k={k} a={dialog.a} b={dialog.b} onClose={() => setDialog(null)} onSave={(c) => { void save({ ...k, comparisons: [...k.comparisons.filter((x) => x.id !== c.id), c] }, 'Comparison saved.').then((saved) => { if (saved) setDialog(null); }); }} />}
    </div>
  );
}

function ConceptEditor({ k, onClose, onSaved }: { k?: Concept; onClose: () => void; onSaved?: (k: Concept) => void }) {
  const data = useData();
  const store = useStore();
  const act = useAct();
  const [name, setName] = useState(k?.name ?? '');
  const [note, setNote] = useState(k?.scopeNote ?? '');
  const [error, setError] = useState('');
  const save = async () => {
    if (!name.trim()) { setError('Give the concept a name.'); return; }
    if (data.concepts.some((x) => x.id !== k?.id && x.name.toLowerCase() === name.trim().toLowerCase())) { setError('A concept with this name exists already.'); return; }
    const value: Concept = { ...(k ?? { id: newId('k'), projectId: data.project.id, attestations: [], comparisons: [], createdAt: now() }), name: name.trim(), scopeNote: note.trim() };
    if (await act(() => store.put('concepts', value), 'Concept saved.')) { onSaved?.(value); onClose(); }
  };
  return <Dialog title={k ? 'Edit concept' : 'Add a concept'} onClose={onClose} onSubmit={() => void save()} footer={<><Button onClick={onClose}>Cancel</Button><Button type="submit" kind="primary">Save</Button></>}>
    <Field label="Name" error={error}>{(p) => <input {...p} value={name} onChange={(e) => setName(e.target.value)} />}</Field>
    <Field label="Scope" hint="What this label covers in your project, and what it leaves out.">{(p) => <textarea {...p} rows={3} value={note} onChange={(e) => setNote(e.target.value)} />}</Field>
  </Dialog>;
}

function AttestationEditor({ concept, a, onClose, onSave, onDelete }: { concept: Concept; a?: Attestation; onClose: () => void; onSave: (a: Attestation) => void; onDelete: (id: string) => void }) {
  const data = useData();
  const [f, setF] = useState({ term: a?.term ?? '', language: a?.language ?? '', tradition: a?.tradition ?? '', discipline: a?.discipline ?? '', periodLabel: a?.periodLabel ?? '', start: a?.periodStart != null ? formatYear(a.periodStart) : '', end: a?.periodEnd != null ? formatYear(a.periodEnd) : '', meaning: a?.meaning ?? '', context: a?.context ?? '', publicationId: a?.publicationId ?? '', locator: a?.locator ?? '', claimIds: a?.claimIds ?? [] });
  const [error, setError] = useState('');
  const set = (patch: Partial<typeof f>) => setF((x) => ({ ...x, ...patch }));
  const text = (k: 'term' | 'language' | 'tradition' | 'discipline' | 'periodLabel' | 'start' | 'end' | 'locator', label: string, hint?: string) => <Field label={label} hint={hint}>{(p) => <input {...p} value={f[k]} onChange={(e) => set({ [k]: e.target.value })} />}</Field>;
  const save = () => {
    if (!f.term.trim() || !f.tradition.trim() || !f.meaning.trim()) { setError('The term, the tradition and the meaning are needed.'); return; }
    onSave({ id: a?.id ?? newId('t'), term: f.term.trim(), language: f.language.trim(), tradition: f.tradition.trim(), discipline: f.discipline.trim() || undefined, periodLabel: f.periodLabel.trim() || [f.start, f.end].filter(Boolean).join(' – '), periodStart: parseYear(f.start), periodEnd: parseYear(f.end), meaning: f.meaning.trim(), context: f.context.trim() || undefined, publicationId: f.publicationId || undefined, locator: f.locator.trim() || undefined, claimIds: f.claimIds, origin: 'researcher' });
  };
  const near = data.claims.filter((c) => c.conceptIds.includes(concept.id));
  return <Dialog wide title={a ? 'Edit attestation' : `Add an attestation of “${concept.name}”`} onClose={onClose} onSubmit={save} footer={<>{a && <Button kind="danger" onClick={() => onDelete(a.id)}>Delete</Button>}<Button onClick={onClose}>Cancel</Button><Button type="submit" kind="primary">Save</Button></>}>
    <div className="form">
      {text('term', 'Term', 'In the original language, if you can.')}{text('language', 'Language')}{text('tradition', 'Civilization or tradition')}{text('discipline', 'Discipline')}
      {text('periodLabel', 'Period')}<div className="form form-2">{text('start', 'From')}{text('end', 'To')}</div>
      <Field label="Meaning in context" wide hint="Describe this use in its own terms, before comparing it.">{(p) => <textarea {...p} rows={3} value={f.meaning} onChange={(e) => set({ meaning: e.target.value })} />}</Field>
      <Field label="Context" wide hint="Who uses it, in what kind of text, for what purpose.">{(p) => <textarea {...p} rows={2} value={f.context} onChange={(e) => set({ context: e.target.value })} />}</Field>
      <Field label="Source">{(p) => <select {...p} value={f.publicationId} onChange={(e) => set({ publicationId: e.target.value })}><option value="">Not recorded</option>{data.publications.map((x) => <option key={x.id} value={x.id}>{shortCitation(x)}: {x.title}</option>)}</select>}</Field>{text('locator', 'Page or locator')}
      {near.length > 0 && <fieldset className="field-wide checks"><legend>Claims that concern this use</legend>{near.map((c) => <label key={c.id} className="check"><input type="checkbox" checked={f.claimIds.includes(c.id)} onChange={(e) => set({ claimIds: e.target.checked ? [...f.claimIds, c.id] : f.claimIds.filter((x) => x !== c.id) })} /> {c.normalized}</label>)}</fieldset>}
    </div>
    {error && <p className="notice notice-error" role="alert">{error}</p>}
  </Dialog>;
}

function CompareDialog({ k, a, b, onClose, onSave }: { k: Concept; a: string; b: string; onClose: () => void; onSave: (c: Comparison) => void }) {
  const A = k.attestations.find((x) => x.id === a)!, B = k.attestations.find((x) => x.id === b)!;
  const old = k.comparisons.find((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a));
  const [judgement, setJudgement] = useState<Equivalence>(old?.judgement ?? 'not-assessed');
  const [reasoning, setReasoning] = useState(old?.reasoning ?? '');
  const [error, setError] = useState('');
  const save = () => { if (judgement !== 'not-assessed' && !reasoning.trim()) { setError('Give the reasons for this judgement.'); return; } onSave({ id: old?.id ?? newId('x'), a, b, judgement, reasoning: reasoning.trim(), origin: 'researcher' }); };
  return <Dialog wide title="Compare two uses" onClose={onClose} onSubmit={save} footer={<><Button onClick={onClose}>Cancel</Button><Button type="submit" kind="primary">Save</Button></>}>
    <div className="columns-2">{[A, B].map((x) => <div key={x.id}><h3>{x.term}</h3><p className="meta"><span>{x.tradition}</span><span>{x.periodLabel}</span></p><p>{x.meaning}</p>{x.context && <p className="hint">{x.context}</p>}</div>)}</div>
    <Field label="Judgement" hint={EQUIVALENCES.find((e) => e.value === judgement)?.description}>{(p) => <Select {...p} value={judgement} onChange={setJudgement} options={EQUIVALENCES} />}</Field>
    <Field label="Reasons" hint="Say what is shared, and also where the comparison breaks down." error={error}>{(p) => <textarea {...p} rows={4} value={reasoning} onChange={(e) => setReasoning(e.target.value)} />}</Field>
  </Dialog>;
}
