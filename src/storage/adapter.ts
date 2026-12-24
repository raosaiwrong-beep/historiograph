import { openDB, type IDBPDatabase } from 'idb';
import type { ID } from '../domain/types';

/** Collections present since the first release. Every project file contains them. */
export const BASE_STORES = [
  'publications', 'sources', 'annotations', 'claims', 'relations', 'concepts', 'controversies', 'gaps', 'notes',
] as const;
/** Added in database version 2. Earlier databases gain them empty; nothing else changes. */
export const ADDED_STORES = ['ancientSources', 'names'] as const;
/** Added in database version 3, in the same way. */
export const RESEARCH_STORES = ['cases', 'findings', 'connections', 'tables'] as const;
/** Added in database version 4: what several arguments rest on. */
export const FOUNDATION_STORES = ['foundations'] as const;
export const RECORD_STORES = [...BASE_STORES, ...ADDED_STORES, ...RESEARCH_STORES, ...FOUNDATION_STORES] as const;
export const STORES = ['projects', ...RECORD_STORES, 'sourceTexts', 'files', 'settings'] as const;
export type StoreName = (typeof STORES)[number];

export interface StoredRecord { id: ID; projectId?: ID }
export interface WriteBatch {
  puts?: { store: StoreName; value: StoredRecord }[];
  deletes?: { store: StoreName; id: ID }[];
}

/** The only persistence contract the application knows. A server adapter can replace it. */
export interface StorageAdapter {
  readonly persistent: boolean;
  get<T>(store: StoreName, id: ID): Promise<T | undefined>;
  all<T>(store: StoreName): Promise<T[]>;
  byProject<T>(store: StoreName, projectId: ID): Promise<T[]>;
  /** All-or-nothing. */
  write(batch: WriteBatch): Promise<void>;
}

const DB_NAME = 'historiograph';
const DB_VERSION = 4;

class IndexedDbAdapter implements StorageAdapter {
  readonly persistent = true;
  private db: IDBPDatabase;
  constructor(db: IDBPDatabase) { this.db = db; }
  get<T>(store: StoreName, id: ID) { return this.db.get(store, id) as Promise<T | undefined>; }
  all<T>(store: StoreName) { return this.db.getAll(store) as Promise<T[]>; }
  byProject<T>(store: StoreName, projectId: ID) { return this.db.getAllFromIndex(store, 'projectId', projectId) as Promise<T[]>; }
  async write({ puts = [], deletes = [] }: WriteBatch) {
    const names = [...new Set([...puts, ...deletes].map((o) => o.store))];
    if (!names.length) return;
    const tx = this.db.transaction(names, 'readwrite');
    // Failures surface through tx.done, which rejects once for the whole batch.
    for (const { store, id } of deletes) void tx.objectStore(store).delete(id).catch(() => undefined);
    for (const { store, value } of puts) void tx.objectStore(store).put(value).catch(() => undefined);
    await tx.done;
  }
}

/** Used when the browser blocks IndexedDB. Data lasts until the tab closes. */
export class MemoryAdapter implements StorageAdapter {
  readonly persistent = false;
  private data = new Map<StoreName, Map<ID, unknown>>(STORES.map((s) => [s, new Map()]));
  async get<T>(store: StoreName, id: ID) { return structuredClone(this.data.get(store)!.get(id)) as T | undefined; }
  async all<T>(store: StoreName) { return structuredClone([...this.data.get(store)!.values()]) as T[]; }
  async byProject<T>(store: StoreName, projectId: ID) {
    return (await this.all<StoredRecord>(store)).filter((r) => r.projectId === projectId) as T[];
  }
  async write({ puts = [], deletes = [] }: WriteBatch) {
    const cloned = puts.map((p) => ({ ...p, value: structuredClone(p.value) }));
    for (const { store, id } of deletes) this.data.get(store)!.delete(id);
    for (const { store, value } of cloned) this.data.get(store)!.set(value.id, value);
  }
}

export async function openStorage(name = DB_NAME): Promise<StorageAdapter> {
  try {
    const db = await openDB(name, DB_VERSION, {
      upgrade(database, oldVersion) {
        const create = (store: StoreName) => {
          const s = database.createObjectStore(store, { keyPath: 'id' });
          if (store !== 'projects' && store !== 'settings') s.createIndex('projectId', 'projectId');
        };
        const later: readonly string[] = [...ADDED_STORES, ...RESEARCH_STORES, ...FOUNDATION_STORES];
        if (oldVersion < 1) for (const store of STORES) if (!later.includes(store)) create(store);
        if (oldVersion < 2) for (const store of ADDED_STORES) create(store);
        if (oldVersion < 3) for (const store of RESEARCH_STORES) create(store);
        if (oldVersion < 4) for (const store of FOUNDATION_STORES) create(store);
      },
      // Let a newer version of the application open in another tab.
      blocking: (_c, _b, event) => (event.target as IDBDatabase).close(),
    });
    return new IndexedDbAdapter(db);
  } catch (error) {
    console.warn('IndexedDB is unavailable; using temporary in-memory storage.', error);
    return new MemoryAdapter();
  }
}
