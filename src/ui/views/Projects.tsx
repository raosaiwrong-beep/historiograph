import { useRef, useState } from 'react';
import { EGYPTOLOGY_PROJECTS, loadEgyptologyProject } from '../../demo/egyptology';
import type { Project } from '../../domain/types';
import { cloneWithNewIds, parseBackup } from '../../storage/backup';
import { useAct, useApp, useMessages, useStore } from '../state';
import { go } from '../router';
import { Button, Confirm, PageHeader } from '../components/basics';
import { ProjectEditor } from './Overview';

export function useProjectActions() {
  const store = useStore();
  const act = useAct();
  const { fail } = useMessages();
  const { projects } = useApp();
  return {
    openDemo: async () => { const { buildDemo } = await import('../../demo/dataset'); const { data, texts } = buildDemo(); if (await act(() => store.installProject(data, texts))) go('overview'); },
    openEgyptology: async (key: string) => { const { data, texts } = await loadEgyptologyProject(key); if (await act(() => store.installProject(data, texts))) go('overview'); },
    restore: async (file: File) => {
      try {
        let b = parseBackup(await file.text());
        // Never overwrite an existing project: a second copy gets its own ids.
        if (projects.some((p) => p.id === b.data.project.id)) b = cloneWithNewIds(b);
        await store.installProject(b.data, b.sourceTexts);
        go('overview');
      } catch (e) { fail(e); }
    },
  };
}

export function RestoreButton({ kind }: { kind?: 'plain' | 'quiet' }) {
  const input = useRef<HTMLInputElement>(null);
  const { restore } = useProjectActions();
  return <><Button kind={kind} onClick={() => input.current?.click()}>Restore from a file</Button><input ref={input} type="file" accept=".json,application/json" hidden data-testid="restore-input" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void restore(f); }} /></>;
}

/** The nine projects of the Egyptology module, each opened (or reset) by itself. */
function EgyptologyProjects() {
  const { projects } = useApp();
  const { openEgyptology } = useProjectActions();
  const [reset, setReset] = useState<(typeof EGYPTOLOGY_PROJECTS)[number] | null>(null);
  return (
    <section className="block demo-list" aria-labelledby="egyptology-projects">
      <h2 id="egyptology-projects">Egyptology and ancient history</h2>
      <p className="hint">Nine independent projects on debates in the field, with original texts, transliterations and translations. Every quotation was compared with its source by a program. The selection and the readings are illustrative.</p>
      <ul className="demos">{EGYPTOLOGY_PROJECTS.map((p) => {
        const present = projects.some((x) => x.id === p.id);
        return <li key={p.key}><span><span className="index-title">{p.title}</span><span className="index-text">{p.question}</span></span><Button small onClick={() => (present ? setReset(p) : void openEgyptology(p.key))} aria-label={`${present ? 'Reset' : 'Open'} the project “${p.title}”`}>{present ? 'Reset' : 'Open'}</Button></li>;
      })}</ul>
      {reset && <Confirm title={`Reset “${reset.title}”?`} action="Reset" onClose={() => setReset(null)} onConfirm={() => { const { key } = reset; setReset(null); void openEgyptology(key); }}><p>Any changes you made to this demonstration project will be lost. Your other projects are not affected.</p></Confirm>}
    </section>
  );
}

export function Welcome() {
  const [creating, setCreating] = useState(false);
  const { openDemo } = useProjectActions();
  return (
    <main className="welcome">
      <p className="wordmark">Historiograph</p>
      <h1>Follow a scholarly claim from its source to the controversy around it.</h1>
      <p className="lead">Record what authors assert, in their own words. Check each quotation against the text, relate it to other claims, and see where the evidence runs out.</p>
      <div className="actions actions-start"><Button kind="primary" onClick={() => setCreating(true)}>Start a project</Button><Button onClick={() => void openDemo()}>Open the demonstration</Button><RestoreButton /></div>
      <p className="hint">The demonstration follows one argument from Herodotus to 1921: were Greek philosophy and science imported from Egypt and Babylonia?</p>
      <p className="hint">No account is needed. Your work is stored in this browser and is not sent anywhere.</p>
      <EgyptologyProjects />
      {creating && <ProjectEditor onClose={() => setCreating(false)} onCreated={() => go('overview')} />}
    </main>
  );
}

export function Projects() {
  const { projects, data } = useApp();
  const store = useStore();
  const act = useAct();
  const { openDemo } = useProjectActions();
  const [creating, setCreating] = useState(false);
  const [remove, setRemove] = useState<Project | null>(null);
  const [resetDemo, setResetDemo] = useState(false);
  const demo = projects.find((p) => p.id === 'pdemo');
  return (
    <div className="view">
      <PageHeader title="Projects" actions={<><RestoreButton /><Button kind="primary" onClick={() => setCreating(true)}>New project</Button></>} />
      <ul className="index">{projects.map((p) => <li key={p.id} className="with-action"><button type="button" className="index-button" onClick={() => void act(() => store.openProject(p.id)).then(() => go('overview'))}><span className="index-title">{p.title}</span>{p.question && <span className="index-text">{p.question}</span>}<span className="meta">{p.id === data?.project.id && <span>Open now</span>}{p.isDemo && <span>Demonstration</span>}<span>Changed {new Date(p.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span></span></button><Button kind="quiet" onClick={() => setRemove(p)} aria-label={`Delete project ${p.title}`}>Delete</Button></li>)}</ul>
      <p className="actions actions-start">{demo ? <Button onClick={() => setResetDemo(true)}>Reset the demonstration</Button> : <Button onClick={() => void openDemo()}>Open the demonstration</Button>}</p>
      <EgyptologyProjects />
      {creating && <ProjectEditor onClose={() => setCreating(false)} onCreated={() => go('overview')} />}
      {remove && <Confirm title={`Delete “${remove.title}”?`} action="Delete project" onClose={() => setRemove(null)} onConfirm={() => { void act(() => store.deleteProject(remove.id), 'Project deleted.'); setRemove(null); }}><p>This removes its publications, texts, claims and notes from this browser. It cannot be undone. To keep a copy, open the project and download the project file from Export first.</p></Confirm>}
      {resetDemo && <Confirm title="Reset the demonstration?" action="Reset" onClose={() => setResetDemo(false)} onConfirm={() => { setResetDemo(false); void openDemo(); }}><p>Any changes you made to the demonstration project will be lost. Your other projects are not affected.</p></Confirm>}
    </div>
  );
}
