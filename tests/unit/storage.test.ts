import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { MemoryAdapter, openStorage } from '../../src/storage/adapter';
import { Store } from '../../src/storage/store';
import { cloneWithNewIds, makeBackup, parseBackup } from '../../src/storage/backup';
import { buildDemo } from '../../src/demo/dataset';

const { data, texts } = buildDemo();
let n = 0;

for (const kind of ['IndexedDB', 'memory'] as const) {
  describe(`store on ${kind}`, () => {
    let store: Store;
    const name = () => `t${n}`;
    beforeEach(async () => {
      n++;
      store = new Store(kind === 'memory' ? new MemoryAdapter() : await openStorage(name()));
      await store.init();
      await store.installProject(structuredClone(data), structuredClone(texts));
    });
    const d = () => store.getState().data!;

    it('installs and reads back a whole project', async () => {
      expect(d().claims).toHaveLength(data.claims.length);
      expect(await store.sourceTexts(data.project.id)).toHaveLength(texts.length);
      if (kind === 'IndexedDB') {
        const again = new Store(await openStorage(name()));
        await again.init();
        expect(again.getState().data!.relations).toHaveLength(data.relations.length);
      }
    });
    it('deleting a claim leaves no dangling links, and undo restores everything', async () => {
      const before = structuredClone(d());
      const undo = await store.removeClaims(['dc25', 'dc11']);
      const json = JSON.stringify({ r: d().relations, v: d().controversies, k: d().concepts, g: d().gaps });
      expect(json).not.toMatch(/"dc25"|"dc11"/);
      await undo();
      const sort = (x: { id: string }[]) => [...x].sort((a, b) => a.id.localeCompare(b.id));
      for (const c of ['claims', 'relations', 'controversies', 'concepts', 'gaps'] as const) expect(sort(d()[c])).toEqual(sort(before[c]));
    });
    it('deleting a publication removes its text and undo brings it back', async () => {
      const source = d().sources.find((s) => s.publicationId === 'dbbenn')!;
      const undo = await store.removePublications(['dbbenn']);
      expect(await store.sourceText(source.id)).toBeUndefined();
      expect(d().claims.some((c) => c.publicationId === 'dbbenn')).toBe(false);
      await undo();
      expect((await store.sourceText(source.id))?.pages.length).toBeGreaterThan(0);
    });
    it('deleting a project removes all its records', async () => {
      await store.deleteProject(data.project.id);
      expect(store.getState().data).toBeNull();
      expect(await store.sourceTexts(data.project.id)).toHaveLength(0);
    });
  });
}

describe('project files', () => {
  const json = JSON.stringify(makeBackup(data, texts));
  it('round-trips without loss', () => {
    const b = parseBackup(json);
    expect(b.data.claims).toEqual(data.claims);
    expect(b.sourceTexts).toEqual(texts);
  });
  it('a copy has new ids and consistent links', () => {
    const c = cloneWithNewIds(parseBackup(json));
    const ids = new Set(c.data.claims.map((x) => x.id));
    expect(ids.has('dc25')).toBe(false);
    for (const r of c.data.relations) { expect(ids.has(r.from)).toBe(true); expect(ids.has(r.to)).toBe(true); }
    for (const m of c.data.notes.flatMap((x) => [...x.body.matchAll(/\[\[claim:(\w+)\]\]/g)])) expect(ids.has(m[1]!)).toBe(true);
    expect(c.data.claims[0]!.quotation).toBe(data.claims[0]!.quotation);
  });
  it('refuses foreign, damaged and newer files with a reason', () => {
    expect(() => parseBackup('nope')).toThrow(/not valid JSON/);
    expect(() => parseBackup('{"a":1}')).toThrow(/not a Historiograph/);
    expect(() => parseBackup(JSON.stringify({ ...JSON.parse(json), version: 99 }))).toThrow(/newer version/);
    expect(() => parseBackup(JSON.stringify({ ...JSON.parse(json), data: { ...data, claims: [null] } }))).toThrow(/damaged/);
  });
});
