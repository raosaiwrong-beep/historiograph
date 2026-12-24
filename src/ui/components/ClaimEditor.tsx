import { useEffect, useMemo, useState } from 'react';
import type { Claim, EvidenceItem, Origin, SourceAnchor, SourceText } from '../../domain/types';
import { CLAIM_TYPES, CONFIDENCES, EVIDENCE_KINDS } from '../../domain/vocab';
import { formatYear, parseYear } from '../../domain/dates';
import { shortCitation } from '../../domain/citation';
import { newId, now } from '../../domain/util';
import { applyEdit, locateClaim, placeFor } from '../../domain/rules';
import { MATCH_LABEL } from '../../analysis/quoteMatch';
import type { Change } from '../../storage/store';
import { resolveConcepts, textsOf, useAct, useData, useIndex, useStore } from '../state';
import { Button, Dialog, Field, OriginTag, Select, TagInput } from './basics';
import { LinkList, passageLabel } from './ancient';

export interface ClaimSeed {
  publicationId?: string; quotation?: string; anchor?: SourceAnchor; normalized?: string; normalizedOrigin?: Origin; origin?: Origin;
  page?: string; locator?: string; type?: Claim['type']; confidence?: Claim['confidence']; concepts?: string[]; attributedTo?: string;
}

/** Creates or edits a claim. Machine proposals arrive as a seed and are saved only from here. */
export function ClaimEditor({ claim, seed, onClose, onSaved }: { claim?: Claim; seed?: ClaimSeed; onClose: () => void; onSaved?: (c: Claim) => void }) {
  const data = useData();
  const store = useStore();
  const act = useAct();
  const { pubs, concepts, sources } = useIndex();
  const from = claim ?? seed ?? {};
  const [f, setF] = useState(() => ({
    publicationId: from.publicationId ?? '', quotation: from.quotation ?? '', normalized: from.normalized ?? '',
    page: from.page ?? '', locator: from.locator ?? '', attributedTo: from.attributedTo ?? '',
    type: from.type ?? ('interpretive' as Claim['type']), confidence: from.confidence ?? ('moderate' as Claim['confidence']),
    discipline: claim?.discipline ?? pubs.get(from.publicationId ?? '')?.discipline ?? data.project.discipline,
    concepts: claim ? claim.conceptIds.map((i) => concepts.get(i)?.name).filter((n): n is string => !!n) : seed?.concepts ?? [],
    start: claim?.periodStart != null ? formatYear(claim.periodStart) : '', end: claim?.periodEnd != null ? formatYear(claim.periodEnd) : '', periodLabel: claim?.periodLabel ?? '',
    sourceRefs: claim?.sourceRefs ?? [], nameIds: claim?.nameIds ?? [],
    evidence: claim?.evidence ?? ([] as EvidenceItem[]), notes: claim?.notes ?? '',
  }));
  const [tried, setTried] = useState(false);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));

  const [texts, setTexts] = useState<SourceText[]>([]);
  useEffect(() => { let live = true; if (f.publicationId) void textsOf(store, data, f.publicationId).then((t) => { if (live) setTexts(t); }); else setTexts([]); return () => { live = false; }; }, [f.publicationId, data.sources, store]);
  const found = useMemo(() => (f.quotation.trim() && texts.length ? locateClaim(f.quotation, texts, from.anchor?.sourceId) : null), [f.quotation, texts, from.anchor?.sourceId]);

  const start = f.start.trim() ? parseYear(f.start) : null, end = f.end.trim() ? parseYear(f.end) : null;
  const errors = {
    publicationId: f.publicationId ? '' : 'Choose the publication in which the claim is made.',
    normalized: f.normalized.trim() ? '' : 'Restate the claim in one sentence.',
    start: f.start.trim() && start === null ? 'Enter a year, such as 430 BCE.' : '',
    end: f.end.trim() && end === null ? 'Enter a year, such as 1882.' : start !== null && end !== null && end < start ? 'The period ends before it begins.' : '',
  };
  const show = (k: keyof typeof errors) => (tried ? errors[k] : '');
  const usePlace = () => {
    if (!found?.sourceId || !found.label) return;
    const p = placeFor(sources.get(found.sourceId)!, found.label);
    setF((x) => ({ ...x, page: p.page ?? '', locator: p.locator ?? '' }));
  };

  const save = async () => {
    setTried(true);
    if (Object.values(errors).some(Boolean)) return;
    const k = resolveConcepts(f.concepts, data);
    const t = now();
    const origin = claim?.origin ?? seed?.origin ?? 'researcher';
    const changedReading = f.normalized.trim() !== (claim?.normalized ?? seed?.normalized ?? '');
    const base: Claim = {
      id: claim?.id ?? newId('c'), projectId: data.project.id, createdAt: claim?.createdAt ?? t, updatedAt: t,
      status: claim?.status ?? 'unverified', history: claim?.history ?? [], origin,
      normalizedOrigin: changedReading ? 'researcher' : claim?.normalizedOrigin ?? seed?.normalizedOrigin ?? 'researcher',
      publicationId: f.publicationId, quotation: f.quotation.trim(), anchor: claim?.anchor ?? seed?.anchor,
      normalized: f.normalized.trim(), attributedTo: f.attributedTo.trim() || undefined, page: f.page.trim().replace(/^pp?\.\s*/i, '') || undefined, locator: f.locator.trim() || undefined,
      type: f.type, discipline: f.discipline.trim() || undefined, periodStart: start, periodEnd: end, periodLabel: f.periodLabel.trim() || undefined,
      conceptIds: k.ids, sourceRefs: f.sourceRefs.length ? f.sourceRefs : undefined, nameIds: f.nameIds.length ? f.nameIds : undefined, evidence: f.evidence.filter((e) => e.text.trim()), confidence: f.confidence, notes: f.notes.trim() || undefined,
    };
    const value = applyEdit(base, claim, texts);
    const ok = await act(() => store.commit([...k.changes, { op: 'put', in: 'claims', value } as Change]), claim ? 'Claim updated.' : 'Claim recorded.');
    if (ok) { onSaved?.(value); onClose(); }
  };
  const evidence = (id: string, patch: Partial<EvidenceItem>) => set('evidence', f.evidence.map((e) => (e.id === id ? { ...e, ...patch } : e)));

  return (
    <Dialog wide title={claim ? 'Edit claim' : 'Record a claim'} onClose={onClose} onSubmit={() => void save()}
      footer={<><Button onClick={onClose}>Cancel</Button><Button type="submit" kind="primary">{claim ? 'Save changes' : 'Record claim'}</Button></>}>
      {seed?.normalizedOrigin === 'ai' && <p className="notice notice-machine"><OriginTag origin="ai" /> The quotation was copied from the source. The restatement and the other fields were proposed by a language model. Check them before saving.</p>}
      <div className="form">
        <Field label="Publication" wide error={show('publicationId')} hint={!data.publications.length ? 'Add a publication in the library first.' : undefined}>
          {(p) => <select {...p} value={f.publicationId} onChange={(e) => set('publicationId', e.target.value)}><option value="">Choose…</option>{[...data.publications].sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999)).map((x) => <option key={x.id} value={x.id}>{shortCitation(x)}: {x.title}</option>)}</select>}
        </Field>
        <Field label="Original quotation" wide hint={found ? undefined : f.publicationId && !texts.length ? 'No text is attached to this publication, so the quotation cannot be checked automatically.' : 'Copy the wording exactly. Mark omissions with […].'}>
          {(p) => <textarea {...p} className="source-type" rows={4} value={f.quotation} onChange={(e) => set('quotation', e.target.value)} />}
        </Field>
        {found && <p className={`match match-${found.match.kind} field-wide`}><strong>{MATCH_LABEL[found.match.kind]}</strong>{found.label && <> at {found.label}. <Button kind="quiet" onClick={usePlace}>Use this location</Button></>}{found.match.kind === 'near' && ' The claim will stay unverified until the wording agrees or you judge it.'}</p>}
        <Field label="Claim, restated in one sentence" wide error={show('normalized')} hint="Say what the author asserts, in neutral modern prose. Do not add to it.">
          {(p) => <textarea {...p} rows={2} value={f.normalized} onChange={(e) => set('normalized', e.target.value)} />}
        </Field>
        <Field label="Printed page" hint="Leave this empty if you do not know it.">{(p) => <input {...p} value={f.page} onChange={(e) => set('page', e.target.value)} />}</Field>
        <Field label="Other locator" hint="Chapter, section or line, such as “2.109”.">{(p) => <input {...p} value={f.locator} onChange={(e) => set('locator', e.target.value)} />}</Field>
        <Field label="Held by, if not the author" hint="For a view that the author reports.">{(p) => <input {...p} value={f.attributedTo} onChange={(e) => set('attributedTo', e.target.value)} />}</Field>
        <Field label="Type of claim" hint={CLAIM_TYPES.find((t) => t.value === f.type)?.description}>{(p) => <Select {...p} value={f.type} onChange={(v) => set('type', v)} options={CLAIM_TYPES} />}</Field>
        <Field label="Concepts" wide hint="Press Enter after each one.">{(p) => <TagInput {...p} value={f.concepts} onChange={(v) => set('concepts', v)} suggestions={data.concepts.map((c) => c.name)} />}</Field>
        {data.ancientSources.length > 0 && <Field label="Primary sources it discusses" wide>{() => <LinkList label="Link a primary source" items={f.sourceRefs.map((r) => ({ key: `${r.sourceId}/${r.passageId ?? ''}`, text: passageLabel(data.ancientSources, r) }))}
          options={data.ancientSources.flatMap((s) => [{ value: `${s.id}/`, label: s.title }, ...s.passages.slice(0, 200).map((p) => ({ value: `${s.id}/${p.id}`, label: `${s.title}, ${p.label}` }))])}
          onAdd={(v) => { const [sourceId, passageId] = v.split('/'); set('sourceRefs', [...f.sourceRefs, { sourceId: sourceId!, ...(passageId ? { passageId } : {}) }]); }} onRemove={(v) => set('sourceRefs', f.sourceRefs.filter((r) => `${r.sourceId}/${r.passageId ?? ''}` !== v))} />}</Field>}
        {data.names.length > 0 && <Field label="Names it concerns" wide>{() => <LinkList label="Link a name" items={f.nameIds.map((id) => ({ key: id, text: data.names.find((n) => n.id === id)?.name ?? '' }))} options={data.names.map((n) => ({ value: n.id, label: n.name }))} onAdd={(v) => set('nameIds', [...f.nameIds, v])} onRemove={(v) => set('nameIds', f.nameIds.filter((x) => x !== v))} />}</Field>}
        <Field label="Confidence in the reading" hint={CONFIDENCES.find((t) => t.value === f.confidence)?.description}>{(p) => <Select {...p} value={f.confidence} onChange={(v) => set('confidence', v)} options={CONFIDENCES} />}</Field>
        <Field label="Discipline">{(p) => <input {...p} value={f.discipline} onChange={(e) => set('discipline', e.target.value)} />}</Field>
        <fieldset className="field-wide">
          <legend>Historical period discussed</legend>
          <p className="hint">The time the claim is about, not the date of publication.</p>
          <div className="form form-3">
            <Field label="From" error={show('start')}>{(p) => <input {...p} value={f.start} placeholder="600 BCE" onChange={(e) => set('start', e.target.value)} />}</Field>
            <Field label="To" error={show('end')}>{(p) => <input {...p} value={f.end} placeholder="480 BCE" onChange={(e) => set('end', e.target.value)} />}</Field>
            <Field label="Name">{(p) => <input {...p} value={f.periodLabel} placeholder="Archaic Greece" onChange={(e) => set('periodLabel', e.target.value)} />}</Field>
          </div>
        </fieldset>
        <fieldset className="field-wide">
          <legend>Evidence</legend>
          {f.evidence.map((e, i) => (
            <div className="evidence-edit" key={e.id}>
              <Select aria-label={`Evidence ${i + 1}: direction`} value={e.stance} onChange={(v) => evidence(e.id, { stance: v })} options={[{ value: 'for', label: 'Supports' }, { value: 'against', label: 'Counts against' }]} />
              <select aria-label={`Evidence ${i + 1}: kind`} value={e.kind ?? ''} onChange={(x) => evidence(e.id, { kind: (x.target.value || undefined) as EvidenceItem['kind'] })}><option value="">Kind not stated</option>{EVIDENCE_KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}</select>
              <textarea rows={2} aria-label={`Evidence ${i + 1}: description`} value={e.text} onChange={(x) => evidence(e.id, { text: x.target.value, origin: 'researcher' })} />
              <input aria-label={`Evidence ${i + 1}: locator`} placeholder="Where it is stated" value={e.locator ?? ''} onChange={(x) => evidence(e.id, { locator: x.target.value || undefined })} />
              <Button kind="quiet" onClick={() => set('evidence', f.evidence.filter((x) => x.id !== e.id))} aria-label={`Remove evidence ${i + 1}`}>Remove</Button>
            </div>
          ))}
          <Button small onClick={() => set('evidence', [...f.evidence, { id: newId('e'), stance: 'for', text: '', origin: 'researcher' }])}>Add evidence</Button>
        </fieldset>
        <Field label="Your notes" wide>{(p) => <textarea {...p} rows={2} value={f.notes} onChange={(e) => set('notes', e.target.value)} />}</Field>
      </div>
      {tried && Object.values(errors).some(Boolean) && <p className="notice notice-error" role="alert">The claim was not saved. {Object.values(errors).filter(Boolean).join(' ')}</p>}
    </Dialog>
  );
}
