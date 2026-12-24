import { useState } from 'react';
import type { NameEntry, NameRole } from '../../domain/types';
import { EVIDENCE_KINDS, NAME_KINDS, nameKindLabel } from '../../domain/vocab';
import { formatPeriod, formatYear, parseYear } from '../../domain/dates';
import { matchesQuery, newId, now, plural } from '../../domain/util';
import { fromAscii } from '../../egyptology/transliteration';
import { useAct, useData, useIndex, useStore } from '../state';
import { go, href } from '../router';
import { Button, ClaimLine, Dialog, Empty, Field, PageHeader, Select } from '../components/basics';
import { ConnectionsOf } from '../components/research';
import { Cite, Glyphs, KindTag, LinkList, nameLinks, OutLinks, PublicationSelect, Translit } from '../components/ancient';

export function Names({ id }: { id?: string }) {
  const data = useData();
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState({ query: '', kind: '' });
  const current = data.names.find((n) => n.id === id);
  if (id) return current ? <NameView key={current.id} n={current} /> : <div className="view"><Empty title="This name no longer exists" actions={<a className="btn" href={href('names')}>All names</a>} /></div>;
  const list = data.names.filter((n) => (!f.kind || n.kind === f.kind) && matchesQuery(f.query, n.name, n.transliteration, ...n.variants, n.description));
  return (
    <div className="view">
      <PageHeader title="Names" lead="People, rulers, deities, places, titles and institutions, with their spellings and what they were at different times." actions={<Button kind="primary" onClick={() => setAdding(true)}>Add name</Button>} />
      {data.names.length > 0 ? <>
        <div className="filters filters-row"><input type="search" aria-label="Search names" placeholder="Search any spelling" value={f.query} onChange={(e) => setF({ ...f, query: e.target.value })} /><select aria-label="Kind of name" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}><option value="">Any kind</option>{NAME_KINDS.filter((k) => data.names.some((n) => n.kind === k.value)).map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}</select></div>
        <p className="count" role="status">{plural(list.length, 'name')}</p>
        {NAME_KINDS.map((k) => { const of = list.filter((n) => n.kind === k.value).sort((a, b) => (a.start ?? 99999) - (b.start ?? 99999) || a.name.localeCompare(b.name)); return of.length > 0 && <section key={k.value} className="block"><h2>{k.label}</h2><ul className="index">{of.map((n) => <li key={n.id}><a href={href('names', n.id)}><span className="index-title">{n.name} {n.transliteration && n.transliteration !== n.name && <span className="dim"><Translit>{n.transliteration}</Translit></span>}</span>{n.description && <span className="index-text">{n.description}</span>}
          <span className="meta">{formatPeriod(n.start, n.end, n.dateLabel) && <span>{formatPeriod(n.start, n.end, n.dateLabel)}</span>}{n.roles.length > 0 && <span>{plural(n.roles.length, 'recorded role')}</span>}<span>{plural(data.claims.filter((c) => c.nameIds?.includes(n.id)).length, 'claim')}</span></span></a></li>)}</ul></section>; })}
      </> : <Empty title="No names yet" actions={<Button onClick={() => setAdding(true)}>Add name</Button>}>Record a person, a god, a place or a title once, with its spellings. Claims and primary sources can then point to it, and you can follow how its role changed.</Empty>}
      {adding && <NameEditor onClose={() => setAdding(false)} onSaved={(n) => go('names', n.id)} />}
    </div>
  );
}

function NameView({ n }: { n: NameEntry }) {
  const data = useData();
  const store = useStore();
  const act = useAct();
  const { pubs, claims } = useIndex();
  const [dialog, setDialog] = useState<'edit' | 'role' | NameRole | null>(null);
  const about = data.claims.filter((c) => c.nameIds?.includes(n.id)).sort((a, b) => (pubs.get(a.publicationId)?.year ?? 9999) - (pubs.get(b.publicationId)?.year ?? 9999));
  const sources = data.ancientSources.filter((s) => n.sourceIds.includes(s.id));
  const names = new Map(data.names.map((x) => [x.id, x]));
  const ties = [...n.links.map((l) => ({ key: l.id, label: l.label, other: names.get(l.to), l })), ...data.names.flatMap((x) => x.links.filter((l) => l.to === n.id).map((l) => ({ key: l.id, label: `${l.label} (said of ${x.name})`, other: x as NameEntry | undefined, l })))].filter((t) => t.other);
  const save = (roles: NameRole[], done: string) => { void act(() => store.put('names', { ...n, roles, updatedAt: now() }), done).then((ok) => { if (ok) setDialog(null); }); };
  const facts: [string, React.ReactNode][] = [['Kind', nameKindLabel(n.kind)], ['Date', formatPeriod(n.start, n.end, n.dateLabel)], ['Transliteration', n.transliteration && <Translit>{n.transliteration}</Translit>], ['Other spellings', n.variants.join('; ')], ['Databases', nameLinks(n.ids).length ? <OutLinks links={nameLinks(n.ids)} /> : null]];
  return (
    <div className="view">
      <PageHeader back={{ href: href('names'), label: 'Names' }} title={n.name} lead={n.description} actions={<><Button onClick={() => setDialog('edit')}>Edit</Button>{about.length > 0 && <a className="btn" href={href('interpretations', n.id)}>Trace interpretations</a>}</>} />
      {n.signs && <p><Glyphs big>{n.signs}</Glyphs></p>}
      <dl className="facts">{facts.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <section className="block"><div className="block-head"><h2>Roles through time</h2><Button small onClick={() => setDialog('role')}>Add role</Button></div>
        {n.roles.length ? <ol className="events">{[...n.roles].sort((a, b) => (a.start ?? 99999) - (b.start ?? 99999)).map((r) => <li key={r.id}><span className="yr">{r.periodLabel}</span><div><p>{r.role}</p>
          <p className="meta"><KindTag kind={r.basis} />{r.sourceId && <a href={href('sources', r.sourceId)}>{data.ancientSources.find((s) => s.id === r.sourceId)?.title}</a>}<Cite publicationId={r.publicationId} locator={r.locator} />{r.claimIds.filter((i) => claims.has(i)).map((i) => <a key={i} href={href('claims', i)}>Claim by {pubs.get(claims.get(i)!.publicationId)?.authors[0]?.family}</a>)}<Button kind="quiet" aria-label={`Edit role: ${r.role}`} onClick={() => setDialog(r)}>Edit</Button></p></div></li>)}</ol>
          : <p className="dim">No role is recorded. A role says what this name was at one time, and on what evidence.</p>}
      </section>
      {ties.length > 0 && <section className="block"><h2>Ties to other names</h2><ul>{ties.map((t) => <li key={t.key}>{t.label}: <a href={href('names', t.other!.id)}>{t.other!.name}</a> <Cite publicationId={t.l.publicationId} locator={t.l.locator} /></li>)}</ul></section>}
      <ConnectionsOf id={n.id} />
      {sources.length > 0 && <section className="block"><h2>Found in</h2><ul>{sources.map((s) => <li key={s.id}><a href={href('sources', s.id)}>{s.title}</a></li>)}</ul></section>}
      <section className="block"><h2>Claims about it</h2><div className="claim-list">{about.map((c) => <ClaimLine key={c.id} claim={c} pub={pubs.get(c.publicationId)} />)}</div>{!about.length && <p className="dim">None.</p>}</section>
      <p><Button kind="danger" onClick={() => { void act(() => store.removeName(n.id), 'Name deleted. The claims are kept.'); go('names'); }}>Delete name</Button></p>
      {dialog === 'edit' && <NameEditor n={n} onClose={() => setDialog(null)} />}
      {dialog && dialog !== 'edit' && <RoleEditor role={dialog === 'role' ? undefined : dialog} onClose={() => setDialog(null)} onSave={(r) => save(n.roles.some((x) => x.id === r.id) ? n.roles.map((x) => (x.id === r.id ? r : x)) : [...n.roles, r], 'Role saved.')} onDelete={dialog === 'role' ? undefined : () => save(n.roles.filter((x) => x.id !== dialog.id), 'Role deleted.')} />}
    </div>
  );
}

function NameEditor({ n, onClose, onSaved }: { n?: NameEntry; onClose: () => void; onSaved?: (n: NameEntry) => void }) {
  const data = useData();
  const store = useStore();
  const act = useAct();
  const [f, setF] = useState({ kind: n?.kind ?? ('person' as NameEntry['kind']), name: n?.name ?? '', transliteration: n?.transliteration ?? '', signs: n?.signs ?? '', variants: n?.variants.join('; ') ?? '', start: n?.start != null ? formatYear(n.start) : '', end: n?.end != null ? formatYear(n.end) : '', dateLabel: n?.dateLabel ?? '', description: n?.description ?? '', tla: n?.ids.tla ?? '', tm: n?.ids.tm ?? '', url: n?.ids.url ?? '', sourceIds: n?.sourceIds ?? [], links: n?.links ?? [] });
  const [tie, setTie] = useState('');
  const [error, setError] = useState('');
  const set = (p: Partial<typeof f>) => setF((x) => ({ ...x, ...p }));
  const text = (k: 'variants' | 'start' | 'end' | 'dateLabel' | 'tla' | 'tm' | 'url', label: string, hint?: string) => <Field label={label} hint={hint}>{(p) => <input {...p} value={f[k]} onChange={(e) => set({ [k]: e.target.value })} />}</Field>;
  const save = async () => {
    const start = parseYear(f.start), end = parseYear(f.end), t = now();
    if (!f.name.trim()) { setError('Enter the name.'); return; }
    if ((f.start.trim() && start === null) || (f.end.trim() && end === null)) { setError('Enter dates as years, such as 1550 BCE.'); return; }
    const value: NameEntry = { ...(n ?? { id: newId('n'), projectId: data.project.id, roles: [], origin: 'researcher', createdAt: t }), updatedAt: t, kind: f.kind, name: f.name.trim(), transliteration: f.transliteration.trim() || undefined, signs: f.signs.trim() || undefined, variants: f.variants.split(';').map((s) => s.trim()).filter(Boolean), start, end, dateLabel: f.dateLabel.trim() || undefined, description: f.description.trim(), ids: { tla: f.tla.trim() || undefined, tm: f.tm.trim() || undefined, url: f.url.trim() || undefined }, sourceIds: f.sourceIds, links: f.links };
    if (await act(() => store.put('names', value), 'Name saved.')) { onSaved?.(value); onClose(); }
  };
  const label = (id: string) => data.names.find((x) => x.id === id)?.name ?? '';
  return <Dialog wide title={n ? 'Edit name' : 'Add a name'} onClose={onClose} onSubmit={() => void save()} footer={<><Button onClick={onClose}>Cancel</Button><Button type="submit" kind="primary">Save</Button></>}>
    <div className="form">
      <Field label="Name" error={error}>{(p) => <input {...p} value={f.name} onChange={(e) => set({ name: e.target.value })} />}</Field>
      <Field label="Kind">{(p) => <Select {...p} value={f.kind} onChange={(kind) => set({ kind })} options={NAME_KINDS} />}</Field>
      <Field label="Transliteration" hint={/[A-Z]/.test(f.transliteration) ? <Button kind="quiet" onClick={() => set({ transliteration: fromAscii(f.transliteration) })}>Turn into {fromAscii(f.transliteration)}</Button> : undefined}>{(p) => <input {...p} className="translit" value={f.transliteration} onChange={(e) => set({ transliteration: e.target.value })} />}</Field>
      <Field label="Original signs">{(p) => <input {...p} className="glyphs" value={f.signs} onChange={(e) => set({ signs: e.target.value })} />}</Field>
      {text('variants', 'Other spellings', 'Separate them with semicolons.')}{text('dateLabel', 'Date, in words')}{text('start', 'From', 'Such as 1550 BCE.')}{text('end', 'To')}
      <Field label="Description" wide>{(p) => <textarea {...p} rows={2} value={f.description} onChange={(e) => set({ description: e.target.value })} />}</Field>
      {text('tla', 'TLA lemma ID')}{text('tm', 'Trismegistos number')}{text('url', 'Other web address')}
      {data.ancientSources.length > 0 && <Field label="Found in" wide>{() => <LinkList label="Link a primary source" items={f.sourceIds.map((id) => ({ key: id, text: data.ancientSources.find((s) => s.id === id)?.title ?? '' }))} options={data.ancientSources.map((s) => ({ value: s.id, label: s.title }))} onAdd={(v) => set({ sourceIds: [...f.sourceIds, v] })} onRemove={(v) => set({ sourceIds: f.sourceIds.filter((x) => x !== v) })} />}</Field>}
      {data.names.length > (n ? 1 : 0) && <fieldset className="field-wide"><legend>Ties to other names</legend>
        {f.links.map((l) => <p key={l.id}>{l.label}: {label(l.to)} <Button kind="quiet" aria-label={`Remove tie to ${label(l.to)}`} onClick={() => set({ links: f.links.filter((x) => x.id !== l.id) })}>Remove</Button></p>)}
        <div className="form"><input aria-label="Kind of tie" placeholder="Such as “son of” or “priest of”" value={tie} onChange={(e) => setTie(e.target.value)} />
          <select aria-label="Tied to" value="" disabled={!tie.trim()} onChange={(e) => { if (e.target.value) { set({ links: [...f.links, { id: newId('l'), to: e.target.value, label: tie.trim(), origin: 'researcher' }] }); setTie(''); } }}><option value="">{tie.trim() ? 'Choose a name…' : 'Describe the tie first'}</option>{data.names.filter((x) => x.id !== n?.id).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></div></fieldset>}
    </div>
  </Dialog>;
}

function RoleEditor({ role, onClose, onSave, onDelete }: { role?: NameRole; onClose: () => void; onSave: (r: NameRole) => void; onDelete?: () => void }) {
  const data = useData();
  const [f, setF] = useState({ periodLabel: role?.periodLabel ?? '', start: role?.start != null ? formatYear(role.start) : '', end: role?.end != null ? formatYear(role.end) : '', role: role?.role ?? '', basis: role?.basis ?? ('textual' as NameRole['basis']), sourceId: role?.sourceId ?? '', publicationId: role?.publicationId, locator: role?.locator ?? '', claimIds: role?.claimIds ?? [] });
  const [error, setError] = useState('');
  const { pubs } = useIndex();
  const save = () => { if (!f.role.trim() || !f.periodLabel.trim()) { setError('The period and the role are needed.'); return; } onSave({ id: role?.id ?? newId('u'), periodLabel: f.periodLabel.trim(), start: parseYear(f.start), end: parseYear(f.end), role: f.role.trim(), basis: f.basis, sourceId: f.sourceId || undefined, publicationId: f.publicationId, locator: f.locator.trim() || undefined, claimIds: f.claimIds, origin: 'researcher' }); };
  return <Dialog title={role ? 'Edit role' : 'Add a role'} onClose={onClose} onSubmit={save} footer={<>{onDelete && <Button kind="danger" onClick={onDelete}>Delete</Button>}<Button onClick={onClose}>Cancel</Button><Button type="submit" kind="primary">Save</Button></>}>
    <Field label="Period" hint="Such as “Old Kingdom”." error={error}>{(p) => <input {...p} value={f.periodLabel} onChange={(e) => setF({ ...f, periodLabel: e.target.value })} />}</Field>
    <div className="form"><Field label="From">{(p) => <input {...p} value={f.start} onChange={(e) => setF({ ...f, start: e.target.value })} />}</Field><Field label="To">{(p) => <input {...p} value={f.end} onChange={(e) => setF({ ...f, end: e.target.value })} />}</Field></div>
    <Field label="Role">{(p) => <textarea {...p} rows={2} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })} />}</Field>
    <Field label="Known from">{(p) => <Select {...p} value={f.basis} onChange={(basis) => setF({ ...f, basis })} options={EVIDENCE_KINDS} />}</Field>
    {data.ancientSources.length > 0 && <Field label="Primary source">{(p) => <select {...p} value={f.sourceId} onChange={(e) => setF({ ...f, sourceId: e.target.value })}><option value="">None</option>{data.ancientSources.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}</select>}</Field>}
    <Field label="Stated in">{(p) => <PublicationSelect {...p} value={f.publicationId} onChange={(publicationId) => setF({ ...f, publicationId })} />}</Field>
    <Field label="Page or locator">{(p) => <input {...p} value={f.locator} onChange={(e) => setF({ ...f, locator: e.target.value })} />}</Field>
    {data.claims.length > 0 && <Field label="Claims">{() => <LinkList label="Link a claim" items={f.claimIds.map((id) => ({ key: id, text: data.claims.find((c) => c.id === id)?.normalized ?? '' }))} options={data.claims.map((c) => ({ value: c.id, label: `${pubs.get(c.publicationId)?.authors[0]?.family ?? ''}: ${c.normalized}` }))} onAdd={(v) => setF({ ...f, claimIds: [...f.claimIds, v] })} onRemove={(v) => setF({ ...f, claimIds: f.claimIds.filter((x) => x !== v) })} />}</Field>}
  </Dialog>;
}
