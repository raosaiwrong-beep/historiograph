import { useState } from 'react';
import type { CaseEvidence, Hypothesis, ID, Rating, ResearchCase } from '../../domain/types';
import { causeLabel, EVIDENCE_KINDS, RATINGS, ratingLabel } from '../../domain/vocab';
import { formatYear } from '../../domain/dates';
import { newId, now, plural } from '../../domain/util';
import { ratingOf, separates } from '../../analysis/cases';
import { isDropped, tallyWithout, closure } from '../../analysis/dependencies';
import { useAct, useData, useStore } from '../state';
import { go, href } from '../router';
import { ArgumentEditor, ArgumentView, FoundationLinks, Independence, RestsOn } from '../components/arguments';
import { Button, Confirm, cx, Dialog, Empty, Field, PageHeader, Select, Switch } from '../components/basics';
import { KindTag, LinkList, PublicationSelect } from '../components/ancient';
import { Grounds } from '../components/research';

export function Cases({ id }: { id?: string }) {
  const { cases } = useData();
  const [adding, setAdding] = useState(false);
  const current = cases.find((c) => c.id === id);
  if (id) return current ? <CaseView key={current.id} c={current} /> : <div className="view"><Empty title="This case no longer exists" actions={<a className="btn" href={href('cases')}>All cases</a>} /></div>;
  return (
    <div className="view">
      <PageHeader title="Case studies" lead="Open problems with rival answers. Weigh the evidence yourself and compare your judgement with the one recorded." actions={<Button onClick={() => setAdding(true)}>New case</Button>} />
      {cases.length ? <ul className="index">{cases.map((c) => <li key={c.id}><a href={href('cases', c.id)}><span className="index-title">{c.title}</span><span className="index-text">{c.question}</span>
        <span className="meta"><span>{plural(c.hypotheses.length, 'rival answer')}</span><span>{plural(c.evidence.length, 'piece')} of evidence</span>{c.steps.length > 0 && <span>{c.steps.filter((s) => s.done).length} of {plural(c.steps.length, 'step')} done</span>}{c.conclusion && <span>Your conclusion is recorded</span>}</span></a></li>)}</ul>
        : <Empty title="No cases yet" actions={<Button onClick={() => setAdding(true)}>New case</Button>}>A case starts from a question with at least two possible answers. Each piece of evidence is then weighed against every answer, not only against the one you prefer.</Empty>}
      {adding && <CaseEditor onClose={() => setAdding(false)} onSaved={(c) => go('cases', c.id)} />}
    </div>
  );
}

export const RatingMark = ({ rating }: { rating: Rating }) => (
  <svg className="rating-mark" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
    {rating === 'favours' && <circle cx="6" cy="6" r="4.75" className="mark-fill" />}
    {rating === 'compatible' && <circle cx="6" cy="6" r="4.4" className="mark-ring" />}
    {rating === 'against' && <path d="M2 2l8 8M10 2l-8 8" className="mark-ring" />}
    {rating === 'silent' && <path d="M3 6h6" className="mark-ring" />}
  </svg>
);

function CaseView({ c }: { c: ResearchCase }) {
  const data = useData();
  const store = useStore();
  const act = useAct();
  const [aside, setAside] = useState<ID[]>([]);
  const [arguing, setArguing] = useState<Hypothesis | null>(null);
  const [mode, setMode] = useState<'recorded' | 'own'>('recorded');
  const [dialog, setDialog] = useState<'edit' | 'evidence' | 'delete' | CaseEvidence | null>(null);
  const [conclusion, setConclusion] = useState(c.conclusion ?? '');
  const [step, setStep] = useState('');
  const save = (patch: Partial<ResearchCase>, done?: string) => act(() => store.put('cases', { ...c, ...patch, updatedAt: now() }), done);
  const rate = (e: CaseEvidence, h: Hypothesis, r: string) => {
    const own = { ...e.own };
    if (r) own[h.id] = r as Rating; else delete own[h.id];
    void save({ evidence: c.evidence.map((x) => (x.id === e.id ? { ...x, own } : x)) });
  };
  const upsert = (e: CaseEvidence) => save({ evidence: c.evidence.some((x) => x.id === e.id) ? c.evidence.map((x) => (x.id === e.id ? e : x)) : [...c.evidence, e] }, 'Evidence saved.').then((ok) => { if (ok) setDialog(null); });
  const letter = (i: number) => String.fromCharCode(65 + i);
  // Foundations that this case uses, directly or by way of others.
  const here = closure(data.foundations, [...c.evidence.flatMap((e) => e.restsOn ?? []), ...c.hypotheses.flatMap((h) => h.argument?.steps.flatMap((s) => s.restsOn) ?? [])]), bases = data.foundations.filter((f) => here.has(f.id));
  const own = mode === 'own', judged = c.evidence.reduce((n, e) => n + Object.keys(e.own ?? {}).length, 0);
  return (
    <div className="view view-wide">
      <PageHeader back={{ href: href('cases'), label: 'Case studies' }} title={c.title} lead={c.question} actions={<Button onClick={() => setDialog('edit')}>Edit case</Button>} />
      {c.background && c.background.split('\n\n').map((p, i) => <p key={i} className="description">{p}</p>)}

      <section className="block"><h2>Rival answers</h2>
        {bases.length > 0 && <div className="suppose"><Field label="Suppose this were wrong" hint="Evidence and steps that rest on it are set aside below. Nothing is changed in the project.">{(p) => <select {...p} value="" onChange={(e) => { if (e.target.value) setAside([...aside, e.target.value]); }}><option value="">Choose a foundation…</option>{bases.filter((f) => !aside.includes(f.id)).map((f) => <option key={f.id} value={f.id}>{f.title}</option>)}</select>}</Field>
          {aside.length > 0 && <div className="tags" role="status">{aside.map((x) => { const f = bases.find((y) => y.id === x); return f && <span key={x} className="tag">Set aside: {f.title}<button type="button" aria-label={`Count ${f.title} again`} onClick={() => setAside(aside.filter((y) => y !== x))}>×</button></span>; })}</div>}</div>}
        <ol className="hypotheses">{c.hypotheses.map((h, i) => <li key={h.id}><span className="hyp-letter">{letter(i)}</span><div><h3>{h.label}</h3><p>{h.summary}</p>{h.heldBy && <p className="hint">{h.heldBy}</p>}<Grounds refs={h.refs} claimIds={h.claimIds} />
          {h.argument && <details className="argument-open" open={aside.length > 0 || undefined}><summary>The argument in {plural(h.argument.steps.length, 'step')}</summary><ArgumentView c={c} h={h} aside={aside} /></details>}
          <p className="actions actions-start"><a href={href('trace', `${c.id}.${h.id}`)}>Trace to its sources</a><Button kind="quiet" aria-label={`${h.argument ? 'Edit argument' : 'Write out the argument'} for ${h.label}`} onClick={() => setArguing(h)}>{h.argument ? 'Edit argument' : 'Write out the argument'}</Button></p></div></li>)}</ol>
      </section>

      <section className="block"><div className="block-head"><h2>Evidence weighed against each answer</h2><div className="actions"><Switch label="Whose judgement" value={mode} onChange={setMode} options={[{ value: 'recorded', label: 'As recorded' }, { value: 'own', label: 'Your judgement' }]} /><Button small onClick={() => setDialog('evidence')}>Add evidence</Button></div></div>
        <p className="hint">{own ? 'Choose for every answer whether the evidence favours it, fits it, or counts against it. Cells you leave alone keep the recorded judgement.' : RATINGS.map((r) => `${r.label}: ${r.description.replace(/^./, (x) => x.toLowerCase())}`).join(' ')}</p>
        {c.evidence.length > 0 && <div className="matrix-wrap" tabIndex={0} role="region" aria-label="Evidence and answers">
          <table className="matrix weigh" role="table"><thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Evidence</th>{c.hypotheses.map((h, i) => <th key={h.id} scope="col" role="columnheader"><strong>{letter(i)}</strong> {h.label}</th>)}</tr></thead>
            <tbody role="rowgroup">{c.evidence.map((e) => <tr key={e.id} role="row" className={cx(isDropped(data, e.restsOn, aside) && 'dropped')}><th scope="row" role="rowheader"><p>{e.text}</p><p className="meta"><KindTag kind={e.kind} />{isDropped(data, e.restsOn, aside) && <strong>Set aside</strong>}{!separates(e, c.hypotheses, own) && <span>Does not separate the answers</span>}<Button kind="quiet" aria-label={`Edit evidence: ${e.text.slice(0, 60)}`} onClick={() => setDialog(e)}>Edit</Button></p>{e.why && <p className="hint">{e.why}</p>}<Grounds refs={e.refs} sourceRefs={e.sourceRefs} claimIds={e.claimIds} findingIds={e.findingIds} /><RestsOn ids={e.restsOn} aside={aside} /></th>
              {c.hypotheses.map((h, i) => { const r = ratingOf(e, h.id, own), differs = !!e.own?.[h.id] && e.own[h.id] !== e.ratings[h.id]; return <td key={h.id} role="cell" data-letter={letter(i)}>{own ? <>
                <select aria-label={`Answer ${letter(i)}, evidence: ${e.text.slice(0, 60)}`} value={e.own?.[h.id] ?? ''} onChange={(x) => rate(e, h, x.target.value)}><option value="">{ratingLabel(ratingOf(e, h.id, false))} (recorded)</option>{RATINGS.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}</select>{differs && <span className="hint-line">Recorded: {ratingLabel(ratingOf(e, h.id, false)).toLowerCase()}</span>}</>
                : <span className={`rating rating-${r}`}><RatingMark rating={r} />{ratingLabel(r)}</span>}</td>; })}</tr>)}</tbody>
            <tfoot role="rowgroup"><tr role="row"><th scope="row" role="rowheader">Pieces against / in favour{aside.length > 0 && `, without ${c.evidence.filter((e) => isDropped(data, e.restsOn, aside)).length} set aside`}</th>{c.hypotheses.map((h, i) => { const t = tallyWithout(data, c, h.id, aside, own); return <td key={h.id} role="cell" data-letter={letter(i)}>{t.against} / {t.favours}</td>; })}</tr></tfoot></table></div>}
        <p className="hint">The sums do not decide the question, because the pieces differ in weight and may depend on each other. An answer is in trouble when one strong piece speaks against it.{judged > 0 && ` You have judged ${plural(judged, 'cell')}.`}</p>
      </section>

      <Independence c={c} />

      {c.history.length > 0 && <section className="block"><h2>How the answer has changed</h2><ol className="events">{[...c.history].sort((a, b) => a.year - b.year).map((s) => <li key={s.id}><span className="yr">{s.yearLabel ?? formatYear(s.year)}</span><div><p><strong>{s.view}</strong></p><p>{s.why}</p><p className="meta"><span className="kind-cause">{causeLabel(s.cause)}</span></p><Grounds refs={s.refs} claimIds={s.claimIds} /></div></li>)}</ol></section>}

      {c.assessment && <section className="block"><h2>Where the question stands</h2>{c.assessment.split('\n\n').map((p, i) => <p key={i}>{p}</p>)}
        {c.unresolved.length > 0 && <><h3>Unresolved</h3><ul className="bullets">{c.unresolved.map((x) => <li key={x}>{x}</li>)}</ul></>}
        {c.decisive.length > 0 && <><h3>What would decide it</h3><ul className="bullets">{c.decisive.map((x) => <li key={x}>{x}</li>)}</ul></>}
        {c.inaccessible.length > 0 && <><h3>Could not be consulted</h3><ul className="bullets">{c.inaccessible.map((x) => <li key={x}>{x}</li>)}</ul></>}
      </section>}

      <section className="block"><h2>Investigate it</h2>
        <ol className="steps">{c.steps.map((s) => <li key={s.id}><label className="check"><input type="checkbox" checked={!!s.done} onChange={(e) => void save({ steps: c.steps.map((x) => (x.id === s.id ? { ...x, done: e.target.checked } : x)) })} /> <span>{s.text}</span></label></li>)}</ol>
        <form className="inline-form" onSubmit={(e) => { e.preventDefault(); if (step.trim()) void save({ steps: [...c.steps, { id: newId('t'), text: step.trim() }] }).then((ok) => { if (ok) setStep(''); }); }}><input aria-label="New step" placeholder="Add a step" value={step} onChange={(e) => setStep(e.target.value)} /><Button type="submit" disabled={!step.trim()}>Add</Button></form>
        <Field label="Your conclusion" hint="Say which answer you prefer, how firmly, and what would change your mind.">{(p) => <textarea {...p} rows={4} value={conclusion} onChange={(e) => setConclusion(e.target.value)} />}</Field>
        <p className="actions actions-start"><Button kind="primary" disabled={conclusion.trim() === (c.conclusion ?? '')} onClick={() => void save({ conclusion: conclusion.trim() || undefined }, 'Conclusion saved.')}>Save conclusion</Button></p>
      </section>
      <p><Button kind="danger" onClick={() => setDialog('delete')}>Delete case</Button></p>

      {arguing && <ArgumentEditor c={c} h={arguing} onClose={() => setArguing(null)} onSave={(argument) => void save({ hypotheses: c.hypotheses.map((x) => (x.id === arguing.id ? { ...x, argument } : x)) }, argument ? 'Argument saved.' : 'Argument deleted.').then((ok) => { if (ok) setArguing(null); })} />}
      {dialog === 'edit' && <CaseEditor c={c} onClose={() => setDialog(null)} />}
      {dialog === 'delete' && <Confirm title={`Delete “${c.title}”?`} action="Delete case" onClose={() => setDialog(null)} onConfirm={() => { void act(() => store.removeResearch('cases', c.id), 'Case deleted.'); go('cases'); }}><p>Its answers, evidence and your judgements are deleted with it. Claims, sources and findings stay.</p></Confirm>}
      {(dialog === 'evidence' || (dialog && typeof dialog === 'object')) && <EvidenceEditor c={c} e={dialog === 'evidence' ? undefined : dialog} onClose={() => setDialog(null)} onSave={(e) => void upsert(e)} onDelete={dialog === 'evidence' ? undefined : () => { const gone = dialog.id; void save({ evidence: c.evidence.filter((x) => x.id !== gone), hypotheses: c.hypotheses.map((h) => (h.argument ? { ...h, argument: { ...h.argument, steps: h.argument.steps.map((s) => ({ ...s, evidenceIds: s.evidenceIds.filter((x) => x !== gone) })) } } : h)) }, 'Evidence deleted.').then((ok) => { if (ok) setDialog(null); }); }} />}
    </div>
  );
}

function CaseEditor({ c, onClose, onSaved }: { c?: ResearchCase; onClose: () => void; onSaved?: (c: ResearchCase) => void }) {
  const data = useData();
  const store = useStore();
  const act = useAct();
  const blank = (): Hypothesis => ({ id: newId('h'), label: '', summary: '', claimIds: [], refs: [] });
  const [f, setF] = useState({ title: c?.title ?? '', question: c?.question ?? '', background: c?.background ?? '', assessment: c?.assessment ?? '' });
  const [hyps, setHyps] = useState<Hypothesis[]>(c?.hypotheses ?? [blank(), blank()]);
  const [error, setError] = useState('');
  const save = async () => {
    const hypotheses = hyps.filter((h) => h.label.trim());
    if (!f.title.trim() || !f.question.trim()) { setError('A case needs a title and a question.'); return; }
    if (hypotheses.length < 2) { setError('Name at least two rival answers.'); return; }
    const t = now(), kept = new Set(hypotheses.map((h) => h.id));
    const only = (r?: Record<string, Rating>) => r && Object.fromEntries(Object.entries(r).filter(([k]) => kept.has(k)));
    const value: ResearchCase = { ...(c ?? { id: newId('s'), projectId: data.project.id, evidence: [], history: [], unresolved: [], steps: [], decisive: [], inaccessible: [], origin: 'researcher', createdAt: t }), ...f, hypotheses, updatedAt: t };
    value.evidence = value.evidence.map((e) => ({ ...e, ratings: only(e.ratings)!, own: only(e.own) }));
    if (await act(() => store.put('cases', value), 'Case saved.')) { onSaved?.(value); onClose(); }
  };
  const area = (k: keyof typeof f, label: string, rows: number) => <Field label={label} wide>{(p) => <textarea {...p} rows={rows} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />}</Field>;
  const set = (id: string, p: Partial<Hypothesis>) => setHyps(hyps.map((h) => (h.id === id ? { ...h, ...p } : h)));
  return <Dialog wide title={c ? 'Edit case' : 'New case'} onClose={onClose} onSubmit={() => void save()} footer={<><Button onClick={onClose}>Cancel</Button><Button type="submit" kind="primary">Save</Button></>}>
    <Field label="Case title">{(p) => <input {...p} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />}</Field>
    {area('question', 'Question to decide', 2)}{area('background', 'Background', 3)}
    <fieldset><legend>Rival answers</legend>{hyps.map((h, i) => <div key={h.id} className="hyp-edit"><input aria-label={`Answer ${i + 1}`} placeholder="Answer" value={h.label} onChange={(e) => set(h.id, { label: e.target.value })} /><textarea aria-label={`What answer ${i + 1} says`} placeholder="What it says" rows={2} value={h.summary} onChange={(e) => set(h.id, { summary: e.target.value })} />{hyps.length > 2 && <Button kind="quiet" aria-label={`Remove answer ${i + 1}`} onClick={() => setHyps(hyps.filter((x) => x.id !== h.id))}>Remove</Button>}</div>)}
      <Button small onClick={() => setHyps([...hyps, blank()])}>Add an answer</Button></fieldset>
    {c && area('assessment', 'Where the question stands', 4)}
    {error && <p className="notice notice-error" role="alert">{error}</p>}
  </Dialog>;
}

function EvidenceEditor({ c, e, onClose, onSave, onDelete }: { c: ResearchCase; e?: CaseEvidence; onClose: () => void; onSave: (e: CaseEvidence) => void; onDelete?: () => void }) {
  const data = useData();
  const [f, setF] = useState({ text: e?.text ?? '', why: e?.why ?? '', kind: e?.kind ?? ('textual' as CaseEvidence['kind']), ratings: e?.ratings ?? {}, sourceRefs: e?.sourceRefs ?? [], findingIds: e?.findingIds ?? [], restsOn: e?.restsOn ?? [], publicationId: e?.refs[0]?.publicationId, locator: e?.refs[0]?.locator ?? '' });
  const [error, setError] = useState('');
  const save = () => {
    if (!f.text.trim()) { setError('Say what the evidence is.'); return; }
    const first = f.publicationId || f.locator.trim() ? [{ ...e?.refs[0], publicationId: f.publicationId, locator: f.locator.trim() || undefined }] : [];
    onSave({ ...(e ?? { id: newId('e'), claimIds: [], origin: 'researcher' }), text: f.text.trim(), why: f.why.trim() || undefined, kind: f.kind, ratings: f.ratings, sourceRefs: f.sourceRefs, findingIds: f.findingIds, restsOn: f.restsOn.length ? f.restsOn : undefined, refs: [...first, ...(e?.refs.slice(1) ?? [])] });
  };
  return <Dialog wide title={e ? 'Edit evidence' : 'Add evidence'} onClose={onClose} onSubmit={save} footer={<>{onDelete && <Button kind="danger" onClick={onDelete}>Delete</Button>}<Button onClick={onClose}>Cancel</Button><Button type="submit" kind="primary">Save</Button></>}>
    <Field label="Evidence" error={error}>{(p) => <textarea {...p} rows={3} value={f.text} onChange={(x) => setF({ ...f, text: x.target.value })} />}</Field>
    <Field label="Kind">{(p) => <Select {...p} value={f.kind} onChange={(kind) => setF({ ...f, kind })} options={EVIDENCE_KINDS} />}</Field>
    <fieldset className="form"><legend>What it means for each answer</legend>{c.hypotheses.map((h) => <Field key={h.id} label={h.label}>{(p) => <Select {...p} value={f.ratings[h.id] ?? 'silent'} onChange={(r) => setF({ ...f, ratings: { ...f.ratings, [h.id]: r } })} options={RATINGS} />}</Field>)}</fieldset>
    <Field label="Reasoning">{(p) => <textarea {...p} rows={2} value={f.why} onChange={(x) => setF({ ...f, why: x.target.value })} />}</Field>
    {data.ancientSources.length > 0 && <Field label="Primary sources">{() => <LinkList label="Link a primary source" items={f.sourceRefs.map((r) => ({ key: r.sourceId, text: data.ancientSources.find((s) => s.id === r.sourceId)?.title ?? '' }))} options={data.ancientSources.map((s) => ({ value: s.id, label: s.title }))} onAdd={(v) => setF({ ...f, sourceRefs: [...f.sourceRefs, { sourceId: v }] })} onRemove={(v) => setF({ ...f, sourceRefs: f.sourceRefs.filter((r) => r.sourceId !== v) })} />}</Field>}
    {data.findings.length > 0 && <Field label="Corpus findings">{() => <LinkList label="Link a finding" items={f.findingIds.map((i) => ({ key: i, text: data.findings.find((x) => x.id === i)?.title ?? '' }))} options={data.findings.map((x) => ({ value: x.id, label: x.title }))} onAdd={(v) => setF({ ...f, findingIds: [...f.findingIds, v] })} onRemove={(v) => setF({ ...f, findingIds: f.findingIds.filter((i) => i !== v) })} />}</Field>}
    {data.foundations.length > 0 && <Field label="Rests on" hint="What must hold for this piece to count.">{() => <FoundationLinks value={f.restsOn} onChange={(restsOn) => setF({ ...f, restsOn })} />}</Field>}
    <Field label="Stated in">{(p) => <PublicationSelect {...p} value={f.publicationId} onChange={(publicationId) => setF({ ...f, publicationId })} />}</Field>
    <Field label="Page or locator">{(p) => <input {...p} value={f.locator} onChange={(x) => setF({ ...f, locator: x.target.value })} />}</Field>
  </Dialog>;
}
