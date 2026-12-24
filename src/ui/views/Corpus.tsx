import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import type { CorpusFinding, CorpusQuery } from '../../domain/types';
import { companions, countByPeriod, loadCorpus, searchLemmas, textsWith, type Corpus as Index, type CorpusLemma } from '../../egyptology/corpus';
import { matchesQuery, newId, now, plural } from '../../domain/util';
import { useAct, useData, useStore } from '../state';
import { go, href } from '../router';
import { Button, Confirm, Dialog, Empty, Field, PageHeader, Section } from '../components/basics';
import { Translit } from '../components/ancient';
import { Grounds } from '../components/research';
import { OraecImport } from '../components/OraecImport';

export const oraecUrl = (n: string): string => `https://github.com/oraec/corpus_raw_data/blob/main/oraec${encodeURIComponent(n)}.json`;

/** Words chosen for a search survive a visit to another page. */
let remembered: string[][] = [];

export function Corpus({ id }: { id?: string }) {
  const data = useData();
  const [corpus, setCorpus] = useState<Index | null>(null);
  const [error, setError] = useState('');
  useEffect(() => { let live = true; loadCorpus().then((c) => { if (live) setCorpus(c); }, (e: unknown) => { if (live) setError(e instanceof Error ? e.message : String(e)); }); return () => { live = false; }; }, []);
  if (error) return <div className="view"><Empty title="The word index could not be loaded">{error}</Empty></div>;
  if (!corpus) return <div className="view"><p className="loading" role="status">Loading the word index…</p></div>;
  const finding = data.findings.find((f) => f.id === id);
  if (id && id !== 'search') return finding ? <FindingView key={finding.id} f={finding} c={corpus} /> : <div className="view"><Empty title="This finding no longer exists" actions={<a className="btn" href={href('corpus')}>The corpus</a>} /></div>;
  return (
    <div className="view view-wide">
      <PageHeader title="Egyptian corpus" lead={`Which words stand in which of ${corpus.texts.length.toLocaleString('en')} Egyptian texts, and in what period.`} actions={id ? <a className="btn" href={href('corpus')}>Findings of this project</a> : <a className="btn btn-primary" href={href('corpus', 'search')}>Search the corpus</a>} />
      {id === 'search' ? <Explorer c={corpus} /> : <Findings c={corpus} />}
    </div>
  );
}

function Findings({ c }: { c: Index }) {
  const { findings } = useData();
  return <>
    <p className="prose-line">Three texts in four come from the Old Kingdom, most of them short tomb inscriptions from the cemeteries of Memphis. Counts are therefore given beside the number of texts of each period. The absence of a word shows only that it is not in these texts.</p>
    {findings.length ? <ul className="index">{findings.map((f) => <li key={f.id}><a href={href('corpus', f.id)}><span className="index-title">{f.title}</span><span className="index-text">{f.question}</span><span className="meta">{f.queries.map((q) => <span key={q.id}>{q.label}: {plural(q.counts.reduce((a, b) => a + b, 0), 'text')}</span>)}</span></a></li>)}</ul>
      : <Empty title="No findings yet" actions={<a className="btn" href={href('corpus', 'search')}>Search the corpus</a>}>Search for one word or for several that must occur together. A result can be kept here with your reading of it.</Empty>}
    <p className="hint">{c.source}. Only the word index is stored here. The texts themselves open at the source.</p>
  </>;
}

/** One thin bar per period, always beside the figures it stands for. */
function Distribution({ c, rows, onPick, picked }: { c: Index; rows: { label: string; counts: number[] }[]; onPick?: (p: number) => void; picked?: number }) {
  const share = (n: number, i: number) => (c.totals[i] ? (100 * n) / c.totals[i]! : 0);
  const shown = c.periods.map((p, i) => ({ p, i })).filter(({ i }) => c.totals[i]! > 0);
  const max = Math.max(0.0001, ...rows.flatMap((r) => shown.map(({ i }) => share(r.counts[i] ?? 0, i))));
  return <div className="matrix-wrap" tabIndex={0} role="region" aria-label="Texts by period">
    <table className="matrix distribution"><thead><tr><th scope="col">Period</th><th scope="col">Texts in the corpus</th>{rows.map((r) => <th key={r.label} scope="col">{r.label}</th>)}</tr></thead>
      <tbody>{shown.map(({ p, i }) => <tr key={p} aria-current={picked === i ? 'true' : undefined}><th scope="row">{onPick ? <Button kind="quiet" aria-pressed={picked === i} onClick={() => onPick(i)}>{p}</Button> : p}</th><td>{c.totals[i]!.toLocaleString('en')}</td>
        {rows.map((r) => { const n = r.counts[i] ?? 0, s = share(n, i); return <td key={r.label}><span className="dist-n">{n}</span> <span className="dim">{n ? `${s < 0.1 ? 'under 0.1' : s.toFixed(1)}%` : ''}</span><span className="dist-bar" aria-hidden="true"><i style={{ width: `${(100 * s) / max}%` }} /></span></td>; })}</tr>)}</tbody>
      <tfoot><tr><th scope="row">All</th><td>{c.texts.length.toLocaleString('en')}</td>{rows.map((r) => <td key={r.label}>{r.counts.reduce((a, b) => a + b, 0)}</td>)}</tr></tfoot></table></div>;
}

const wordLabel = (l?: CorpusLemma) => (l ? <><Translit>{l.form}</Translit> <span className="dim">{l.gloss}</span></> : <span className="dim">Unknown word</span>);
const describe = (c: Index, all: string[][]) => all.map((g) => g.map((id) => c.byLemma.get(id)?.form ?? id).join(' or ')).join(' with ');

function Explorer({ c }: { c: Index }) {
  const data = useData();
  const [query, setQuery] = useState('');
  const [all, setAll] = useState<string[][]>(remembered);
  const [either, setEither] = useState(false);
  const [period, setPeriod] = useState<number | undefined>();
  const [words, setWords] = useState('');
  const [limit, setLimit] = useState(40);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState<string | null>(null);
  const late = useDeferredValue(query);
  const hits = useMemo(() => searchLemmas(c, late), [c, late]);
  const found = useMemo(() => textsWith(c, all), [c, all]);
  const near = useMemo(() => (found.length >= 5 ? companions(c, found, new Set(all.flat())) : []), [c, found, all]);
  const change = (next: string[][]) => { remembered = next.filter((g) => g.length); setAll(remembered); setPeriod(undefined); setLimit(40); };
  const add = (id: string) => { if (all.flat().includes(id)) return; change(either && all.length ? [...all.slice(0, -1), [...all.at(-1)!, id]] : [...all, [id]]); setQuery(''); };
  const counts = countByPeriod(c, found);
  const list = found.filter((t) => (period === undefined || c.texts[t]!.period === period) && matchesQuery(words, c.texts[t]!.title, c.texts[t]!.date, c.texts[t]!.place, c.texts[t]!.type));
  return <>
    <Section title="Words">
      {all.length > 0 && <ul className="query" aria-label="Words searched for">{all.map((g, i) => <li key={i}>{i > 0 && <span className="dim">and </span>}{g.map((id, j) => <span key={id}>{j > 0 && <span className="dim"> or </span>}<span className="tag">{wordLabel(c.byLemma.get(id))}<button type="button" aria-label={`Remove ${c.byLemma.get(id)?.form ?? id}`} onClick={() => change(all.map((x) => x.filter((y) => y !== id)))}>×</button></span></span>)}</li>)}</ul>}
      <Field label={all.length ? 'Another word' : 'Word'} hint="Transliteration, German meaning as in the corpus, or lemma number. Such as “mꜣꜥ.t”, “maat” or “Gerechtigkeit”.">{(p) => <input {...p} type="search" value={query} onChange={(e) => setQuery(e.target.value)} />}</Field>
      {all.length > 0 && <label className="check"><input type="checkbox" checked={either} onChange={(e) => setEither(e.target.checked)} /> Add it as an alternative to the last word, not as a further condition</label>}
      {query.trim() && <div className="picker"><ul>{hits.map((l) => <li key={l.id}><button type="button" onClick={() => add(l.id)}><span>{wordLabel(l)}</span><span className="meta">{plural(l.texts.length, 'text')}, {plural(l.n, 'occurrence')}, lemma {l.id}</span></button></li>)}{!hits.length && <li className="none">No word matches.</li>}</ul></div>}
    </Section>
    {all.length > 0 && <>
      <Section title="By period" aside={<Button small onClick={() => setSaving(true)}>Keep as a finding</Button>}>
        <p role="status">{plural(found.length, 'text')} with {describe(c, all)}.</p>
        <Distribution c={c} rows={[{ label: 'Texts found', counts }]} picked={period} onPick={(p) => { setPeriod(period === p ? undefined : p); setLimit(40); }} />
        <p className="hint">The bars show the share of all texts of the period. Choose a period to list its texts.</p>
      </Section>
      <Section title="Companions">
        {near.length ? <>
          <p className="hint">Words that stand in these texts more often than their frequency in each period leads one to expect. Copies of one work, such as the Book of the Dead, count once for each copy and can dominate the list.</p>
          <div className="matrix-wrap" tabIndex={0} role="region" aria-label="Companion words"><table className="matrix companions"><thead><tr><th scope="col">Word</th><th scope="col">Texts found</th><th scope="col">Expected</th></tr></thead><tbody>{near.map((n) => <tr key={n.lemma.id}><th scope="row"><Button kind="quiet" onClick={() => change([...all, [n.lemma.id]])} aria-label={`Add ${n.lemma.form} as a condition`}>{wordLabel(n.lemma)}</Button></th><td>{n.found}</td><td>{n.expected < 10 ? n.expected.toFixed(1) : Math.round(n.expected)}</td></tr>)}</tbody></table></div>
        </> : <p className="dim">{found.length < 5 ? 'Fewer than five texts: too few for a comparison.' : 'No word stands out.'}</p>}
      </Section>
      <Section title="Texts">
        <div className="filters filters-row"><input type="search" aria-label="Filter texts" placeholder="Filter by title, date or place" value={words} onChange={(e) => { setWords(e.target.value); setLimit(40); }} />{period !== undefined && <Button kind="quiet" onClick={() => setPeriod(undefined)}>{c.periods[period]} only: show all</Button>}<span className="count" role="status">{plural(list.length, 'text')}</span></div>
        <ul className="texts">{list.slice(0, limit).map((t) => { const x = c.texts[t]!, here = data.ancientSources.find((s) => s.ids.oraec === `oraec${x.oraec}`); return <li key={t}><span><a href={oraecUrl(x.oraec)} target="_blank" rel="noreferrer">{x.title || `Text ${x.oraec}`}</a></span><span className="meta"><span>ORAEC {x.oraec}</span>{x.date && <span>{x.date}</span>}{x.place && <span>{x.place}</span>}{here ? <a href={href('sources', here.id)}>In this project</a> : <Button kind="quiet" aria-label={`Import ORAEC ${x.oraec}`} onClick={() => setImporting(x.oraec)}>Import</Button>}</span></li>; })}</ul>
        {list.length > limit && <p><Button onClick={() => setLimit(limit + 100)}>Show more</Button></p>}
      </Section>
    </>}
    <p className="hint">{c.source}. Titles, dates and meanings are in German, as there. A text is counted once however often it uses the word. Dates that span two periods are counted as not dated to one period.</p>
    {saving && <FindingEditor queries={[{ id: newId('q'), label: describe(c, all), all, counts }]} onClose={() => setSaving(false)} onSaved={(f) => go('corpus', f.id)} />}
    {importing && <OraecImport initial={importing} onClose={() => setImporting(null)} />}
  </>;
}

function FindingView({ f, c }: { f: CorpusFinding; c: Index }) {
  const store = useStore();
  const act = useAct();
  const { cases } = useData();
  const [dialog, setDialog] = useState<'edit' | 'delete' | null>(null);
  const now_ = f.queries.map((q) => countByPeriod(c, textsWith(c, q.all)));
  const same = f.queries.every((q, i) => q.counts.join() === now_[i]!.join());
  const used = cases.filter((k) => k.evidence.some((e) => e.findingIds.includes(f.id)));
  const open = (q: CorpusQuery) => { remembered = q.all; go('corpus', 'search'); };
  return (
    <div className="view view-wide">
      <PageHeader back={{ href: href('corpus'), label: 'Egyptian corpus' }} title={f.title} lead={f.question} actions={<Button onClick={() => setDialog('edit')}>Edit</Button>} />
      {f.queries.length > 0 && <>
        <Distribution c={c} rows={f.queries.map((q) => ({ label: q.label, counts: q.counts }))} />
        <ul className="searches">{f.queries.map((q) => <li key={q.id}><Button kind="quiet" onClick={() => open(q)} aria-label={`Open the search ${q.label}`}>{q.label}</Button>: {q.all.map((g) => g.map((id) => { const l = c.byLemma.get(id); return l ? `${l.form} (${id})` : id; }).join(' or ')).join('; together with ')}.{q.note && ` ${q.note}`}</li>)}</ul>
        <p className="hint">{same ? 'These counts were compared with the word index just now and agree.' : 'These counts no longer agree with the word index. Open the search to see the present figures.'} Bars show the share of all texts of the period.</p>
      </>}
      {f.table && <><div className="matrix-wrap" tabIndex={0} role="region" aria-label="Counts"><table className="matrix counts"><thead><tr><td />{f.table.columns.map((x) => <th key={x} scope="col">{x}</th>)}</tr></thead><tbody>{f.table.rows.map((r) => <tr key={r.label}><th scope="row">{r.label}</th>{r.cells.map((x, i) => <td key={i}>{x}</td>)}</tr>)}</tbody></table></div><p className="hint">{f.table.method}</p></>}
      <section className="block"><h2>What it shows</h2>{f.reading.split('\n\n').map((p, i) => <p key={i}>{p}</p>)}<Grounds refs={f.refs} sourceRefs={f.sourceRefs} claimIds={f.claimIds} /></section>
      <section className="block"><h2>How far it carries</h2><p>{f.limits}</p>{f.known && <><h3>Known before</h3><p>{f.known}</p></>}</section>
      {f.examples.length > 0 && <section className="block"><h2>Texts to open first</h2><ul className="texts">{f.examples.map((x) => { const t = c.texts.find((y) => y.oraec === x.oraec); return <li key={x.oraec}><span><a href={oraecUrl(x.oraec)} target="_blank" rel="noreferrer">{t?.title ?? `ORAEC ${x.oraec}`}</a></span><span>{x.note}</span><span className="meta"><span>ORAEC {x.oraec}</span><span>{t?.date}</span></span></li>; })}</ul></section>}
      {used.length > 0 && <section className="block"><h2>Used in</h2><ul>{used.map((k) => <li key={k.id}><a href={href('cases', k.id)}>{k.title}</a></li>)}</ul></section>}
      <p className="hint">{c.source}.</p>
      <p><Button kind="danger" onClick={() => setDialog('delete')}>Delete finding</Button></p>
      {dialog === 'edit' && <FindingEditor f={f} queries={f.queries} onClose={() => setDialog(null)} />}
      {dialog === 'delete' && <Confirm title={`Delete “${f.title}”?`} action="Delete finding" onClose={() => setDialog(null)} onConfirm={() => { void act(() => store.removeResearch('findings', f.id), 'Finding deleted.'); go('corpus'); }}><p>The search can be made again at any time. Your reading of it is deleted.</p></Confirm>}
    </div>
  );
}

function FindingEditor({ f, queries, onClose, onSaved }: { f?: CorpusFinding; queries: CorpusQuery[]; onClose: () => void; onSaved?: (f: CorpusFinding) => void }) {
  const data = useData();
  const store = useStore();
  const act = useAct();
  const [v, setV] = useState({ title: f?.title ?? '', question: f?.question ?? '', reading: f?.reading ?? '', limits: f?.limits ?? '' });
  const [error, setError] = useState('');
  const save = async () => {
    if (!v.title.trim() || !v.reading.trim() || !v.limits.trim()) { setError('A finding needs a title, a reading, and its limits.'); return; }
    const t = now();
    const value: CorpusFinding = { ...(f ?? { id: newId('f'), projectId: data.project.id, queries, examples: [], sourceRefs: [], claimIds: [], refs: [], origin: 'researcher', createdAt: t }), ...v, updatedAt: t };
    if (await act(() => store.put('findings', value), 'Finding saved.')) { onSaved?.(value); onClose(); }
  };
  const area = (k: keyof typeof v, label: string, hint?: string) => <Field label={label} hint={hint}>{(p) => <textarea {...p} rows={k === 'title' ? 1 : 3} value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />}</Field>;
  return <Dialog title={f ? 'Edit finding' : 'Keep as a finding'} onClose={onClose} onSubmit={() => void save()} footer={<><Button onClick={onClose}>Cancel</Button><Button type="submit" kind="primary">Save</Button></>}>
    {area('title', 'Finding')}{area('question', 'Question it answers')}{area('reading', 'What it shows')}{area('limits', 'How far it carries', 'For example, how many texts of the period survive, and of what kind.')}
    {error && <p className="notice notice-error" role="alert">{error}</p>}
  </Dialog>;
}
