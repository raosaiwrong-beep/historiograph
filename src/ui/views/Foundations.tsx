import { useState } from 'react';
import type { Foundation, FoundationKind, Standing } from '../../domain/types';
import { FOUNDATION_KINDS, foundationKindLabel, STANDINGS } from '../../domain/vocab';
import { closure, sharedGrounds, tallyWithout, usesOf, type Use } from '../../analysis/dependencies';
import { tally } from '../../analysis/cases';
import { matchesQuery, newId, now, plural } from '../../domain/util';
import { shortCitation } from '../../domain/citation';
import { useAct, useData, useIndex, useStore } from '../state';
import { go, href } from '../router';
import { Button, Confirm, Dialog, Empty, Field, PageHeader, Select } from '../components/basics';
import { LinkList, passageLabel, PublicationSelect } from '../components/ancient';
import { Grounds, StandingTag } from '../components/research';
import { FoundationLinks } from '../components/arguments';

const casesOf = (uses: Use[]) => new Set(uses.map((u) => u.case.id)).size;

export function Foundations({ id }: { id?: string }) {
  const data = useData();
  const { pubs } = useIndex();
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState({ query: '', kind: '', standing: '' });
  const current = data.foundations.find((x) => x.id === id);
  if (id) return current ? <FoundationView key={current.id} f={current} /> : <div className="view"><Empty title="This foundation no longer exists" actions={<a className="btn" href={href('foundations')}>All foundations</a>} /></div>;
  const rows = data.foundations.filter((x) => (!f.kind || x.kind === f.kind) && (!f.standing || x.standing === f.standing) && matchesQuery(f.query, x.title, x.statement)).map((x) => ({ x, uses: usesOf(data, x.id) })).sort((a, b) => b.uses.length - a.uses.length);
  const shared = sharedGrounds(data).filter((s) => s.uses.length > 1);
  const named = (s: (typeof shared)[number]): { text: string; to: string; open: string } | null => {
    if (s.kind === 'finding') { const x = data.findings.find((y) => y.id === s.id); return x ? { text: `Finding: ${x.title}`, to: href('corpus', x.id), open: 'Open the finding' } : null; }
    if (s.kind === 'page') { const p = pubs.get(s.id); return p ? { text: `${shortCitation(p)}, ${s.locator}`, to: href('library', p.id), open: 'Open the publication' } : null; }
    const o = data.ancientSources.find((y) => y.passages.some((g) => g.id === s.id));
    return o ? { text: passageLabel(data.ancientSources, { sourceId: o.id, passageId: s.id }), to: href('sources', o.id), open: 'Open the source' } : null;
  };
  return (
    <div className="view">
      <PageHeader title="Foundations" lead="What several arguments take for granted: a document, a reading, a date, an assumption. Arguments that share one are not independent of each other." actions={<Button onClick={() => setAdding(true)}>New foundation</Button>} />
      {data.foundations.length > 0 ? <>
        <div className="filters filters-row">
          <input type="search" aria-label="Search foundations" placeholder="Search" value={f.query} onChange={(e) => setF({ ...f, query: e.target.value })} />
          <select aria-label="Kind of foundation" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}><option value="">Any kind</option>{FOUNDATION_KINDS.filter((k) => data.foundations.some((x) => x.kind === k.value)).map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}</select>
          <select aria-label="How it is known" value={f.standing} onChange={(e) => setF({ ...f, standing: e.target.value })}><option value="">Any ground</option>{STANDINGS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
        </div>
        <p className="count" role="status">{plural(rows.length, 'foundation')}, those that carry most first</p>
        <ul className="index">{rows.map(({ x, uses }) => <li key={x.id}><a href={href('foundations', x.id)}><span className="index-title">{x.title}</span><span className="index-text">{x.statement}</span><span className="meta"><span>{foundationKindLabel(x.kind)}</span><StandingTag standing={x.standing} /><span>{uses.length ? `Carries ${plural(uses.filter((u) => u.evidence).length, 'piece')} of evidence and ${plural(uses.filter((u) => u.step).length, 'step')} in ${plural(casesOf(uses), 'case')}` : 'Nothing rests on it yet'}</span></span></a></li>)}</ul>
      </> : <Empty title="No foundations yet" actions={<Button onClick={() => setAdding(true)}>New foundation</Button>}>Record what an argument takes for granted, then link evidence and steps of arguments to it. You will see what else depends on it.</Empty>}
      {shared.length > 0 && <section className="block"><h2>Shared without being recorded</h2>
        <p>Passages, findings and pages that several pieces of evidence point to. The list is made from the references alone. It shows where dependence may be hiding, not that an argument is circular.</p>
        <ul className="shared">{shared.map((s) => { const n = named(s); return n && <li key={s.kind + s.id + s.locator}><details><summary>{n.text} <span className="dim">{plural(s.uses.length, 'piece')} of evidence, {plural(new Set(s.uses.map((u) => u.case.id)).size, 'case')}</span></summary><ul className="bullets">{s.uses.map((u) => <li key={u.evidence.id}>{u.evidence.text} <a href={href('cases', u.case.id)}>{u.case.title}</a></li>)}</ul><p><a href={n.to}>{n.open}</a></p></details></li>; })}</ul></section>}
      {adding && <FoundationEditor onClose={() => setAdding(false)} onSaved={(x) => go('foundations', x.id)} />}
    </div>
  );
}

function FoundationView({ f }: { f: Foundation }) {
  const data = useData(), store = useStore(), act = useAct();
  const [dialog, setDialog] = useState<'edit' | 'delete' | null>(null);
  const uses = usesOf(data, f.id), cases = [...new Map(uses.map((u) => [u.case.id, u.case])).values()];
  const below = [...closure(data.foundations, f.restsOn)].flatMap((id) => data.foundations.find((x) => x.id === id) ?? []), above = data.foundations.filter((x) => x.restsOn.includes(f.id));
  return (
    <div className="view">
      <PageHeader back={{ href: href('foundations'), label: 'Foundations' }} title={f.title} lead={f.statement} actions={<Button onClick={() => setDialog('edit')}>Edit</Button>} />
      <p className="meta"><span>{foundationKindLabel(f.kind)}</span><StandingTag standing={f.standing} /></p>
      <Grounds refs={f.refs} sourceRefs={f.sourceRefs} claimIds={f.claimIds} findingIds={f.findingIds} />
      {f.alternatives.length > 0 && <section className="block"><h2>What else could be the case</h2><ul className="alternatives">{f.alternatives.map((a) => <li key={a.id}><p>{a.text}</p><Grounds refs={a.refs} /></li>)}</ul></section>}
      <section className="block"><h2>If it were wrong</h2><p>{f.ifWrong}</p>
        {cases.length > 0 && <div className="matrix-wrap" tabIndex={0} role="region" aria-label="Effect on the cases"><table className="matrix effect"><thead><tr><th scope="col">Answer</th><th scope="col">Against / in favour now</th><th scope="col">Without it</th></tr></thead>
          <tbody>{cases.flatMap((c) => [<tr key={c.id}><th scope="rowgroup" colSpan={3}><a href={href('cases', c.id)}>{c.title}</a></th></tr>, ...c.hypotheses.map((h) => { const a = tally(c, h.id, false), b = tallyWithout(data, c, h.id, [f.id]); return <tr key={h.id}><td>{h.label}</td><td>{a.against} / {a.favours}</td><td>{a.favours === b.favours && a.against === b.against ? <span className="dim">unchanged</span> : <strong>{b.against} / {b.favours}</strong>}</td></tr>; })])}</tbody></table></div>}
        {cases.length > 0 && <p className="hint">Pieces of evidence that rest on it are left out in the last column. What remains keeps its rating.</p>}
      </section>
      <section className="block"><h2>What rests on it</h2>
        {uses.length ? cases.map((c) => <div key={c.id} className="uses"><h3><a href={href('cases', c.id)}>{c.title}</a></h3><ul className="bullets">{uses.filter((u) => u.case.id === c.id).map((u) => <li key={(u.evidence ?? u.step)!.id}><span className="dim">{u.evidence ? 'Evidence' : `Step in the argument for “${c.hypotheses.find((h) => h.id === u.answers[0])?.label}”`}{u.indirect && ', by way of another foundation'}:</span> {(u.evidence ?? u.step)!.text}</li>)}</ul></div>) : <p className="dim">No evidence and no argument is linked to it. Open a case and edit a piece of evidence to link it.</p>}
        {above.length > 0 && <p>Other foundations rest on it: {above.map((x, i) => <span key={x.id}>{i > 0 && ', '}<a href={href('foundations', x.id)}>{x.title}</a></span>)}.</p>}
      </section>
      {below.length > 0 && <section className="block"><h2>What it rests on</h2><ul>{below.map((x) => <li key={x.id}><a href={href('foundations', x.id)}>{x.title}</a> <StandingTag standing={x.standing} /></li>)}</ul></section>}
      <p><Button kind="danger" onClick={() => setDialog('delete')}>Delete foundation</Button></p>
      {dialog === 'edit' && <FoundationEditor f={f} onClose={() => setDialog(null)} />}
      {dialog === 'delete' && <Confirm title={`Delete “${f.title}”?`} action="Delete foundation" onClose={() => setDialog(null)} onConfirm={() => { void act(() => store.removeResearch('foundations', f.id), 'Foundation deleted.'); go('foundations'); }}><p>Evidence and arguments stay, without the link to it.</p></Confirm>}
    </div>
  );
}

function FoundationEditor({ f, onClose, onSaved }: { f?: Foundation; onClose: () => void; onSaved?: (f: Foundation) => void }) {
  const data = useData(), store = useStore(), act = useAct();
  const [v, setV] = useState({ title: f?.title ?? '', statement: f?.statement ?? '', ifWrong: f?.ifWrong ?? '', kind: f?.kind ?? ('assumption' as FoundationKind), standing: f?.standing ?? ('inferred' as Standing), alternatives: (f?.alternatives ?? []).map((a) => a.text).join('\n'), restsOn: f?.restsOn ?? [], sourceRefs: f?.sourceRefs ?? [], publicationId: f?.refs[0]?.publicationId, locator: f?.refs[0]?.locator ?? '' });
  const [error, setError] = useState('');
  const save = async () => {
    if (!v.title.trim() || !v.statement.trim()) { setError('A foundation needs a name and a statement.'); return; }
    const t = now(), first = v.publicationId || v.locator.trim() ? [{ ...f?.refs[0], publicationId: v.publicationId, locator: v.locator.trim() || undefined }] : [];
    const alternatives = v.alternatives.split('\n').map((x) => x.trim()).filter(Boolean).map((text) => f?.alternatives.find((a) => a.text === text) ?? { id: newId('a'), text, refs: [] });
    const value: Foundation = { ...(f ?? { id: newId('j'), projectId: data.project.id, findingIds: [], claimIds: [], origin: 'researcher', createdAt: t }), title: v.title.trim(), statement: v.statement.trim(), ifWrong: v.ifWrong.trim(), kind: v.kind, standing: v.standing, alternatives, restsOn: v.restsOn, sourceRefs: v.sourceRefs, refs: [...first, ...(f?.refs.slice(1) ?? [])], updatedAt: t };
    if (await act(() => store.put('foundations', value), 'Foundation saved.')) { onSaved?.(value); onClose(); }
  };
  return <Dialog wide title={f ? 'Edit foundation' : 'New foundation'} onClose={onClose} onSubmit={() => void save()} footer={<><Button onClick={onClose}>Cancel</Button><Button type="submit" kind="primary">Save</Button></>}>
    <Field label="Name">{(p) => <input {...p} value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} />}</Field>
    <Field label="What is taken for granted" wide>{(p) => <textarea {...p} rows={2} value={v.statement} onChange={(e) => setV({ ...v, statement: e.target.value })} />}</Field>
    <Field label="Kind" hint={FOUNDATION_KINDS.find((k) => k.value === v.kind)?.description}>{(p) => <Select {...p} value={v.kind} onChange={(kind) => setV({ ...v, kind })} options={FOUNDATION_KINDS} />}</Field>
    <Field label="How it is known" hint={STANDINGS.find((k) => k.value === v.standing)?.description}>{(p) => <Select {...p} value={v.standing} onChange={(standing) => setV({ ...v, standing })} options={STANDINGS} />}</Field>
    <Field label="What else could be the case" hint="One in each line." wide>{(p) => <textarea {...p} rows={3} value={v.alternatives} onChange={(e) => setV({ ...v, alternatives: e.target.value })} />}</Field>
    <Field label="What would change if it were wrong" wide>{(p) => <textarea {...p} rows={2} value={v.ifWrong} onChange={(e) => setV({ ...v, ifWrong: e.target.value })} />}</Field>
    {data.foundations.some((x) => x.id !== f?.id) && <Field label="Rests in turn on">{() => <FoundationLinks value={v.restsOn} leave={f?.id} onChange={(restsOn) => setV({ ...v, restsOn })} />}</Field>}
    {data.ancientSources.length > 0 && <Field label="Primary sources">{() => <LinkList label="Link a primary source" items={v.sourceRefs.map((r) => ({ key: r.sourceId, text: data.ancientSources.find((s) => s.id === r.sourceId)?.title ?? '' }))} options={data.ancientSources.map((s) => ({ value: s.id, label: s.title }))} onAdd={(x) => setV({ ...v, sourceRefs: [...v.sourceRefs, { sourceId: x }] })} onRemove={(x) => setV({ ...v, sourceRefs: v.sourceRefs.filter((r) => r.sourceId !== x) })} />}</Field>}
    <Field label="Stated in">{(p) => <PublicationSelect {...p} value={v.publicationId} onChange={(publicationId) => setV({ ...v, publicationId })} />}</Field>
    <Field label="Page or locator">{(p) => <input {...p} value={v.locator} onChange={(e) => setV({ ...v, locator: e.target.value })} />}</Field>
    {error && <p className="notice notice-error" role="alert">{error}</p>}
  </Dialog>;
}
