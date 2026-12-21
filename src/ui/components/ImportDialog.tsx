import { useRef, useState } from 'react';
import type { Publication } from '../../domain/types';
import { fullReference } from '../../domain/citation';
import { plural } from '../../domain/util';
import { findDuplicate, importFile, lookupDoi, toPublication, type SourceBundle } from '../../importers';
import { useAct, useData, useMessages, useStore } from '../state';
import { go } from '../router';
import type { Change } from '../../storage/store';
import { Button, cx, Dialog, Field, Switch } from './basics';
import { Inline } from './markdown';

const ACCEPT = '.pdf,.txt,.text,.md,.markdown,.bib,.bibtex,.ris';

/** Adds files or DOI records. With `attachTo`, the files become text for an existing record. */
export function ImportDialog({ attachTo, onClose, onManual, initial = 'files' }: { attachTo?: Publication; onClose: () => void; onManual?: () => void; initial?: 'files' | 'doi' }) {
  const [tab, setTab] = useState<'files' | 'doi'>(initial);
  return (
    <Dialog title={attachTo ? 'Attach source text' : 'Add publications'} onClose={onClose}>
      {!attachTo && <Switch label="Method" value={tab} onChange={setTab} options={[{ value: 'files', label: 'From files' }, { value: 'doi', label: 'By DOI' }]} />}
      {tab === 'files' ? <Files attachTo={attachTo} onClose={onClose} /> : <Doi onClose={onClose} />}
      {onManual && <p className="hint">You can also <Button kind="quiet" onClick={onManual}>enter a record by hand</Button>.</p>}
    </Dialog>
  );
}

function Files({ attachTo, onClose }: { attachTo?: Publication; onClose: () => void }) {
  const data = useData();
  const store = useStore();
  const { notify } = useMessages();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState('');
  const [log, setLog] = useState<{ text: string; bad?: boolean }[]>([]);

  const run = async (files: File[]) => {
    const lines: { text: string; bad?: boolean }[] = [];
    const known = [...data.publications];
    const added: Publication[] = [];
    const bundles: SourceBundle[] = [];
    for (const file of files) {
      setBusy(`Reading ${file.name}`);
      try {
        const r = await importFile(file, data.project.id, known, attachTo?.id, setBusy);
        if (attachTo && r.records.length) { lines.push({ text: `“${file.name}” holds bibliographic records, not text, so it was not attached.`, bad: true }); continue; }
        known.push(...r.records); added.push(...r.records); bundles.push(...r.sources);
        lines.push({ text: `${file.name}: ${[r.records.length && plural(r.records.length, 'record'), r.sources.length && 'text attached', r.duplicates.length && `${plural(r.duplicates.length, 'record')} already in the library`].filter(Boolean).join(', ') || 'nothing to import'}.`, bad: !r.records.length && !r.sources.length && !r.duplicates.length });
        lines.push(...r.warnings.map((text) => ({ text, bad: true })));
      } catch (e) { lines.push({ text: (e as Error).message, bad: true }); }
    }
    if (added.length || bundles.length) {
      const changes: Change[] = [...added.map((value): Change => ({ op: 'put', in: 'publications', value })), ...bundles.map((b): Change => ({ op: 'put', in: 'sources', value: b.meta }))];
      try {
        const undo = await store.commit(changes, { puts: bundles.flatMap((b) => [{ store: 'sourceTexts' as const, value: b.text }, ...(b.file ? [{ store: 'files' as const, value: b.file }] : [])]) });
        notify(attachTo ? 'Source text attached.' : `${plural(added.length, 'publication')} added.`, undo);
      } catch (e) { lines.push({ text: `The import could not be saved: ${(e as Error).message}`, bad: true }); }
    }
    setBusy('');
    if (!lines.some((l) => l.bad) && (attachTo || added.length)) { onClose(); if (!attachTo && added.length === 1) go('library', added[0]!.id); }
    else setLog(lines);
  };

  return (
    <>
      <div className={cx('drop', over && 'drop-over')} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); void run([...e.dataTransfer.files]); }}>
        <p>{attachTo ? 'PDF, plain text or Markdown' : 'PDF, plain text, Markdown, BibTeX or RIS'}</p>
        <Button kind="primary" disabled={!!busy} onClick={() => input.current?.click()}>Choose files</Button>
        <p className="hint">You can also drop files here. They stay in this browser.</p>
        <input ref={input} type="file" multiple hidden accept={attachTo ? '.pdf,.txt,.text,.md,.markdown' : ACCEPT} data-testid="file-input" onChange={(e) => { const l = [...(e.target.files ?? [])]; e.target.value = ''; if (l.length) void run(l); }} />
      </div>
      {busy && <p role="status">{busy}…</p>}
      {log.length > 0 && <><ul className="log" aria-live="polite">{log.map((l, i) => <li key={i} className={l.bad ? 'log-bad' : ''}>{l.text}</li>)}</ul><p><Button onClick={onClose}>Done</Button></p></>}
    </>
  );
}

function Doi({ onClose }: { onClose: () => void }) {
  const data = useData();
  const store = useStore();
  const act = useAct();
  const [doi, setDoi] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [found, setFound] = useState<{ pub: Publication; from: string; twin?: Publication } | null>(null);
  const [failed, setFailed] = useState<{ doi: string; failures: string[] } | null>(null);

  const look = async () => {
    setBusy(true); setError(''); setFound(null); setFailed(null);
    try {
      const r = await lookupDoi(doi);
      if ('record' in r) setFound({ pub: toPublication(r.record, data.project.id), from: r.from, twin: findDuplicate(r.record, data.publications) });
      else setFailed(r);
    } catch (e) { setError((e as Error).message); }
    setBusy(false);
  };
  const add = async (pub: Publication) => { if (await act(() => store.put('publications', pub), 'Publication added.')) { onClose(); go('library', pub.id); } };

  return (
    <>
      <Field label="DOI" error={error} hint="The DOI is sent to Crossref and, if Crossref has no record, to OpenAlex. Nothing else from your project is sent.">
        {(p) => <input {...p} value={doi} placeholder="10.xxxx/…" autoComplete="off" onChange={(e) => setDoi(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void look(); } }} />}
      </Field>
      <p><Button kind="primary" disabled={busy || !doi.trim()} onClick={() => void look()}>{busy ? 'Looking up…' : 'Look up'}</Button></p>
      {found && <div className="notice" role="status">
        <p><Inline text={fullReference(found.pub)} /></p>
        <p className="hint">Record supplied by {found.from}. Check it against the title page before citing.</p>
        {found.twin ? <p>This publication is already in the library.</p> : <Button kind="primary" onClick={() => void add(found.pub)}>Add to library</Button>}
      </div>}
      {failed && <div className="notice notice-error" role="alert">
        <p><strong>No record was retrieved.</strong></p>
        <ul>{failed.failures.map((f) => <li key={f}>{f}</li>)}</ul>
        <p>You can keep the DOI as a placeholder. It will be marked incomplete, with no title or author, until you fill it in.</p>
        <Button onClick={() => void add(toPublication({ type: 'other', title: `Unidentified work (doi:${failed.doi})`, authors: [], doi: failed.doi, tags: [], recordSource: 'manual', incomplete: true }, data.project.id))}>Save as incomplete record</Button>
      </div>}
    </>
  );
}
