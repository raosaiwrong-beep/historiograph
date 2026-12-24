import { useMemo, useState } from 'react';
import type { Gap } from '../../domain/types';
import { GAP_KINDS, GAP_STATES, gapStateLabel } from '../../domain/vocab';
import { newId, now, plural } from '../../domain/util';
import { shortCitation } from '../../domain/citation';
import { findGaps } from '../../analysis/gaps';
import { useAct, useData, useIndex, useStore } from '../state';
import { href } from '../router';
import { Button, CiteLink, Dialog, Empty, Field, OriginTag, PageHeader, Switch } from '../components/basics';

export function Gaps() {
  const data = useData();
  const store = useStore();
  const act = useAct();
  const [tab, setTab] = useState<'suggested' | 'pursuing' | 'dismissed'>(() => (data.gaps.some((g) => g.state && g.status === 'pursuing') ? 'pursuing' : 'suggested'));
  const [kind, setKind] = useState('');
  const [edit, setEdit] = useState<Gap | 'new' | null>(null);
  const suggested = useMemo(() => { const known = new Set(data.gaps.map((g) => g.key)); return findGaps(data).filter((g) => !known.has(g.key)); }, [data]);
  const saved = (s: Gap['status']) => data.gaps.filter((g) => g.status === s);
  const lists = { suggested, pursuing: saved('pursuing'), dismissed: saved('dismissed') };
  const list = lists[tab].filter((g) => !kind || g.kind === kind);
  const kinds = [...new Set(lists[tab].map((g) => g.kind))];
  const move = (g: Gap, status: Gap['status']) => status === 'suggested' ? act(() => store.commit([{ op: 'delete', in: 'gaps', id: g.id }]), 'Returned to suggestions.') : act(() => store.put('gaps', { ...g, status }), status === 'pursuing' ? 'Added to the questions you are pursuing.' : 'Dismissed. It will not be suggested again.');
  return (
    <div className="view">
      <PageHeader title="Research gaps" lead="Questions raised by the shape of your records." actions={<Button onClick={() => setEdit('new')}>Record a gap</Button>} />
      <p className="notice">{tab === 'pursuing' ? 'How far a question has been studied is judged only from the works that were read for this project. That does not prove that a question is new. Search the literature before treating one as a gap in scholarship.' : 'These prompts describe what this project contains, not the state of the field. None of them shows that a question is new. Search the literature before treating one as a gap in scholarship.'}</p>
      <div className="filters filters-row">
        <Switch label="Status" value={tab} onChange={(t) => { setTab(t); setKind(''); }} options={[{ value: 'suggested', label: `Suggested ${suggested.length}` }, { value: 'pursuing', label: `Pursuing ${lists.pursuing.length}` }, { value: 'dismissed', label: `Dismissed ${lists.dismissed.length}` }]} />
        {kinds.length > 1 && <select aria-label="Kind" value={kind} onChange={(e) => setKind(e.target.value)}><option value="">Any kind</option>{kinds.map((k) => <option key={k} value={k}>{GAP_KINDS[k]}</option>)}</select>}
      </div>
      <div className="gaps">{list.map((g) => <GapCard key={g.id} g={g} onMove={(s) => void move(g, s)} onEdit={() => setEdit(g)} />)}</div>
      {!list.length && <Empty title={tab === 'suggested' ? 'Nothing to suggest' : tab === 'pursuing' ? 'No questions under pursuit' : 'Nothing dismissed'}>{tab === 'suggested' ? `The rules look for unanswered objections, missing evidence, second-hand testimony, unread publications and unassessed comparisons. They found none in ${plural(data.claims.length, 'claim')}.` : undefined}</Empty>}
      {edit && <GapEditor g={edit === 'new' ? undefined : edit} onClose={() => setEdit(null)} onSave={(g) => { void act(() => store.put('gaps', g), 'Saved.').then((saved) => { if (saved) { setEdit(null); setTab('pursuing'); } }); }} />}
    </div>
  );
}

function GapCard({ g, onMove, onEdit }: { g: Gap; onMove: (s: Gap['status']) => void; onEdit: () => void }) {
  const { claims, concepts, pubs } = useIndex();
  const links = [...g.claimIds.filter((i) => claims.has(i)).slice(0, 6).map((i) => <CiteLink key={i} claim={claims.get(i)!} short />), ...g.conceptIds.filter((i) => concepts.has(i)).map((i) => <a key={i} href={href('concepts', i)}>{concepts.get(i)!.name}</a>), ...g.publicationIds.filter((i) => pubs.has(i)).map((i) => <a key={i} href={href('library', i)}>{shortCitation(pubs.get(i)!)}</a>)];
  return (
    <article className="gap">
      <div className="gap-kind"><span>{g.kind === 'custom' && g.origin === 'demo' ? 'Part of the demonstration' : GAP_KINDS[g.kind]}</span><OriginTag origin={g.origin} />{g.state && <strong className="gap-state">{gapStateLabel(g.state)}</strong>}</div>
      <div>
        <h2>{g.title}</h2>
        <h3>Why it is raised</h3><p>{g.reasoning}</p>
        {g.known && <><h3>What is known already</h3><p>{g.known}</p></>}
        <h3>What it cannot show</h3><p>{g.limitations}</p>
        <h3>Next step</h3><p>{g.nextStep}</p>
        {g.comment && <><h3>Your comment</h3><p>{g.comment}</p></>}
        {links.length > 0 && <p className="links">{links}</p>}
        <p className="actions actions-start">
          {g.status !== 'pursuing' && <Button small onClick={() => onMove('pursuing')}>Pursue</Button>}{g.status === 'pursuing' && <Button small onClick={onEdit}>Edit</Button>}
          {g.status !== 'dismissed' && <Button small onClick={() => onMove('dismissed')}>Dismiss</Button>}{g.status === 'dismissed' && g.origin === 'heuristic' && <Button small onClick={() => onMove('suggested')}>Restore</Button>}
        </p>
      </div>
    </article>
  );
}

function GapEditor({ g, onClose, onSave }: { g?: Gap; onClose: () => void; onSave: (g: Gap) => void }) {
  const data = useData();
  const [f, setF] = useState({ title: g?.title ?? '', reasoning: g?.reasoning ?? '', limitations: g?.limitations ?? '', nextStep: g?.nextStep ?? '', known: g?.known ?? '', comment: g?.comment ?? '' });
  const [state, setState] = useState(g?.state ?? '');
  const [error, setError] = useState('');
  const area = (k: keyof typeof f, label: string, hint?: string) => <Field label={label} hint={hint}>{(p) => <textarea {...p} rows={k === 'title' ? 2 : 3} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />}</Field>;
  const save = () => {
    if (!f.title.trim() || !f.reasoning.trim() || !f.limitations.trim()) { setError('A gap needs a question, the reasoning behind it, and its limitations.'); return; }
    const id = g?.id ?? newId('g');
    onSave({ ...(g ?? { id, projectId: data.project.id, key: `custom:${id}`, kind: 'custom', claimIds: [], conceptIds: [], publicationIds: [], origin: 'researcher', createdAt: now() }), ...f, known: f.known.trim() || undefined, state: (state || undefined) as Gap['state'], comment: f.comment.trim() || undefined, status: 'pursuing' });
  };
  return <Dialog title={g ? 'Edit gap' : 'Record a gap'} onClose={onClose} onSubmit={save} footer={<><Button onClick={onClose}>Cancel</Button><Button type="submit" kind="primary">Save</Button></>}>
    {area('title', 'Question')}{area('reasoning', 'Why it is raised')}{area('known', 'What is known already', 'Name the works.')}<Field label="How far it has been studied" hint={GAP_STATES.find((x) => x.value === state)?.description}>{(p) => <select {...p} value={state} onChange={(e) => setState(e.target.value)}><option value="">Not judged</option>{GAP_STATES.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}</select>}</Field>{area('limitations', 'What it cannot show', 'For example, how far you have searched.')}{area('nextStep', 'Next step')}{g && area('comment', 'Your comment')}
    {error && <p className="notice notice-error" role="alert">{error}</p>}
  </Dialog>;
}
