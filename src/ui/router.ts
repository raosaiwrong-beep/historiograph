import { useSyncExternalStore } from 'react';

/** Routes live in the hash as "#view" or "#view-id" so that the app runs from any path or from a file. */
export const VIEWS = ['overview', 'library', 'claims', 'verification', 'genealogy', 'timeline', 'controversies', 'concepts', 'interpretations', 'gaps', 'cases', 'foundations', 'trace', 'comparisons', 'sources', 'names', 'connections', 'corpus', 'reigns', 'signs', 'notebook', 'export', 'preferences', 'projects'] as const;
export type View = (typeof VIEWS)[number];
export interface Route { view: View; id?: string }

export function parseHash(hash: string): Route {
  const raw = decodeURIComponent(hash.replace(/^#/, ''));
  const cut = raw.indexOf('-');
  const view = (cut < 0 ? raw : raw.slice(0, cut)) as View;
  if (!VIEWS.includes(view)) return { view: 'overview' };
  return { view, id: cut < 0 ? undefined : raw.slice(cut + 1) || undefined };
}
export const href = (view: View, id?: string): string => `#${view}${id ? `-${id}` : ''}`;
export const go = (view: View, id?: string): void => { window.location.hash = href(view, id); };

const subscribe = (fn: () => void) => { window.addEventListener('hashchange', fn); return () => window.removeEventListener('hashchange', fn); };
let cached = { hash: '\u0000', route: { view: 'overview' } as Route };
const snapshot = (): Route => {
  const { hash } = window.location;
  if (hash !== cached.hash) cached = { hash, route: parseHash(hash) };
  return cached.route;
};
export const useRoute = (): Route => useSyncExternalStore(subscribe, snapshot);
