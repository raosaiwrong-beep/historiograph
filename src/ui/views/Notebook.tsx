import { useEffect, useRef, useState } from 'react';
import type { Note } from '../../domain/types';
import { newId, now, truncate } from '../../domain/util';
import { useAct, useData, useMessages, useNarrow, useStore } from '../state';
import { go, href } from '../router';
import { Button, ClaimPicker, cx, Dialog, Empty, PageHeader, Switch } from '../components/basics';
import { Markdown } from '../components/markdown';

export function Notebook({ id }: { id?: string }) {
  const data = useData();
  const store = useStore();
  const act = useAct();
  const narrow = useNarrow();
  const notes = [...data.notes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const current = data.notes.find((n) => n.id === id);
  const create = async () => { const t = now(); const n: Note = { id: newId('n'), projectId: data.project.id, title: '', body: '', createdAt: t, updatedAt: t }; if (await act(() => store.put('notes', n))) go('notebook', n.id); };
  if (narrow && current) return <div className="view"><Editor key={current.id} note={current} /></div>;
  return (
    <div className={cx('view', 'view-split', !current && 'view-split-empty')}>
      <div className="split-list">
        <PageHeader title="Notebook" actions={<Button kind="primary" onClick={() => void create()}>New note</Button>} />
        <ul className="index">{notes.map((n) => <li key={n.id}><a href={href('notebook', n.id)} aria-current={n.id === id ? 'true' : undefined}><span className="index-title">{n.title || 'Untitled note'}</span><span className="index-text">{truncate(n.body.replace(/\[\[claim:[a-z0-9]+\]\]/gi, '').replace(/[#*_>`]/g, '').replace(/\s+/g, ' ').trim(), 110)}</span></a></li>)}</ul>
        {!notes.length && <Empty title="No notes yet">Notes can cite claims. The citation stays linked to its source and is written out in exports.</Empty>}
      </div>
      {!narrow && <div className="split-detail">{current ? <Editor key={current.id} note={current} /> : id ? <Empty title="This note no longer exists" /> : !!notes.length && <p className="placeholder">Choose a note to read or edit it.</p>}</div>}
    </div>
  );
}

function Editor({ note }: { note: Note }) {
  const store = useStore();
  const act = useAct();
  const narrow = useNarrow();
  const { fail } = useMessages();
  const [title, setTitle] = useState(note.title);
  const [body, setBody] = useState(note.body);
  const [mode, setMode] = useState<'read' | 'write'>(note.body ? 'read' : 'write');
  const [picking, setPicking] = useState(false);
  const [state, setState] = useState<'saved' | 'saving'>('saved');
  const area = useRef<HTMLTextAreaElement>(null);
  const caret = useRef<number | null>(null);
  // Autosave shortly after typing stops, and at once when leaving the note.
  const latest = useRef({ title, body });
  latest.current = { title, body };
  const saved = useRef({ title: note.title, body: note.body });
  const flush = useRef(async () => {});
  flush.current = async () => {
    const v = latest.current;
    if (v.title === saved.current.title && v.body === saved.current.body) return;
    const previous = saved.current;
    saved.current = v;
    try { await store.put('notes', { ...note, ...v, updatedAt: now() }); setState('saved'); } catch (e) { saved.current = previous; fail(e); }
  };
  useEffect(() => {
    if (title === saved.current.title && body === saved.current.body) return;
    setState('saving');
    const t = window.setTimeout(() => void flush.current(), 500);
    return () => window.clearTimeout(t);
  }, [title, body]);
  const deleted = useRef(false);
  useEffect(() => {
    const leave = () => { if (!deleted.current) void flush.current(); };
    window.addEventListener('pagehide', leave);
    return () => { window.removeEventListener('pagehide', leave); leave(); };
  }, []);
  const insert = (id: string) => { const at = caret.current ?? body.length; setBody(`${body.slice(0, at)}${at && !/\s$/.test(body.slice(0, at)) ? ' ' : ''}[[claim:${id}]]${body.slice(at)}`); setPicking(false); setMode('write'); };
  return (
    <article className="detail note">
      {narrow && <a className="back" href={href('notebook')}>← Notebook</a>}
      <input className="note-title" aria-label="Title" placeholder="Untitled note" value={title} onChange={(e) => setTitle(e.target.value)} />
      <div className="note-tools"><Switch label="Mode" value={mode} onChange={setMode} options={[{ value: 'read', label: 'Read' }, { value: 'write', label: 'Write' }]} />
        <Button small onClick={() => { caret.current = mode === 'write' ? area.current?.selectionStart ?? null : null; setPicking(true); }}>Cite a claim</Button><span className="hint" role="status">{state === 'saved' ? 'Saved' : 'Saving…'}</span></div>
      {mode === 'write' ? <><textarea ref={area} className="note-body" aria-label="Note" rows={18} value={body} onChange={(e) => setBody(e.target.value)} /><p className="hint">Markdown: ## heading, *italic*, **bold**, - list, &gt; quotation.</p></>
        : body.trim() ? <Markdown text={body} /> : <p className="dim">This note is empty.</p>}
      <p><Button kind="danger" onClick={() => { deleted.current = true; void act(() => store.commit([{ op: 'delete', in: 'notes', id: note.id }]), 'Note deleted.'); go('notebook'); }}>Delete note</Button></p>
      {picking && <Dialog wide title="Cite a claim" onClose={() => setPicking(false)}><ClaimPicker label="Claim" value="" onChange={insert} /></Dialog>}
    </article>
  );
}
