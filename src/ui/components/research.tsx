import { useState } from 'react';
import type { Connection, Endpoint, EndpointKind, ProjectData, Reference, SourceRef, Standing } from '../../domain/types';
import { STANDINGS, standingLabel } from '../../domain/vocab';
import { newId, now, truncate } from '../../domain/util';
import { claimHolder } from '../../domain/citation';
import { useAct, useData, useIndex, useStore } from '../state';
import { href, type View } from '../router';
import { Button, CiteLink, Dialog, Field, Select } from './basics';
import { Cite, passageLabel, PublicationSelect } from './ancient';

/** The line grows thinner as the ground does: solid, dashes, dots; two lines where scholars disagree. */
export function StandingMark({ standing }: { standing: Standing }) {
  const dash = { attested: undefined, supported: '9 3', inferred: '4 3.5', hypothetical: '1 4', disputed: '5 3' }[standing];
  return <svg className="standing-mark" viewBox="0 0 28 8" width="28" height="8" aria-hidden="true">{standing === 'disputed' ? <><path d="M1 2h26" strokeDasharray={dash} /><path d="M1 6h26" strokeDasharray={dash} strokeDashoffset="4" /></> : <path d="M1 4h26" strokeDasharray={dash} />}</svg>;
}
export const StandingTag = ({ standing }: { standing: Standing }) => <span className="standing" title={STANDINGS.find((s) => s.value === standing)?.description}><StandingMark standing={standing} />{standingLabel(standing)}</span>;

/** Where a statement can be checked: publications, primary sources, claims and corpus findings. */
export function Grounds({ refs = [], sourceRefs = [], claimIds = [], findingIds = [] }: { refs?: Reference[]; sourceRefs?: SourceRef[]; claimIds?: string[]; findingIds?: string[] }) {
  const data = useData();
  const { claims } = useIndex();
  const items = [
    ...sourceRefs.map((r) => <a key={r.sourceId + r.passageId} href={href('sources', r.sourceId)}>{passageLabel(data.ancientSources, r)}</a>),
    ...findingIds.flatMap((id) => { const f = data.findings.find((x) => x.id === id); return f ? [<a key={id} href={href('corpus', id)}>Corpus: {f.title}</a>] : []; }),
    ...claimIds.flatMap((id) => { const c = claims.get(id); return c ? [<CiteLink key={id} claim={c} />] : []; }),
    ...refs.map((r, i) => <span key={`r${i}`}><Cite publicationId={r.publicationId} locator={r.locator} />{r.note && `${r.publicationId || r.locator ? ': ' : ''}${r.note}`}</span>),
  ];
  return items.length ? <p className="links grounds">{items}</p> : null;
}

const VIEW_OF: Record<EndpointKind, View> = { name: 'names', source: 'sources', concept: 'concepts', claim: 'claims' };
export function endpointLabel(d: ProjectData, e: Endpoint): string {
  if (e.kind === 'name') return d.names.find((x) => x.id === e.id)?.name ?? 'Deleted name';
  if (e.kind === 'source') return d.ancientSources.find((x) => x.id === e.id)?.title ?? 'Deleted source';
  if (e.kind === 'concept') return d.concepts.find((x) => x.id === e.id)?.name ?? 'Deleted concept';
  const c = d.claims.find((x) => x.id === e.id);
  return c ? `${claimHolder(c, d.publications.find((p) => p.id === c.publicationId))}: ${truncate(c.normalized, 70)}` : 'Deleted claim';
}
const End = ({ e, here }: { e: Endpoint; here?: string }) => { const data = useData(); return e.id === here ? <strong>{endpointLabel(data, e)}</strong> : <a href={href(VIEW_OF[e.kind], e.id)}>{endpointLabel(data, e)}</a>; };

export function ConnectionItem({ c, here, onEdit }: { c: Connection; here?: string; onEdit?: () => void }) {
  return (
    <article className="connection" aria-label={c.label}>
      <div className="connection-side"><StandingTag standing={c.standing} />{c.periodLabel && <span className="dim">{c.periodLabel}</span>}</div>
      <div>
        <h3><End e={c.from} here={here} /> <span className="connection-label">{c.label}</span> <End e={c.to} here={here} /></h3>
        <p>{c.argument}</p>
        {c.against && <p><span className="dim">Against it, or limiting it:</span> {c.against}</p>}
        <Grounds refs={c.refs} sourceRefs={c.sourceRefs} claimIds={c.claimIds} />
        {onEdit && <p className="actions actions-start"><Button kind="quiet" aria-label={`Edit connection: ${c.label}`} onClick={onEdit}>Edit</Button></p>}
      </div>
    </article>
  );
}

/** Connections of one record, for its own page. */
export function ConnectionsOf({ id }: { id: string }) {
  const { connections } = useData();
  const list = connections.filter((c) => c.from.id === id || c.to.id === id).sort((a, b) => order(a) - order(b));
  if (!list.length) return null;
  return <section className="block"><div className="block-head"><h2>Connections and how they are known</h2><a href={href('connections', id)}>All, with their grounds</a></div>
    <ul>{list.map((c) => <li key={c.id}><span className="connection-line"><StandingTag standing={c.standing} /><span><End e={c.from} here={id} /> {c.label} <End e={c.to} here={id} /></span></span></li>)}</ul></section>;
}
export const order = (c: Connection): number => STANDINGS.findIndex((s) => s.value === c.standing);

export function endpoints(d: ProjectData): { value: string; label: string }[] {
  const of = (kind: EndpointKind, list: { id: string }[], group: string) => list.map((x) => ({ value: `${kind}:${x.id}`, label: `${group}: ${endpointLabel(d, { kind, id: x.id })}` })).sort((a, b) => a.label.localeCompare(b.label));
  return [...of('name', d.names, 'Name'), ...of('source', d.ancientSources, 'Source'), ...of('concept', d.concepts, 'Concept'), ...of('claim', d.claims, 'Claim')];
}

export function ConnectionEditor({ c, onClose }: { c?: Connection; onClose: () => void }) {
  const data = useData();
  const store = useStore();
  const act = useAct();
  const key = (e?: Endpoint) => (e ? `${e.kind}:${e.id}` : '');
  const [f, setF] = useState({ from: key(c?.from), to: key(c?.to), label: c?.label ?? '', standing: c?.standing ?? ('inferred' as Standing), argument: c?.argument ?? '', against: c?.against ?? '', periodLabel: c?.periodLabel ?? '', publicationId: c?.refs[0]?.publicationId, locator: c?.refs[0]?.locator ?? '' });
  const [error, setError] = useState('');
  const all = endpoints(data);
  const end = (v: string): Endpoint => { const [kind, id] = v.split(':'); return { kind: kind as EndpointKind, id: id! }; };
  const save = async () => {
    if (!f.from || !f.to || f.from === f.to) { setError('Choose two different records.'); return; }
    if (!f.label.trim() || !f.argument.trim()) { setError('Say what the connection is, and why you hold it.'); return; }
    const t = now(), rest = c?.refs.slice(1) ?? [], first: Reference[] = f.publicationId || f.locator.trim() ? [{ ...c?.refs[0], publicationId: f.publicationId, locator: f.locator.trim() || undefined }] : [];
    const value: Connection = { ...(c ?? { id: newId('x'), projectId: data.project.id, sourceRefs: [], claimIds: [], origin: 'researcher', createdAt: t }), from: end(f.from), to: end(f.to), label: f.label.trim(), standing: f.standing, argument: f.argument.trim(), against: f.against.trim() || undefined, periodLabel: f.periodLabel.trim() || undefined, refs: [...first, ...rest], updatedAt: t };
    if (await act(() => store.put('connections', value), 'Connection saved.')) onClose();
  };
  const pick = (k: 'from' | 'to', label: string) => <Field label={label}>{(p) => <select {...p} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })}><option value="">Choose…</option>{all.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>}</Field>;
  return <Dialog wide title={c ? 'Edit connection' : 'Add a connection'} onClose={onClose} onSubmit={() => void save()} footer={<>{c && <Button kind="danger" onClick={() => { void act(() => store.removeResearch('connections', c.id), 'Connection deleted.').then((ok) => { if (ok) onClose(); }); }}>Delete</Button>}<Button onClick={onClose}>Cancel</Button><Button type="submit" kind="primary">Save</Button></>}>
    <div className="form">
      {pick('from', 'From')}{pick('to', 'To')}
      <Field label="Connection" hint="Such as “served under” or “was copied from”.">{(p) => <input {...p} value={f.label} onChange={(e) => setF({ ...f, label: e.target.value })} />}</Field>
      <Field label="How it is known" hint={STANDINGS.find((s) => s.value === f.standing)?.description}>{(p) => <Select {...p} value={f.standing} onChange={(standing) => setF({ ...f, standing })} options={STANDINGS} />}</Field>
      <Field label="Grounds" wide>{(p) => <textarea {...p} rows={3} value={f.argument} onChange={(e) => setF({ ...f, argument: e.target.value })} />}</Field>
      <Field label="What speaks against it, or limits it" wide>{(p) => <textarea {...p} rows={2} value={f.against} onChange={(e) => setF({ ...f, against: e.target.value })} />}</Field>
      <Field label="Stated in">{(p) => <PublicationSelect {...p} value={f.publicationId} onChange={(publicationId) => setF({ ...f, publicationId })} />}</Field>
      <Field label="Page or locator">{(p) => <input {...p} value={f.locator} onChange={(e) => setF({ ...f, locator: e.target.value })} />}</Field>
      <Field label="Period, in words">{(p) => <input {...p} value={f.periodLabel} onChange={(e) => setF({ ...f, periodLabel: e.target.value })} />}</Field>
    </div>
    {error && <p className="notice notice-error" role="alert">{error}</p>}
  </Dialog>;
}
