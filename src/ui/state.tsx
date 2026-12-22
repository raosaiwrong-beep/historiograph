import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import type { Claim, Concept, ID, ProjectData, Publication, SourceMeta, SourceText } from '../domain/types';
import { byId, newId, now } from '../domain/util';
import { fold } from '../domain/util';
import type { AppState, Change, Store } from '../storage/store';
import { DEFAULT_AI, isConfigured, type AiSettings } from '../ai/providers';

const StoreContext = createContext<Store | null>(null);
export const StoreProvider = ({ store, children }: { store: Store; children: ReactNode }) => <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
export function useStore(): Store {
  const s = useContext(StoreContext);
  if (!s) throw new Error('StoreProvider is missing.');
  return s;
}
export function useApp(): AppState { const s = useStore(); return useSyncExternalStore(s.subscribe, s.getState); }
/** Only for views that are rendered while a project is open. */
export function useData(): ProjectData {
  const { data } = useApp();
  if (!data) throw new Error('No project is open.');
  return data;
}

export interface Index { claims: Map<ID, Claim>; pubs: Map<ID, Publication>; concepts: Map<ID, Concept>; sources: Map<ID, SourceMeta> }
export function useIndex(): Index {
  const d = useData();
  return useMemo(() => ({ claims: byId(d.claims), pubs: byId(d.publications), concepts: byId(d.concepts), sources: byId(d.sources) }), [d.claims, d.publications, d.concepts, d.sources]);
}

// ---- Messages -------------------------------------------------------------

export interface Message { id: string; text: string; tone: 'info' | 'error'; undo?: () => Promise<void> }
interface Messages { list: Message[]; notify(text: string, undo?: () => Promise<void>): void; fail(error: unknown): void; dismiss(id: string): void }
const MessageContext = createContext<Messages | null>(null);

export function MessageProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<Message[]>([]);
  const dismiss = useCallback((id: string) => setList((l) => l.filter((m) => m.id !== id)), []);
  const add = useCallback((m: Omit<Message, 'id'>) => {
    const id = newId('m');
    // A new notice replaces a plain one; errors and offers to undo stay beside it.
    setList((l) => [...l.filter((x) => x.tone === 'error' || x.undo).slice(-2), { ...m, id }]);
    window.setTimeout(() => dismiss(id), m.tone === 'error' ? 12_000 : m.undo ? 9_000 : 5_000);
  }, [dismiss]);
  const value = useMemo<Messages>(() => ({
    list, dismiss,
    notify: (text, undo) => add({ text, tone: 'info', undo }),
    fail: (e) => { console.error(e); add({ text: e instanceof Error ? e.message : String(e), tone: 'error' }); },
  }), [list, add, dismiss]);
  return <MessageContext.Provider value={value}>{children}</MessageContext.Provider>;
}
export function useMessages(): Messages {
  const m = useContext(MessageContext);
  if (!m) throw new Error('MessageProvider is missing.');
  return m;
}

/** Runs a change, announces it with an undo action, and reports failures. */
export function useAct() {
  const { notify, fail } = useMessages();
  return useCallback(async (work: () => Promise<(() => Promise<void>) | void>, done?: string): Promise<boolean> => {
    try { const undo = await work(); if (done) notify(done, undo ?? undefined); return true; } catch (e) { fail(e); return false; }
  }, [notify, fail]);
}

// ---- Preferences ----------------------------------------------------------

export type Theme = 'system' | 'light' | 'dark';
export interface Preferences { theme: Theme; ai: AiSettings; rememberKey: boolean }
const DEFAULTS: Preferences = { theme: 'system', ai: DEFAULT_AI, rememberKey: false };
interface PreferenceState { prefs: Preferences; aiKey: string; aiReady: boolean; save(patch: Partial<Preferences>): void; setKey(key: string, remember: boolean): void }
const PreferenceContext = createContext<PreferenceState | null>(null);

// The theme is also kept where it can be read at once, so that the page never flashes
// in the wrong colours while the stored preferences load.
const THEME_KEY = 'historiograph-theme';
const hostTheme = typeof document === 'undefined' ? null : document.documentElement.getAttribute('data-theme');
function applyTheme(theme: string | null) {
  const root = document.documentElement;
  if (theme === 'light' || theme === 'dark') root.setAttribute('data-theme', theme);
  else if (hostTheme) root.setAttribute('data-theme', hostTheme);
  else root.removeAttribute('data-theme');
}
export function applyRememberedTheme() { try { applyTheme(localStorage.getItem(THEME_KEY)); } catch { /* No quick storage here; the theme follows a moment later. */ } }

export function PreferenceProvider({ children }: { children: ReactNode }) {
  const store = useStore();
  const [prefs, setPrefs] = useState<Preferences>(DEFAULTS);
  // Nothing is shown before the preferences are known: an early change would overwrite the stored ones.
  const [ready, setReady] = useState(false);
  // The key is held here for the session. It reaches storage only if the user asks.
  const [aiKey, setAiKey] = useState('');
  useEffect(() => {
    void (async () => {
      try {
        const saved = await store.getSetting<Partial<Preferences>>('preferences');
        if (saved) setPrefs({ ...DEFAULTS, ...saved, ai: { ...DEFAULT_AI, ...saved.ai } });
        if (saved?.rememberKey) setAiKey((await store.getSetting<string>('ai-key')) ?? '');
      } catch (e) { console.error(e); }
      setReady(true);
    })();
  }, [store]);
  useLayoutEffect(() => {
    if (!ready) return;
    applyTheme(prefs.theme);
    try { localStorage.setItem(THEME_KEY, prefs.theme); } catch { /* The stored preferences still hold it. */ }
  }, [prefs.theme, ready]);
  const value = useMemo<PreferenceState>(() => ({
    prefs, aiKey, aiReady: isConfigured(prefs.ai, aiKey),
    save: (patch) => { const next = { ...prefs, ...patch }; setPrefs(next); void store.setSetting('preferences', next); },
    setKey: (key, remember) => {
      setAiKey(key);
      const next = { ...prefs, rememberKey: remember };
      setPrefs(next);
      void store.setSetting('preferences', next);
      void store.setSetting('ai-key', remember ? key : '');
    },
  }), [prefs, aiKey, store]);
  return ready ? <PreferenceContext.Provider value={value}>{children}</PreferenceContext.Provider> : null;
}
export function usePreferences(): PreferenceState {
  const p = useContext(PreferenceContext);
  if (!p) throw new Error('PreferenceProvider is missing.');
  return p;
}

// ---- Data helpers ---------------------------------------------------------

/** Loads a source text; undefined while loading, null if it is missing. */
export function useSourceText(id?: ID): SourceText | null | undefined {
  const store = useStore();
  const [state, setState] = useState<{ id?: ID; text: SourceText | null }>();
  useEffect(() => {
    if (!id) return;
    let live = true;
    void store.sourceText(id).then((t) => { if (live) setState({ id, text: t ?? null }); }, () => { if (live) setState({ id, text: null }); });
    return () => { live = false; };
  }, [id, store]);
  if (!id) return null;
  return state?.id === id ? state.text : undefined;
}

export async function textsOf(store: Store, data: ProjectData, publicationId: ID): Promise<SourceText[]> {
  const list = await Promise.all(data.sources.filter((s) => s.publicationId === publicationId).map((s) => store.sourceText(s.id)));
  return list.filter((t): t is SourceText => !!t);
}

/** Finds concepts by name and prepares records for the new ones. */
export function resolveConcepts(names: string[], data: ProjectData): { ids: ID[]; changes: Change[] } {
  const changes: Change[] = [];
  const ids: ID[] = [];
  for (const name of names.map((n) => n.trim()).filter(Boolean)) {
    const found = data.concepts.find((c) => fold(c.name) === fold(name));
    if (found) { if (!ids.includes(found.id)) ids.push(found.id); continue; }
    const value: Concept = { id: newId('k'), projectId: data.project.id, name, scopeNote: '', attestations: [], comparisons: [], createdAt: now() };
    changes.push({ op: 'put', in: 'concepts', value });
    ids.push(value.id);
  }
  return { ids, changes };
}

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    useCallback((fn) => { const m = window.matchMedia(query); m.addEventListener('change', fn); return () => m.removeEventListener('change', fn); }, [query]),
    () => window.matchMedia(query).matches,
  );
}
export const useNarrow = (): boolean => useMediaQuery('(max-width: 859px)');
