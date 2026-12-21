import { useState } from 'react';
import type { Controversy, Position } from '../../domain/types';
import { newId, now, plural } from '../../domain/util';
import { relationTerm } from '../../domain/vocab';
import { opposes, positionViews, proposeControversies } from '../../analysis/controversies';
import { useAct, useData, useIndex, useStore } from '../state';
import { go, href } from '../router';
import { Button, CiteLink, ClaimPicker, Dialog, Empty, Field, OriginTag, PageHeader } from '../components/basics';

export function Controversies({ id }: { id?: string }) {
  const data = useData();
  const store = useStore();
  const act = useAct();
  const [drafts, setDrafts] = useState<Controversy[] | null>(null);
  const [adding, setAdding] = useState(false);
  const current = data.controversies.find((c) => c.id === id);
  if (id) return current ? <ControversyView key={current.id} c={current} /> : <div className="view"><Empty title="This controversy no longer exists" actions={<a className="btn" href={href('controversies')}>All controversies</a>} /></div>;
  const oppositions = data.relations.filter(opposes).length;
  return (
    <div className="view">
      <PageHeader title="Controversies" lead="Competing positions, with the evidence and objections recorded for each."
        actions={<><Button onClick={() => setAdding(true)}>Set out by hand</Button><Button kind="primary" disabled={!oppositions} onClick={() => setDrafts(proposeControversies(data))}>Organize from relations</Button></>} />
      {drafts && <section className="drafts" aria-live="polite">
        <div className="block-head"><h2>Drafts</h2><Button kind="quiet" onClick={() => setDrafts(null)}>Close drafts</Button></div>
        <p className="hint">Drawn up by a fixed rule from the relations you recorded: opposing relations separate claims, supporting relations join them. The rule does not read the arguments. Save a draft to name the positions and correct the grouping.</p>
        {!drafts.length && <p>No connected group of claims contains two opposing sides yet.</p>}
        {drafts.map((d) => <article key={d.id} className="proposal"><p className="meta"><OriginTag origin="heuristic" /><span>{plural(d.positions.reduce((n, p) => n + p.claimIds.length, 0), 'claim')} in {plural(d.positions.length, 'position')}</span></p><h3>{d.title}</h3>
          <ol className="draft-positions">{d.positions.slice(0, 6).map((p) => <li key={p.id}><strong>{p.label}.</strong> {p.summary} <span className="hint">{p.grouping}</span></li>)}</ol>{d.positions.length > 6 && <p className="hint">And {plural(d.positions.length - 6, 'further position')}.</p>}
          <Button small onClick={() => { void act(() => store.put('controversies', d), 'Draft saved.').then((ok) => ok && go('controversies', d.id)); }}>Save and edit</Button></article>)}
      </section>}
      <ul className="index">{data.controversies.map((c) => <li key={c.id}><a href={href('controversies', c.id)}><span className="index-title">{c.title}</span><span className="index-text">{c.centralQuestion}</span><span className="meta"><span>{c.positions.map((p) => p.label).join(' / ')}</span><OriginTag origin={c.origin} /></span></a></li>)}</ul>
      {!data.controversies.length && !drafts && <Empty title="No controversies mapped">{oppositions ? `${plural(oppositions, 'opposing relation')} recorded. Organize them into positions, or set out a controversy by hand.` : 'Record relations such as “contradicts” or “criticizes” between claims. They can then be organized into positions.'}</Empty>}
      {adding && <ControversyEditor onClose={() => setAdding(false)} onSaved={(c) => go('controversies', c.id)} />}
    </div>
  );
}

function ControversyView({ c }: { c: Controversy }) {
  const data = useData();
  const store = useStore();
  const act = useAct();
  const [edit, setEdit] = useState(false);
  const views = positionViews(c, data);
  return (
    <div className="view view-wide">
      <PageHeader back={{ href: href('controversies'), label: 'Controversies' }} title={c.title} lead={c.centralQuestion} actions={<Button onClick={() => setEdit(true)}>Edit</Button>} />
      {c.origin === 'heuristic' && <p className="notice notice-machine"><OriginTag origin="heuristic" /> The grouping was drawn up by a rule. Check that the claims in each position really belong together, then rename the positions.</p>}
      <div className="positions" style={{ '--n': Math.min(views.length, 4) } as React.CSSProperties}>
        {views.map((v) => (
          <section key={v.position.id} className="position">
            <h2>{v.position.label}</h2>
            <p className="position-summary">{v.position.summary}</p>
            {v.position.grouping && <p className="hint">{v.position.grouping}</p>}
            <h3>Proponents</h3><p>{v.proponents.join(', ') || <span className="dim">None recorded</span>}</p>
            <h3>Claims</h3><ul className="cited">{v.claims.map((k) => <li key={k.id}>{k.normalized} <CiteLink claim={k} short /></li>)}</ul>
            <h3>Evidence</h3>{v.evidenceFor.length ? <ul className="cited">{v.evidenceFor.map((e, i) => <li key={i}>{e.text} <CiteLink claim={e.claim} short /></li>)}</ul> : <p className="dim">None recorded</p>}
            <h3>Counterarguments</h3>{v.counter.length ? <ul className="cited">{v.counter.map((e, i) => <li key={i}>{e.text} {e.relation ? <span className="dim">{relationTerm(e.relation.type).label.toLowerCase()}, </span> : <span className="dim">noted against </span>}<CiteLink claim={e.claim} short /></li>)}</ul> : <p className="dim">None recorded</p>}
          </section>
        ))}
      </div>
      <div className="columns-2">
        <section className="block"><h2>Disagreements of method</h2>{c.methodological.length ? <ul>{c.methodological.map((m) => <li key={m}>{m}</li>)}</ul> : <p className="dim">None recorded.</p>}</section>
        <section className="block"><h2>Unresolved</h2>{c.unresolved.length ? <ul>{c.unresolved.map((m) => <li key={m}>{m}</li>)}</ul> : <p className="dim">None recorded.</p>}</section>
      </div>
      <section className="block"><h2>On consensus</h2><p>{c.consensusNote ?? 'The number of claims under a position reflects what has been read so far. It does not show which position is right.'}</p></section>
      <p><Button kind="danger" onClick={() => { void act(() => store.commit([{ op: 'delete', in: 'controversies', id: c.id }]), 'Controversy deleted. The claims are kept.'); go('controversies'); }}>Delete controversy</Button></p>
      {edit && <ControversyEditor c={c} onClose={() => setEdit(false)} />}
    </div>
  );
}

function ControversyEditor({ c, onClose, onSaved }: { c?: Controversy; onClose: () => void; onSaved?: (c: Controversy) => void }) {
  const data = useData();
  const store = useStore();
  const act = useAct();
  const { claims } = useIndex();
  const blank = (label: string): Position => ({ id: newId('ps'), label, summary: '', claimIds: [] });
  const [title, setTitle] = useState(c?.title ?? '');
  const [question, setQuestion] = useState(c?.centralQuestion ?? '');
  const [positions, setPositions] = useState<Position[]>(c?.positions ?? [blank('First position'), blank('Second position')]);
  const [method, setMethod] = useState((c?.methodological ?? []).join('\n'));
  const [open, setOpen] = useState((c?.unresolved ?? []).join('\n'));
  const [consensus, setConsensus] = useState(c?.consensusNote ?? '');
  const [adding, setAdding] = useState<string | null>(null);
  const [error, setError] = useState('');
  const change = (id: string, patch: Partial<Position>) => setPositions((l) => l.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean);
  const save = async () => {
    if (!title.trim() || !question.trim()) { setError('A title and a central question are needed.'); return; }
    if (positions.filter((p) => p.label.trim()).length < 2) { setError('A controversy needs at least two named positions.'); return; }
    const t = now();
    const value: Controversy = { id: c?.id ?? newId('v'), projectId: data.project.id, createdAt: c?.createdAt ?? t, updatedAt: t, title: title.trim(), centralQuestion: question.trim(), positions: positions.filter((p) => p.label.trim()).map((p) => ({ ...p, grouping: undefined })), methodological: lines(method), unresolved: lines(open), consensusNote: consensus.trim() || undefined, origin: c?.origin === 'demo' ? 'demo' : 'researcher' };
    if (await act(() => store.put('controversies', value), 'Controversy saved.')) { onSaved?.(value); onClose(); }
  };
  return (
    <Dialog wide title={c ? 'Edit controversy' : 'Set out a controversy'} onClose={onClose} onSubmit={() => void save()} footer={<><Button onClick={onClose}>Cancel</Button><Button type="submit" kind="primary">Save</Button></>}>
      <div className="form">
        <Field label="Title" wide>{(p) => <input {...p} value={title} onChange={(e) => setTitle(e.target.value)} />}</Field>
        <Field label="Central question" wide>{(p) => <textarea {...p} rows={2} value={question} onChange={(e) => setQuestion(e.target.value)} />}</Field>
        {positions.map((p, i) => (
          <fieldset key={p.id} className="field-wide"><legend>Position {i + 1}</legend>
            <div className="form"><Field label="Name" wide>{(x) => <input {...x} value={p.label} onChange={(e) => change(p.id, { label: e.target.value })} />}</Field>
              <Field label="Summary" wide>{(x) => <textarea {...x} rows={2} value={p.summary} onChange={(e) => change(p.id, { summary: e.target.value })} />}</Field></div>
            <ul className="chosen">{p.claimIds.map((k) => <li key={k}><span>{claims.get(k)?.normalized}</span>
              <select aria-label="Move claim" value={p.id} onChange={(e) => { const to = e.target.value; setPositions((l) => l.map((q) => q.id === p.id ? { ...q, claimIds: q.claimIds.filter((x) => x !== k) } : q.id === to ? { ...q, claimIds: [...q.claimIds, k] } : q)); }}>{positions.map((q, j) => <option key={q.id} value={q.id}>{q.id === p.id ? 'Move to…' : `Position ${j + 1}`}</option>)}</select>
              <Button kind="quiet" onClick={() => change(p.id, { claimIds: p.claimIds.filter((x) => x !== k) })}>Remove</Button></li>)}</ul>
            {adding === p.id ? <ClaimPicker label="Add a claim" value="" onChange={(k) => { if (k && !p.claimIds.includes(k)) change(p.id, { claimIds: [...p.claimIds, k] }); setAdding(null); }} /> : <p className="actions actions-start"><Button small onClick={() => setAdding(p.id)}>Add claim</Button>{positions.length > 2 && <Button small onClick={() => setPositions(positions.filter((x) => x.id !== p.id))}>Remove position</Button>}</p>}
          </fieldset>
        ))}
        <p className="field-wide"><Button small onClick={() => setPositions([...positions, blank(`Position ${positions.length + 1}`)])}>Add position</Button></p>
        <Field label="Disagreements of method" wide hint="One per line.">{(p) => <textarea {...p} rows={3} value={method} onChange={(e) => setMethod(e.target.value)} />}</Field>
        <Field label="Unresolved issues" wide hint="One per line.">{(p) => <textarea {...p} rows={3} value={open} onChange={(e) => setOpen(e.target.value)} />}</Field>
        <Field label="Note on consensus" wide hint="If most sources agree, say what that agreement rests on.">{(p) => <textarea {...p} rows={2} value={consensus} onChange={(e) => setConsensus(e.target.value)} />}</Field>
      </div>
      {error && <p className="notice notice-error" role="alert">{error}</p>}
    </Dialog>
  );
}
