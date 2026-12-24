import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import type { ProjectData } from '../domain/types';
import { useApp, useMessages, useNarrow } from './state';
import { href, useRoute, type View } from './router';
import { Button, Dialog } from './components/basics';
import { Search } from './components/Search';
import { Overview } from './views/Overview';
import { Library } from './views/Library';
import { Claims } from './views/Claims';
import { Verification } from './views/Verification';
import { Genealogy } from './views/Genealogy';
import { Timeline } from './views/Timeline';
import { Controversies } from './views/Controversies';
import { Concepts } from './views/Concepts';
import { Gaps } from './views/Gaps';
import { Interpretations } from './views/Interpretations';
import { Sources } from './views/Sources';
import { Names } from './views/Names';
import { Connections } from './views/Connections';
import { Cases } from './views/Cases';
import { Foundations } from './views/Foundations';
import { Trace } from './views/Trace';
import { Comparisons } from './views/Comparisons';
import { Corpus } from './views/Corpus';
import { Reigns } from './views/Reigns';
import { Signs } from './views/Signs';
import { Notebook } from './views/Notebook';
import { Export } from './views/Export';
import { Preferences } from './views/Preferences';
import { Projects, Welcome } from './views/Projects';

const TITLE: Record<View, string> = { overview: 'Overview', library: 'Library', claims: 'Claims', verification: 'Verification', genealogy: 'Genealogy', timeline: 'Timeline', controversies: 'Controversies', concepts: 'Concepts', interpretations: 'Interpretations', sources: 'Primary sources', names: 'Names', connections: 'Connections', cases: 'Case studies', foundations: 'Foundations', trace: 'Trace a conclusion', comparisons: 'Comparisons', corpus: 'Egyptian corpus', reigns: 'Chronology', signs: 'Signs and transliteration', gaps: 'Research gaps', notebook: 'Notebook', export: 'Export', preferences: 'Preferences', projects: 'Projects' };
/** Names, cases and the Egyptological tools appear only in projects that use them. */
function groupsFor(data: ProjectData): { label: string; views: View[] }[] {
  const egypt = !!data.project.modules?.includes('egyptology');
  return [
    { label: 'Sources', views: ['library', 'claims', 'verification', 'sources', ...(egypt || data.names.length ? ['names' as const] : []), ...(egypt || data.connections.length ? ['connections' as const] : [])] },
    { label: 'Analysis', views: ['genealogy', 'timeline', 'interpretations', 'controversies', 'concepts', ...(data.tables.length ? ['comparisons' as const] : []), ...(egypt || data.cases.length ? ['cases' as const, 'foundations' as const] : []), 'gaps'] },
    ...(egypt ? [{ label: 'Egyptology', views: ['corpus' as const, 'reigns' as const, 'signs' as const] }] : []),
    { label: 'Writing', views: ['notebook', 'export'] },
  ];
}
const TABS: View[] = ['overview', 'library', 'claims', 'genealogy'];

export function App() {
  const { ready, data } = useApp();
  const route = useRoute();
  const [searching, setSearching] = useState(false);
  const main = useRef<HTMLElement>(null);
  const first = useRef(true);

  useEffect(() => {
    document.title = data ? `${TITLE[route.view]} · ${data.project.title} · Historiograph` : 'Historiograph';
    window.scrollTo(0, 0);
    if (first.current) { first.current = false; return; }
    main.current?.focus({ preventScroll: true });
  }, [route.view, route.id, data?.project.id]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')) { e.preventDefault(); setSearching(true); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!ready) return <p className="loading" role="status">Opening your projects…</p>;
  const standalone = route.view === 'projects' || route.view === 'preferences';
  if (!data && !standalone) return <><StorageBanner /><Welcome /><Toasts /></>;
  return (
    <div className="shell">
      <a className="skip" href="#content" onClick={(e) => { e.preventDefault(); main.current?.focus(); }}>Skip to content</a>
      <Nav view={route.view} onSearch={() => setSearching(true)} hasProject={!!data} />
      <main ref={main} tabIndex={-1} id="content">
        <StorageBanner />
        <Boundary key={`${route.view}-${data?.project.id}`}>{render(route.view, route.id)}</Boundary>
      </main>
      {searching && data && <Search onClose={() => setSearching(false)} />}
      <Toasts />
    </div>
  );
}

function render(view: View, id?: string): ReactNode {
  switch (view) {
    case 'overview': return <Overview />;
    case 'library': return <Library id={id} />;
    case 'claims': return <Claims id={id} />;
    case 'verification': return <Verification id={id} />;
    case 'genealogy': return <Genealogy id={id} />;
    case 'timeline': return <Timeline />;
    case 'controversies': return <Controversies id={id} />;
    case 'concepts': return <Concepts id={id} />;
    case 'interpretations': return <Interpretations id={id} />;
    case 'gaps': return <Gaps />;
    case 'sources': return <Sources id={id} />;
    case 'names': return <Names id={id} />;
    case 'connections': return <Connections id={id} />;
    case 'cases': return <Cases id={id} />;
    case 'foundations': return <Foundations id={id} />;
    case 'trace': return <Trace id={id} />;
    case 'comparisons': return <Comparisons id={id} />;
    case 'corpus': return <Corpus id={id} />;
    case 'reigns': return <Reigns id={id} />;
    case 'signs': return <Signs />;
    case 'notebook': return <Notebook id={id} />;
    case 'export': return <Export />;
    case 'preferences': return <Preferences />;
    case 'projects': return <Projects />;
  }
}

function Nav({ view, onSearch, hasProject }: { view: View; onSearch: () => void; hasProject: boolean }) {
  const { data } = useApp();
  const narrow = useNarrow();
  const [more, setMore] = useState(false);
  const link = (v: View, close?: () => void) => <li key={v}><a href={href(v)} aria-current={view === v || (view === 'trace' && v === 'cases') ? 'page' : undefined} onClick={close}>{TITLE[v]}</a></li>;
  const groups = (close?: () => void) => <>
    {hasProject && <ul>{link('overview', close)}</ul>}
    {data && groupsFor(data).map((g) => <div key={g.label} className="nav-group"><p>{g.label}</p><ul>{g.views.map((v) => link(v, close))}</ul></div>)}
    <div className="nav-group nav-end"><ul>{link('projects', close)}{link('preferences', close)}</ul></div>
  </>;
  if (narrow) return <>
    <header className="topbar"><a className="topbar-title" href={href('projects')}>{data?.project.title ?? 'Historiograph'}</a>{hasProject && <Button kind="quiet" onClick={onSearch}>Search</Button>}</header>
    <nav className="tabbar" aria-label="Main"><ul>{hasProject && TABS.map((v) => link(v))}<li><button type="button" aria-expanded={more} aria-current={!TABS.includes(view) ? 'page' : undefined} onClick={() => setMore(true)}>More</button></li></ul></nav>
    {more && <Dialog title="Go to" onClose={() => setMore(false)}><nav className="more" aria-label="All sections">{groups(() => setMore(false))}</nav></Dialog>}
  </>;
  return (
    <nav className="side" aria-label="Main">
      <a className="wordmark" href={href('overview')}>Historiograph</a>
      {data && <a className="side-project" href={href('projects')} title="Change project">{data.project.title}</a>}
      {hasProject && <button type="button" className="side-search" onClick={onSearch}>Search <kbd>{/Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘K' : 'Ctrl K'}</kbd></button>}
      {groups()}
    </nav>
  );
}

function StorageBanner() {
  const { persistent } = useApp();
  const [closed, setClosed] = useState(false);
  if (persistent || closed) return null;
  return <div className="banner" role="status"><p>This page is not allowed to store data here, so your work lasts only until you close it. Download or copy the project file from Export to keep it.</p><Button kind="quiet" onClick={() => setClosed(true)}>Dismiss</Button></div>;
}

function Toasts() {
  const { list, dismiss, fail } = useMessages();
  return <div className="toasts" aria-live="polite">{list.map((m) => <div key={m.id} className={`toast toast-${m.tone}`} role={m.tone === 'error' ? 'alert' : undefined}><span>{m.text}</span>{m.undo && <button type="button" onClick={() => { m.undo!().catch(fail); dismiss(m.id); }}>Undo</button>}<button type="button" aria-label="Dismiss message" onClick={() => dismiss(m.id)}>×</button></div>)}</div>;
}

class Boundary extends Component<{ children: ReactNode }, { error?: Error }> {
  state: { error?: Error } = {};
  static getDerivedStateFromError(error: Error) { return { error }; }
  componentDidCatch(error: Error) { console.error(error); }
  render() {
    if (!this.state.error) return this.props.children;
    return <div className="view"><h1>This page could not be shown</h1><p>Your data is safe. You can open another section, or reload the page.</p><p className="hint">{this.state.error.message}</p><p><Button onClick={() => window.location.reload()}>Reload</Button></p></div>;
  }
}
