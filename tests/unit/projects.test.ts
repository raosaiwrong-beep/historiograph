import { describe, expect, it } from 'vitest';
import { EGYPTOLOGY_PROJECTS, loadEgyptologyProject } from '../../src/demo/egyptology';
import { buildDemo } from '../../src/demo/dataset';
import { joinPages, matchQuotation, pageAt } from '../../src/analysis/quoteMatch';
import { relationProblems } from '../../src/domain/rules';
import * as vocab from '../../src/domain/vocab';
import { cloneWithNewIds, makeBackup, parseBackup } from '../../src/storage/backup';
import { RECORD_STORES } from '../../src/storage/adapter';

const all = await Promise.all(EGYPTOLOGY_PROJECTS.map(async (p) => ({ ...p, ...(await loadEgyptologyProject(p.key)) })));
const values = (list: { value: string }[]) => new Set(list.map((t) => t.value));

describe.each(all)('Egyptology project: $title', ({ id, title, question, data, texts }) => {
  const text = new Map(texts.map((t) => [t.id, joinPages(t.pages)]));
  const textOf = (pub: string) => data.sources.filter((s) => s.publicationId === pub).map((s) => text.get(s.id)!).join('\n\n');
  const ids = (list: { id: string }[]) => new Set(list.map((x) => x.id));
  const pubs = ids(data.publications), claims = ids(data.claims), names = ids(data.names), sources = new Map(data.ancientSources.map((s) => [s.id, s]));

  it('matches the entry in the list of projects', () => expect([data.project.id, data.project.title, data.project.question]).toEqual([id, title, question]));
  it('finds every quotation word for word in the stored passage, at the page or section given', () => {
    for (const c of data.claims.filter((x) => x.quotation)) {
      const t = texts.find((x) => x.id === c.anchor!.sourceId)!, m = matchQuotation(c.quotation, joinPages(t.pages));
      expect([c.id, m.kind, pageAt(t.pages, m.start)?.label]).toEqual([c.id, 'exact', c.page ?? c.locator]);
      expect(data.sources.find((s) => s.id === t.id)!.publicationId).toBe(c.publicationId);
    }
  });
  it('gives page numbers only where the text has printed ones', () => {
    for (const c of data.claims.filter((x) => x.page)) expect(textsWithPages()).toContain(c.anchor!.sourceId);
    function textsWithPages() { return texts.filter((t) => t.pages.some((p) => /^[0-9ivxlc]+$/.test(p.label))).map((t) => t.id); }
  });
  it('never gives a page for a modern work read only through its abstract', () => {
    for (const c of data.claims) if (data.publications.find((p) => p.id === c.publicationId)!.recordSource === 'crossref') expect([c.id, c.page]).toEqual([c.id, undefined]);
  });
  it('obeys the rules for relations and quotes the document that states a documented one', () => {
    for (const r of data.relations) expect([r.id, relationProblems(r, data.relations, r.id)]).toEqual([r.id, []]);
    for (const r of data.relations.filter((x) => x.basis === 'documented')) expect([r.id, matchQuotation(r.evidenceQuote!, textOf(r.evidencePublicationId!)).kind]).toEqual([r.id, 'exact']);
  });
  it('lets no work respond to a later one, as far as both are dated', () => {
    const year = (claim: string) => data.publications.find((p) => p.id === data.claims.find((c) => c.id === claim)!.publicationId)!.year;
    for (const r of data.relations) { const a = year(r.from), b = year(r.to); if (a && b) expect([r.id, a >= b]).toEqual([r.id, true]); }
  });
  it('uses only classifications the application knows', () => {
    const known = (list: { value: string }[], used: string[]) => { const v = values(list); expect(used.filter((x) => !v.has(x))).toEqual([]); };
    known(vocab.CLAIM_TYPES, data.claims.map((c) => c.type)); known(vocab.CONFIDENCES, data.claims.map((c) => c.confidence));
    known(vocab.PUBLICATION_TYPES, data.publications.map((p) => p.type)); known(vocab.SOURCE_CATEGORIES, data.ancientSources.map((s) => s.category));
    known(vocab.EVIDENCE_KINDS, [...data.ancientSources.flatMap((s) => s.evidence), ...data.names.flatMap((n) => n.roles.map((r) => r.basis)), ...data.ancientSources.flatMap((s) => s.passages.flatMap((p) => p.commentary.map((c) => c.kind)))]);
    known(vocab.CRUX_KINDS, data.ancientSources.flatMap((s) => s.passages.flatMap((p) => p.cruxes.map((c) => c.kind))));
    known(vocab.NAME_KINDS, data.names.map((n) => n.kind)); known(vocab.EVENT_KINDS, data.ancientSources.flatMap((s) => s.events.map((e) => e.kind)));
    known(vocab.QUESTION_STATES, data.project.questions.map((q) => q.status)); known(vocab.GAP_STATES, data.gaps.flatMap((g) => g.state ?? []));
    known(vocab.STANDINGS, [...data.connections.map((c) => c.standing), ...data.tables.flatMap((t) => t.cells.flatMap((c) => c.standing ?? []))]); known(vocab.SHIFT_CAUSES, data.cases.flatMap((c) => c.history.map((s) => s.cause)));
    known(vocab.RATINGS, data.cases.flatMap((c) => c.evidence.flatMap((e) => Object.values(e.ratings)))); known(vocab.EVIDENCE_KINDS, data.cases.flatMap((c) => c.evidence.map((e) => e.kind)));
    known(vocab.EQUIVALENCES, data.concepts.flatMap((k) => k.comparisons.map((c) => c.judgement)));
  });
  it('has no broken references', () => {
    const missing: string[] = [];
    const need = (ok: boolean, what: string) => { if (!ok) missing.push(what); };
    for (const c of data.claims) {
      need(pubs.has(c.publicationId), c.id);
      for (const r of c.sourceRefs ?? []) need(sources.has(r.sourceId) && (!r.passageId || sources.get(r.sourceId)!.passages.some((p) => p.id === r.passageId)), `${c.id} source`);
      for (const n of c.nameIds ?? []) need(names.has(n), `${c.id} name`);
    }
    for (const r of data.relations) { need(claims.has(r.from) && claims.has(r.to), r.id); if (r.promptedBy) need(!!sources.get(r.promptedBy.sourceId)?.events.some((e) => e.id === r.promptedBy!.eventId), `${r.id} event`); }
    for (const s of data.ancientSources) {
      for (const e of s.events) need(!e.publicationId || pubs.has(e.publicationId), e.id);
      for (const p of s.passages) {
        for (const v of p.versions) { need(!v.publicationId || pubs.has(v.publicationId), v.id); need(!!v.credit, `${v.id} credit`); }
        for (const o of p.cruxes.flatMap((x) => x.options)) need((!o.publicationId || pubs.has(o.publicationId)) && (!o.claimId || claims.has(o.claimId)), o.id);
      }
    }
    for (const n of data.names) { n.links.forEach((l) => need(names.has(l.to), l.id)); n.sourceIds.forEach((s) => need(sources.has(s), n.id)); n.roles.forEach((r) => need((!r.publicationId || pubs.has(r.publicationId)) && (!r.sourceId || sources.has(r.sourceId)) && r.claimIds.every((c) => claims.has(c)), r.id)); }
    for (const b of data.notes) for (const m of b.body.matchAll(/\[\[claim:([a-z0-9]+)\]\]/g)) need(claims.has(m[1]!), `${b.id} note`);
    expect(missing).toEqual([]);
    expect(data.notes.some((b) => /\[@/.test(b.body))).toBe(false);
  });
  it('is marked as demonstration content, and no judgement is attributed to the user', () => {
    expect(data.project.isDemo).toBe(true);
    for (const x of [...data.claims, ...data.relations, ...data.controversies, ...data.ancientSources, ...data.names]) expect(x.origin).toBe('demo');
    expect(data.claims.filter((c) => c.status === 'verified' || c.history.some((h) => h.by === 'researcher'))).toEqual([]);
  });
  it('has the parts the module promises', () => {
    expect(data.claims.length).toBeGreaterThanOrEqual(15); expect(data.relations.length).toBeGreaterThanOrEqual(15); expect(data.gaps.length).toBeGreaterThan(0);
    expect(data.controversies.length).toBeGreaterThan(0); expect(data.ancientSources.length).toBeGreaterThan(0); expect(data.names.length).toBeGreaterThan(0);
  });
  it('survives a project file, and a copy points only at itself', () => {
    const b = parseBackup(JSON.stringify(makeBackup(data, texts)));
    expect(b.version).toBe(3);
    for (const s of RECORD_STORES.filter((x) => x !== 'sources')) expect(b.data[s]).toEqual(data[s]);
    const copy = JSON.stringify(cloneWithNewIds(b));
    const left = RECORD_STORES.flatMap((s) => data[s].map((r) => r.id)).filter((x) => copy.includes(`"${x}"`) || copy.includes(`claim:${x}]`));
    expect(left).toEqual([]);
  });
});

it('no record id occurs in two projects', () => {
  const seen = new Map<string, string>(), twice: string[] = [];
  for (const d of [buildDemo().data, ...all.map((p) => p.data)]) for (const s of RECORD_STORES) for (const r of d[s] ?? []) { if (seen.has(r.id)) twice.push(r.id); seen.set(r.id, d.project.id); }
  expect(twice).toEqual([]);
});

describe('points corrected in the Egyptological review', () => {
  const passages = all.flatMap((p) => p.data.ancientSources.flatMap((s) => s.passages.map((g) => ({ key: `${p.key}: ${s.title}, ${g.label}`, g }))));
  const marks = (x?: string) => (x?.match(/ \[…\] /g) ?? []).length;
  it('marks sentences that are left out, in the signs, the transliteration and every translation of the corpus text', () => {
    const cut = passages.filter(({ g }) => g.versions.some((v) => v.kind === 'transliteration' && marks(v.text)));
    expect(cut.length).toBe(17);
    for (const { key, g } of cut) {
      const n = marks(g.versions.find((v) => v.kind === 'transliteration')!.text);
      if (g.signs) expect([key, marks(g.signs)]).toEqual([key, n]);
      for (const v of g.versions.filter((x) => x.language === 'German' || /^Rendering of the German/.test(x.credit ?? ''))) expect([key, v.language, marks(v.text) >= n]).toEqual([key, v.language, true]);
    }
  });
  it('spells a deity or ruler the same way in every project', () => {
    const seen = new Map<string, string>(), different: string[] = [];
    for (const { data } of all) for (const n of data.names) if (n.signs) { const k = `${n.kind} ${n.name}`; if (seen.has(k) && seen.get(k) !== n.signs) different.push(k); seen.set(k, n.signs); }
    expect(different).toEqual([]);
  });
  it('rests no statement on general knowledge', () => {
    for (const { data } of all) expect(JSON.stringify(data)).not.toMatch(/general knowledge|no source was checked/);
  });
  it('gives a place for every use of a study that is cited and not quoted, and says what was read of it', () => {
    let uses = 0;
    for (const { data } of all) {
      const studies = new Map(data.publications.filter((p) => p.notes?.startsWith('Consulted for the source review')).map((p) => [p.id, p]));
      for (const p of studies.values()) { expect(p.notes).toMatch(/review of December 2026: .{5,}\. Cited for particular points, not quoted\.$/); expect(p.authors.length, p.title).toBeGreaterThan(0); }
      expect(data.claims.filter((c) => studies.has(c.publicationId))).toEqual([]);
      const seen = (x: unknown, path: string): void => {
        if (!x || typeof x !== 'object') return;
        const o = x as Record<string, unknown>;
        if (typeof o.publicationId === 'string' && studies.has(o.publicationId)) { uses++; expect(o.locator, `${path} cites ${studies.get(o.publicationId)!.title}`).toBeTruthy(); }
        for (const [k, v] of Object.entries(o)) seen(v, `${path}/${k}`);
      };
      seen(data.claims, 'claims'); seen(data.ancientSources, 'sources'); seen(data.names, 'names');
    }
    expect(uses).toBeGreaterThan(40);
  });
  it('sorts the main statements of every project by how firm they are', () => {
    for (const { data } of all) {
      const note = data.notes.find((n) => n.title === 'How firm is the ground?');
      const parts = note!.body.split(/^#### .+$/m).slice(1);
      expect([data.project.title, note!.body.match(/^#### .+$/gm)]).toEqual([data.project.title, ['#### Established', '#### Widely accepted interpretation', '#### Disputed', '#### Without sufficient support']]);
      for (const x of parts) expect(x).toMatch(/^\s*- /);
    }
  });
});
