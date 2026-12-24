import { useState } from 'react';
import type { Argument, ArgumentStep, Foundation, Hypothesis, ID, InferenceStrength, ResearchCase, Standing } from '../../domain/types';
import { STANDINGS, STRENGTHS, strengthLabel } from '../../domain/vocab';
import { basesOf, fallenSteps } from '../../analysis/dependencies';
import { newId, plural, truncate } from '../../domain/util';
import { useData } from '../state';
import { href } from '../router';
import { Button, cx, Dialog, Field, Select } from './basics';
import { LinkList, passageLabel } from './ancient';
import { Grounds, StandingTag } from './research';

/** How far a conclusion is carried: a full bar, then shorter ones, then an open one. */
export function StrengthMark({ strength }: { strength: InferenceStrength }) {
  const w = { follows: 24, probable: 16, possible: 8, leap: 0 }[strength];
  return <svg className="strength-mark" viewBox="0 0 26 8" width="26" height="8" aria-hidden="true"><rect x="1" y="2" width="24" height="4" className="mark-ring" />{w > 0 && <rect x="1" y="2" width={w} height="4" className="mark-fill" />}</svg>;
}
export const StrengthTag = ({ strength }: { strength: InferenceStrength }) => <span className="standing" title={STRENGTHS.find((s) => s.value === strength)?.description}><StrengthMark strength={strength} />{strengthLabel(strength)}</span>;

export function RestsOn({ ids = [], aside = [] }: { ids?: ID[]; aside?: ID[] }) {
  const { foundations } = useData();
  const list = ids.flatMap((id) => foundations.find((f) => f.id === id) ?? []);
  if (!list.length) return null;
  return <p className="links rests"><span className="dim">Rests on</span>{list.map((f) => <a key={f.id} href={href('foundations', f.id)} className={aside.includes(f.id) ? 'aside' : undefined}>{f.title}</a>)}</p>;
}

/** The reasoning for one answer: premises, then what is drawn from them, then what can be said against it. */
export function ArgumentView({ c, h, aside = [] }: { c: ResearchCase; h: Hypothesis; aside?: ID[] }) {
  const data = useData(), a = h.argument;
  if (!a?.steps.length) return null;
  const number = new Map(a.steps.map((s, i) => [s.id, i + 1])), fallen = fallenSteps(data, a.steps, c.evidence, aside);
  const evidence = (id: ID) => c.evidence.find((e) => e.id === id)?.text;
  return (
    <div className="argument">
      <ol className="argument-steps">{a.steps.map((s) => {
        const from = s.from.map((x) => number.get(x)).filter(Boolean), down = fallen.has(s.id);
        return <li key={s.id} className={cx(!!from.length && 'drawn', down && 'fallen')}><span className="step-n">{number.get(s.id)}</span><div>
          <p>{s.text}</p>
          <p className="meta"><span>{from.length ? `From ${from.join(' and ')}` : 'Premise'}</span>{s.strength && from.length > 0 && <StrengthTag strength={s.strength} />}{s.standing && !from.length && <StandingTag standing={s.standing} />}{down && <strong>No longer carried</strong>}</p>
          {s.evidenceIds.map((id) => evidence(id) && <p key={id} className="hint">Evidence: {evidence(id)}</p>)}
          <RestsOn ids={s.restsOn} aside={aside} /><Grounds refs={s.refs} sourceRefs={s.sourceRefs} findingIds={s.findingIds} claimIds={s.claimIds} />
        </div></li>; })}</ol>
      {a.objections.length > 0 && <><h4>Objections</h4><ul className="objections">{a.objections.map((o) => <li key={o.id}>{o.against && number.has(o.against) && <span className="dim">Against step {number.get(o.against)}. </span>}{o.text}{o.reply && <p><span className="dim">In reply:</span> {o.reply}</p>}<Grounds refs={o.refs} sourceRefs={o.sourceRefs} findingIds={o.findingIds} claimIds={o.claimIds} /></li>)}</ul></>}
      {a.weaknesses.length > 0 && <><h4>Unresolved weaknesses</h4><ul className="bullets">{a.weaknesses.map((w) => <li key={w}>{w}</li>)}</ul></>}
    </div>
  );
}

/** Which pieces of evidence belong together because they share a foundation or a passage. */
export function Independence({ c }: { c: ResearchCase }) {
  const data = useData(), groups = basesOf(data, c), tied = groups.filter((g) => g.evidence.length > 1);
  if (c.evidence.length < 2) return null;
  return <section className="block"><h2>How independent is the evidence?</h2>
    <p>{tied.length ? <>The {plural(c.evidence.length, 'piece')} of evidence fall into <strong>{plural(groups.length, 'group')}</strong> that share no recorded foundation or passage. Pieces in one group are not separate witnesses: if what they share is wrong, all of them lose their force.</> : 'No two pieces share a recorded foundation or passage. That is what has been recorded, not a proof that they are independent.'}</p>
    {tied.length > 0 && <ul className="bases">{tied.map((g, i) => <li key={i}><p><strong>{plural(g.evidence.length, 'piece')}</strong> tied by {[...g.foundations.flatMap((id) => { const f = data.foundations.find((x) => x.id === id); return f ? [<a key={id} href={href('foundations', id)}>{f.title}</a>] : []; }), ...g.passages.flatMap((id) => { const s = data.ancientSources.find((x) => x.passages.some((p) => p.id === id)); return s ? [<a key={id} href={href('sources', s.id)}>{passageLabel(data.ancientSources, { sourceId: s.id, passageId: id })}</a>] : []; })].flatMap((x, j) => (j ? ['; ', x] : [x]))}</p>
      <ul className="bullets">{g.evidence.map((e) => <li key={e.id}>{e.text}</li>)}</ul></li>)}</ul>}
  </section>;
}

export const FoundationLinks = ({ value, onChange, leave }: { value: ID[]; onChange: (v: ID[]) => void; leave?: ID }) => {
  const { foundations } = useData(), options = foundations.filter((f) => f.id !== leave);
  return <LinkList label="Link a foundation" items={value.map((id) => ({ key: id, text: foundations.find((f) => f.id === id)?.title ?? '' }))} options={options.map((f: Foundation) => ({ value: f.id, label: f.title }))} onAdd={(v) => onChange([...value, v])} onRemove={(v) => onChange(value.filter((x) => x !== v))} />;
};

export function ArgumentEditor({ c, h, onClose, onSave }: { c: ResearchCase; h: Hypothesis; onClose: () => void; onSave: (a?: Argument) => void }) {
  const { foundations } = useData();
  const blank = (): ArgumentStep => ({ id: newId('g'), text: '', from: [], standing: 'attested', strength: 'probable', evidenceIds: [], restsOn: [], sourceRefs: [], refs: [] });
  const [steps, setSteps] = useState<ArgumentStep[]>(h.argument?.steps.length ? h.argument.steps : [blank()]);
  const [objections, setObjections] = useState(h.argument?.objections ?? []);
  const [weak, setWeak] = useState((h.argument?.weaknesses ?? []).join('\n'));
  const [error, setError] = useState('');
  const set = (id: ID, p: Partial<ArgumentStep>) => setSteps(steps.map((s) => (s.id === id ? { ...s, ...p } : s)));
  const remove = (id: ID) => { setSteps(steps.filter((s) => s.id !== id).map((s) => ({ ...s, from: s.from.filter((x) => x !== id) }))); setObjections(objections.map((o) => (o.against === id ? { ...o, against: undefined } : o))); };
  const save = () => {
    const written = steps.filter((s) => s.text.trim()), kept = new Set(written.map((s) => s.id));
    if (!written.length) { if (h.argument) onSave(undefined); else setError('Write at least one premise.'); return; }
    onSave({
      steps: written.map((s) => { const from = s.from.filter((x) => kept.has(x)); return { ...s, text: s.text.trim(), from, standing: from.length ? undefined : s.standing ?? 'attested', strength: from.length ? s.strength ?? 'probable' : undefined }; }),
      objections: objections.filter((o) => o.text.trim()).map((o) => ({ ...o, against: o.against && kept.has(o.against) ? o.against : undefined, reply: o.reply?.trim() || undefined })), weaknesses: weak.split('\n').map((x) => x.trim()).filter(Boolean),
    });
  };
  return <Dialog wide title={`Argument for “${truncate(h.label, 60)}”`} onClose={onClose} onSubmit={save} footer={<><Button onClick={onClose}>Cancel</Button><Button type="submit" kind="primary">Save</Button></>}>
    <p className="hint">Write each premise and each conclusion as a separate step. A step that is drawn from earlier ones says how firmly it follows. A step drawn from nothing is a premise and says how it is known.</p>
    {steps.map((s, i) => <fieldset key={s.id} className="step-edit"><legend>Step {i + 1}</legend>
      <textarea aria-label={`Step ${i + 1}`} rows={2} value={s.text} onChange={(e) => set(s.id, { text: e.target.value })} />
      {i > 0 && <div className="checks checks-row" role="group" aria-label={`Step ${i + 1} is drawn from`}><span className="dim">Drawn from</span>{steps.slice(0, i).map((x, j) => <label key={x.id} className="check"><input type="checkbox" checked={s.from.includes(x.id)} onChange={(e) => set(s.id, { from: e.target.checked ? [...s.from, x.id] : s.from.filter((y) => y !== x.id) })} /> {j + 1}</label>)}</div>}
      <div className="form-grid">{s.from.length ? <Field label="How firmly it follows" hint={STRENGTHS.find((x) => x.value === (s.strength ?? 'probable'))?.description}>{(p) => <Select {...p} value={s.strength ?? 'probable'} onChange={(strength: InferenceStrength) => set(s.id, { strength })} options={STRENGTHS} />}</Field>
        : <Field label="How it is known" hint={STANDINGS.find((x) => x.value === (s.standing ?? 'attested'))?.description}>{(p) => <Select {...p} value={s.standing ?? 'attested'} onChange={(standing: Standing) => set(s.id, { standing })} options={STANDINGS} />}</Field>}
        <Field label="Evidence">{() => <LinkList label="Link evidence of this case" items={s.evidenceIds.map((id) => ({ key: id, text: truncate(c.evidence.find((e) => e.id === id)?.text ?? '', 60) }))} options={c.evidence.map((e) => ({ value: e.id, label: truncate(e.text, 90) }))} onAdd={(v) => set(s.id, { evidenceIds: [...s.evidenceIds, v] })} onRemove={(v) => set(s.id, { evidenceIds: s.evidenceIds.filter((x) => x !== v) })} />}</Field>
        {foundations.length > 0 && <Field label="Rests on">{() => <FoundationLinks value={s.restsOn} onChange={(restsOn) => set(s.id, { restsOn })} />}</Field>}</div>
      {steps.length > 1 && <Button kind="quiet" aria-label={`Remove step ${i + 1}`} onClick={() => remove(s.id)}>Remove</Button>}
    </fieldset>)}
    <p><Button small onClick={() => setSteps([...steps, { ...blank(), from: steps.length ? [steps.at(-1)!.id] : [] }])}>Add a step</Button></p>
    <fieldset><legend>Objections</legend>{objections.map((o, i) => <div key={o.id} className="hyp-edit">
      <select aria-label={`Objection ${i + 1} is against`} value={o.against ?? ''} onChange={(e) => setObjections(objections.map((x) => (x.id === o.id ? { ...x, against: e.target.value || undefined } : x)))}><option value="">The whole argument</option>{steps.map((s, j) => <option key={s.id} value={s.id}>Step {j + 1}</option>)}</select>
      <textarea aria-label={`Objection ${i + 1}`} placeholder="Objection" rows={2} value={o.text} onChange={(e) => setObjections(objections.map((x) => (x.id === o.id ? { ...x, text: e.target.value } : x)))} />
      <textarea aria-label={`Reply to objection ${i + 1}`} placeholder="What can be said in return" rows={2} value={o.reply ?? ''} onChange={(e) => setObjections(objections.map((x) => (x.id === o.id ? { ...x, reply: e.target.value } : x)))} />
      <Button kind="quiet" aria-label={`Remove objection ${i + 1}`} onClick={() => setObjections(objections.filter((x) => x.id !== o.id))}>Remove</Button></div>)}
      <Button small onClick={() => setObjections([...objections, { id: newId('g'), text: '', refs: [], sourceRefs: [] }])}>Add an objection</Button></fieldset>
    <Field label="Unresolved weaknesses" hint="One in each line." wide>{(p) => <textarea {...p} rows={3} value={weak} onChange={(e) => setWeak(e.target.value)} />}</Field>
    {error && <p className="notice notice-error" role="alert">{error}</p>}
  </Dialog>;
}
