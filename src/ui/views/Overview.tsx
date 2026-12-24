import { useState } from 'react';
import type { Project, ResearchQuestion } from '../../domain/types';
import { newId, plural } from '../../domain/util';
import { gapStateLabel, MODULES, STATUSES } from '../../domain/vocab';
import { reviewQueue } from '../../domain/rules';
import { useAct, useData, useIndex, useStore } from '../state';
import { href } from '../router';
import { Button, ClaimLine, Dialog, Field, PageHeader, Section, StatusMark } from '../components/basics';

export function Overview() {
  const data = useData();
  const { pubs } = useIndex();
  const [edit, setEdit] = useState(false);
  const { project } = data;
  const total = data.claims.length;
  const documented = data.relations.filter((r) => r.basis === 'documented').length;
  const queue = reviewQueue(data);
  const pursued = data.gaps.filter((g) => g.status === 'pursuing');
  const unresolved = data.controversies.flatMap((c) => c.unresolved.map((text) => ({ text, c })));
  const figures: [string, number, string, string][] = [
    ['publications', data.publications.length, 'library', `${new Set(data.sources.map((s) => s.publicationId)).size} with text`],
    ['claims', total, 'claims', `${data.claims.filter((c) => c.status === 'verified').length} manually verified`],
    ['relations', data.relations.length, 'genealogy', `${documented} documented, ${data.relations.length - documented} inferred`],
    ['controversies', data.controversies.length, 'controversies', plural(data.concepts.length, 'concept')],
  ];
  return (
    <div className="view">
      <PageHeader title={project.title} lead={project.question} actions={<Button onClick={() => setEdit(true)}>Edit project</Button>} />
      {project.description && <p className={project.isDemo ? 'notice' : 'description'}>{project.description}</p>}
      {total === 0 && <Start />}
      <ul className="figures">{figures.map(([label, n, view, note]) => <li key={label}><a href={`#${view}`}><span className="figure-n">{n}</span><span className="figure-l">{label}</span><span className="hint">{note}</span></a></li>)}</ul>

      {data.cases.length > 0 && <Section title="Case studies"><ul className="open-list">{data.cases.map((c) => <li key={c.id}><a href={href('cases', c.id)}>{c.title}</a><span className="dim">{c.conclusion ? 'Your conclusion is recorded' : plural(c.hypotheses.length, 'rival answer')}</span></li>)}</ul></Section>}
      <Section title="Research questions"><Questions project={project} /></Section>

      {total > 0 && <Section title="Verification" aside={queue.length > 0 && <a href={href('verification', queue[0]!.id)}>Review the next claim</a>}>
        <div className="progress" role="img" aria-label={STATUSES.map((s) => `${s.label}: ${data.claims.filter((c) => c.status === s.value).length}`).join('. ')}>
          {(['verified', 'located', 'unverified', 'insufficient', 'disputed'] as const).map((s) => { const n = data.claims.filter((c) => c.status === s).length; return n ? <i key={s} className={`p-${s}`} style={{ flexGrow: n }} /> : null; })}
        </div>
        <ul className="progress-key">{(['verified', 'located', 'unverified', 'insufficient', 'disputed'] as const).map((s) => <li key={s}><StatusMark status={s} />{STATUSES.find((x) => x.value === s)!.label} <strong>{data.claims.filter((c) => c.status === s).length}</strong></li>)}</ul>
        {queue.length > 0 && <><h3>Next to review</h3><div className="claim-list">{queue.slice(0, 3).map((c) => <ClaimLine key={c.id} claim={c} pub={pubs.get(c.publicationId)} hrefTo={href('verification', c.id)} />)}</div></>}
      </Section>}

      {(unresolved.length > 0 || pursued.length > 0) && <Section title="Unresolved">
        <ul className="open-list">
          {pursued.map((g) => <li key={g.id}><a href={href('gaps')}>{g.title}</a><span className="dim">{g.state ? gapStateLabel(g.state) : 'Research gap under pursuit'}</span></li>)}
          {unresolved.slice(0, 6).map((u, i) => <li key={i}><a href={href('controversies', u.c.id)}>{u.text}</a><span className="dim">{u.c.title}</span></li>)}
        </ul>
      </Section>}

      {data.findings.length > 0 && <Section title="In the corpus"><ul className="open-list">{data.findings.map((f) => <li key={f.id}><a href={href('corpus', f.id)}>{f.title}</a></li>)}</ul></Section>}

      {data.notes.length > 0 && <Section title="Notes"><ul className="open-list">{[...data.notes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 4).map((n) => <li key={n.id}><a href={href('notebook', n.id)}>{n.title || 'Untitled note'}</a></li>)}</ul></Section>}
      {edit && <ProjectEditor project={project} onClose={() => setEdit(false)} />}
    </div>
  );
}

const Start = () => {
  const data = useData();
  return <ol className="start">
    <li className={data.publications.length ? 'done' : ''}><a href={href('library')}>Add a publication</a><span>Import from your reference manager, or add a PDF or text.</span></li>
    <li><a href={href('library')}>Record a claim</a><span>Open a text and select the passage that states it.</span></li>
    <li><a href={href('verification')}>Check it</a><span>Compare the quotation and your restatement with the source.</span></li>
    <li><a href={href('genealogy')}>Relate it to another</a><span>Say who supports, criticizes or revises whom, and how you know.</span></li>
  </ol>;
};

const Q_STATUS = [{ value: 'open', label: 'Open' }, { value: 'partial', label: 'Partly answered' }, { value: 'resolved', label: 'Resolved' }] as const;

function Questions({ project }: { project: Project }) {
  const store = useStore();
  const act = useAct();
  const [text, setText] = useState('');
  const [editing, setEditing] = useState<ResearchQuestion | null>(null);
  const save = (questions: ResearchQuestion[]) => act(() => store.updateProject({ questions }));
  const add = () => { if (text.trim()) { void save([...project.questions, { id: newId('q'), text: text.trim(), status: 'open' }]).then((saved) => { if (saved) setText(''); }); } };
  return (
    <>
      <ol className="questions">{project.questions.map((q) => <li key={q.id}><div><p>{q.text}</p>{q.note && <p className="hint">{q.note}</p>}</div><span className="meta"><span>{Q_STATUS.find((s) => s.value === q.status)!.label}</span><Button kind="quiet" onClick={() => setEditing(q)} aria-label={`Edit question: ${q.text}`}>Edit</Button></span></li>)}</ol>
      <form className="inline-form" onSubmit={(e) => { e.preventDefault(); add(); }}><input aria-label="New research question" placeholder="Add a research question" value={text} onChange={(e) => setText(e.target.value)} /><Button type="submit" disabled={!text.trim()}>Add</Button></form>
      {editing && <Dialog title="Edit question" onClose={() => setEditing(null)} onSubmit={() => { if (!editing.text.trim()) return; void save(project.questions.map((q) => (q.id === editing.id ? editing : q))).then((saved) => { if (saved) setEditing(null); }); }}
        footer={<><Button kind="danger" onClick={() => { void save(project.questions.filter((q) => q.id !== editing.id)).then((saved) => { if (saved) setEditing(null); }); }}>Delete</Button><Button onClick={() => setEditing(null)}>Cancel</Button><Button type="submit" kind="primary">Save</Button></>}>
        <Field label="Question">{(p) => <textarea {...p} rows={3} value={editing.text} onChange={(e) => setEditing({ ...editing, text: e.target.value })} />}</Field>
        <Field label="State">{(p) => <select {...p} value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as ResearchQuestion['status'] })}>{Q_STATUS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select>}</Field>
        <Field label="What is known so far">{(p) => <textarea {...p} rows={3} value={editing.note ?? ''} onChange={(e) => setEditing({ ...editing, note: e.target.value || undefined })} />}</Field>
      </Dialog>}
    </>
  );
}

export function ProjectEditor({ project, onClose, onCreated }: { project?: Project; onClose: () => void; onCreated?: () => void }) {
  const store = useStore();
  const act = useAct();
  const [f, setF] = useState({ title: project?.title ?? '', question: project?.question ?? '', description: project?.description ?? '', discipline: project?.discipline ?? '', modules: project?.modules ?? [] });
  const [error, setError] = useState('');
  const save = async () => {
    if (!f.title.trim()) { setError('Give the project a title.'); return; }
    const value = { title: f.title.trim(), question: f.question.trim(), description: f.description.trim(), discipline: f.discipline.trim(), modules: f.modules.length ? f.modules : undefined };
    const ok = await act(async () => { if (project) await store.updateProject(value); else await store.createProject(value); }, project ? 'Project updated.' : undefined);
    if (ok) { onClose(); onCreated?.(); }
  };
  const list = ['Ancient history', 'Archaeology', 'Classics', 'Egyptology', 'History of science', 'Intellectual history', 'Philosophy', 'Religious studies', 'Social sciences'];
  return <Dialog title={project ? 'Edit project' : 'New project'} onClose={onClose} onSubmit={() => void save()} footer={<><Button onClick={onClose}>Cancel</Button><Button type="submit" kind="primary">{project ? 'Save changes' : 'Create project'}</Button></>}>
    <Field label="Title" error={error}>{(p) => <input {...p} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />}</Field>
    <Field label="Central question" hint="The question your sources disagree about. You can refine it later.">{(p) => <textarea {...p} rows={2} value={f.question} onChange={(e) => setF({ ...f, question: e.target.value })} />}</Field>
    <Field label="Discipline">{(p) => <><input {...p} list="disciplines" value={f.discipline} onChange={(e) => { const discipline = e.target.value; setF({ ...f, discipline, modules: [...new Set([...f.modules, ...(project ? [] : MODULES.filter((m) => m.discipline.test(discipline)).map((m) => m.value))])] }); }} /><datalist id="disciplines">{list.map((d) => <option key={d} value={d} />)}</datalist></>}</Field>
    <fieldset className="checks"><legend>Specialised tools</legend>{MODULES.map((m) => <label key={m.value} className="check"><input type="checkbox" checked={f.modules.includes(m.value)} onChange={(e) => setF({ ...f, modules: e.target.checked ? [...f.modules, m.value] : f.modules.filter((x) => x !== m.value) })} /> <span>{m.label}. <span className="dim">{m.description}</span></span></label>)}</fieldset>
    <Field label="Description">{(p) => <textarea {...p} rows={3} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />}</Field>
  </Dialog>;
}
