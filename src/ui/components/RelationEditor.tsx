import { useState } from 'react';
import type { Origin, Relation, RelationBasis, RelationType } from '../../domain/types';
import { RELATIONS, relationTerm } from '../../domain/vocab';
import { formatYear } from '../../domain/dates';
import { shortCitation } from '../../domain/citation';
import { newId, now } from '../../domain/util';
import { relationProblems } from '../../domain/rules';
import { MATCH_LABEL, joinPages, matchQuotation } from '../../analysis/quoteMatch';
import { textsOf, useAct, useData, useIndex, useStore } from '../state';
import { Button, ClaimPicker, Dialog, Field, Select } from './basics';

export type RelationSeed = Partial<Pick<Relation, 'from' | 'to' | 'type' | 'basis' | 'rationale' | 'origin'>>;

export function RelationEditor({ relation, seed, onClose }: { relation?: Relation; seed?: RelationSeed; onClose: () => void }) {
  const data = useData();
  const store = useStore();
  const act = useAct();
  const { claims } = useIndex();
  const init = relation ?? seed ?? {};
  const [f, setF] = useState({
    from: init.from ?? '', to: init.to ?? '', type: init.type ?? ('supports' as RelationType), basis: init.basis ?? ('inferred' as RelationBasis), rationale: init.rationale ?? '',
    evidenceQuote: relation?.evidenceQuote ?? '', evidencePublicationId: relation?.evidencePublicationId ?? '', evidenceLocator: relation?.evidenceLocator ?? '', promptedBy: relation?.promptedBy,
  });
  const [problems, setProblems] = useState<string[]>([]);
  const [check, setCheck] = useState('');
  const set = (patch: Partial<typeof f>) => setF((p) => ({ ...p, ...patch }));
  const documented = f.basis === 'documented';
  const term = relationTerm(f.type);

  const chooseType = (type: RelationType) => set({ type, basis: type === 'influences' ? 'documented' : type === 'similar' ? 'inferred' : f.basis, evidencePublicationId: f.evidencePublicationId || claims.get(f.from)?.publicationId || '' });
  const save = async () => {
    const found = relationProblems(f, data.relations, relation?.id);
    setProblems(found);
    if (found.length) return;
    const origin: Origin = relation?.origin ?? seed?.origin ?? 'researcher';
    const value: Relation = {
      id: relation?.id ?? newId('r'), projectId: data.project.id, from: f.from, to: f.to, type: f.type, basis: f.basis, rationale: f.rationale.trim(),
      evidenceQuote: documented ? f.evidenceQuote.trim() : undefined, evidencePublicationId: documented ? f.evidencePublicationId : undefined, evidenceLocator: documented ? f.evidenceLocator.trim() || undefined : undefined,
      promptedBy: f.promptedBy,
      origin: f.rationale.trim() !== (init.rationale ?? '') ? 'researcher' : origin, createdAt: relation?.createdAt ?? now(),
    };
    if (await act(() => store.put('relations', value), relation ? 'Relation updated.' : 'Relation recorded.')) onClose();
  };
  const verify = async () => {
    const texts = await textsOf(store, data, f.evidencePublicationId);
    if (!texts.length) { setCheck('No text is attached to this publication, so the wording cannot be checked here.'); return; }
    const best = texts.map((t) => matchQuotation(f.evidenceQuote, joinPages(t.pages))).sort((a, b) => b.similarity - a.similarity)[0]!;
    setCheck(MATCH_LABEL[best.kind]);
  };

  return (
    <Dialog wide title={relation ? 'Edit relation' : 'Relate two claims'} onClose={onClose} onSubmit={() => void save()}
      footer={<><Button onClick={onClose}>Cancel</Button><Button type="submit" kind="primary">{relation ? 'Save changes' : 'Record relation'}</Button></>}>
      <div className="form">
        <ClaimPicker label="This claim" value={f.from} exclude={f.to} onChange={(from) => set({ from })} />
        <Field label="Relation" wide hint={term.description}>{(p) => <Select {...p} value={f.type} onChange={chooseType} options={RELATIONS.map((r) => ({ value: r.value, label: r.label.toLowerCase() }))} />}</Field>
        <ClaimPicker label="That claim" value={f.to} exclude={f.from} onChange={(to) => set({ to })} />
        <fieldset className="field-wide radios">
          <legend>Basis</legend>
          <label><input type="radio" name="basis" checked={!documented} disabled={f.type === 'influences'} onChange={() => set({ basis: 'inferred' })} /><span><strong>Inferred.</strong> I see the connection; no source states it.</span></label>
          <label><input type="radio" name="basis" checked={documented} disabled={f.type === 'similar'} onChange={() => set({ basis: 'documented', evidencePublicationId: f.evidencePublicationId || claims.get(f.from)?.publicationId || '' })} /><span><strong>Documented.</strong> A source states the connection, and I can quote it.</span></label>
          {f.type === 'influences' && <p className="hint">Influence is a historical claim, so it can only be recorded with evidence. If you have noticed a resemblance, choose “conceptually similar to”.</p>}
        </fieldset>
        {documented && <>
          <Field label="Words that state the connection" wide>{(p) => <textarea {...p} className="source-type" rows={3} value={f.evidenceQuote} onChange={(e) => { set({ evidenceQuote: e.target.value }); setCheck(''); }} />}</Field>
          <Field label="Found in">{(p) => <select {...p} value={f.evidencePublicationId} onChange={(e) => { set({ evidencePublicationId: e.target.value }); setCheck(''); }}><option value="">Choose…</option>{data.publications.map((x) => <option key={x.id} value={x.id}>{shortCitation(x)}: {x.title}</option>)}</select>}</Field>
          <Field label="Page or locator">{(p) => <input {...p} value={f.evidenceLocator} onChange={(e) => set({ evidenceLocator: e.target.value })} />}</Field>
          <p className="field-wide"><Button small disabled={!f.evidenceQuote.trim() || !f.evidencePublicationId} onClick={() => void verify()}>Check against the attached text</Button> <span role="status" className="hint">{check}</span></p>
        </>}
        {data.ancientSources.some((s) => s.events.length) && <Field label="Prompted by a discovery" wide hint="Choose one only if the later author responds to it.">{(p) => <select {...p} value={f.promptedBy ? `${f.promptedBy.sourceId}/${f.promptedBy.eventId}` : ''} onChange={(e) => { const [sourceId, eventId] = e.target.value.split('/'); set({ promptedBy: sourceId && eventId ? { sourceId, eventId } : undefined }); }}><option value="">Not recorded</option>{data.ancientSources.flatMap((s) => s.events.map((x) => <option key={x.id} value={`${s.id}/${x.id}`}>{formatYear(x.year)}: {x.label}</option>))}</select>}</Field>}
        <Field label="Why do you relate them?" wide>{(p) => <textarea {...p} rows={3} value={f.rationale} onChange={(e) => set({ rationale: e.target.value })} />}</Field>
      </div>
      {problems.length > 0 && <div className="notice notice-error" role="alert">{problems.map((p) => <p key={p}>{p}</p>)}</div>}
    </Dialog>
  );
}
