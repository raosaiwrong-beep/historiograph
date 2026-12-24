import { useEffect, useMemo, useRef, useState } from 'react';
import { authorsShort, claimHolder } from '../../domain/citation';
import { matchesQuery, truncate } from '../../domain/util';
import { useData, useIndex } from '../state';
import { go, type View } from '../router';
import { Dialog, shortYear } from './basics';

interface Hit { view: View; id: string; kind: string; title: string; note: string }

export function Search({ onClose }: { onClose: () => void }) {
  const data = useData();
  const { pubs } = useIndex();
  const [query, setQuery] = useState('');
  const [at, setAt] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  const hits = useMemo<Hit[]>(() => {
    if (!query.trim()) return [];
    const m = (...f: (string | undefined)[]) => matchesQuery(query, ...f);
    return [
      ...data.claims.filter((c) => m(c.normalized, c.quotation, claimHolder(c, pubs.get(c.publicationId)), c.notes)).slice(0, 12).map((c): Hit => ({ view: 'claims', id: c.id, kind: 'Claim', title: c.normalized, note: `${claimHolder(c, pubs.get(c.publicationId))}${pubs.get(c.publicationId) ? `, ${shortYear(pubs.get(c.publicationId)!)}` : ''}` })),
      ...data.publications.filter((p) => m(p.title, p.containerTitle, ...p.authors.map((a) => `${a.given ?? ''} ${a.family}`))).slice(0, 8).map((p): Hit => ({ view: 'library', id: p.id, kind: 'Publication', title: p.title, note: `${authorsShort(p)}, ${shortYear(p)}` })),
      ...data.concepts.filter((k) => m(k.name, k.scopeNote, ...k.attestations.map((a) => `${a.term} ${a.tradition}`))).slice(0, 6).map((k): Hit => ({ view: 'concepts', id: k.id, kind: 'Concept', title: k.name, note: truncate(k.scopeNote, 80) })),
      ...data.ancientSources.filter((s) => m(s.title, ...s.aliases, s.siglum, s.description, ...s.passages.flatMap((p) => p.versions.map((v) => v.text)))).slice(0, 6).map((s): Hit => ({ view: 'sources', id: s.id, kind: 'Source', title: s.title, note: s.siglum ?? '' })),
      ...data.names.filter((n) => m(n.name, n.transliteration, ...n.variants)).slice(0, 6).map((n): Hit => ({ view: 'names', id: n.id, kind: 'Name', title: n.name, note: n.transliteration ?? '' })),
      ...data.cases.filter((c) => m(c.title, c.question, c.background, ...c.hypotheses.map((h) => h.label), ...c.evidence.map((e) => e.text))).slice(0, 4).map((c): Hit => ({ view: 'cases', id: c.id, kind: 'Case', title: c.title, note: '' })),
      ...data.findings.filter((f) => m(f.title, f.question, f.reading)).slice(0, 4).map((f): Hit => ({ view: 'corpus', id: f.id, kind: 'Corpus finding', title: f.title, note: '' })),
      ...data.tables.filter((t) => m(t.title, t.question, ...t.cells.map((c) => c.text))).slice(0, 3).map((t): Hit => ({ view: 'comparisons', id: t.id, kind: 'Comparison', title: t.title, note: '' })),
      ...data.controversies.filter((v) => m(v.title, v.centralQuestion)).slice(0, 4).map((v): Hit => ({ view: 'controversies', id: v.id, kind: 'Controversy', title: v.title, note: '' })),
      ...data.notes.filter((n) => m(n.title, n.body)).slice(0, 6).map((n): Hit => ({ view: 'notebook', id: n.id, kind: 'Note', title: n.title || 'Untitled note', note: '' })),
    ];
  }, [query, data, pubs]);
  useEffect(() => { list.current?.children[at]?.scrollIntoView({ block: 'nearest' }); }, [at]);
  const open = (h?: Hit) => { if (h) { onClose(); go(h.view, h.id); } };
  return (
    <Dialog title="Search the project" onClose={onClose} onSubmit={() => open(hits[at])}>
      <input type="search" autoFocus aria-label="Search" placeholder="Wording, author, title, concept or note" value={query} onChange={(e) => { setQuery(e.target.value); setAt(0); }}
        onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setAt(Math.min(hits.length - 1, at + 1)); } else if (e.key === 'ArrowUp') { e.preventDefault(); setAt(Math.max(0, at - 1)); } }} />
      <ul className="hits" ref={list}>{hits.map((h, i) => <li key={h.view + h.id}><button type="button" className={i === at ? 'hit-on' : ''} onClick={() => open(h)}><span className="hit-kind">{h.kind}</span><span>{h.title}{h.note && <span className="dim"> {h.note}</span>}</span></button></li>)}</ul>
      <p className="hint" role="status">{query.trim() ? (hits.length ? '' : 'Nothing found.') : 'Search covers claims, publications, primary sources, names, concepts, controversies, case studies, corpus findings and notes.'}</p>
    </Dialog>
  );
}
