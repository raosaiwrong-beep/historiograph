import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import type { CorpusFinding, CorpusQuery, Procedure, QueryScope } from '../../domain/types';
import { collocates, companions, countByPeriod, loadCorpus, runQuery, searchLemmas, sentenceOf, spread, textsIn, type Corpus as Index, type CorpusLemma, type Hit } from '../../egyptology/corpus';
import { scopeText } from '../../analysis/trace';
import { WEIGHTS, weightLabel } from '../../domain/vocab';
import { matchesQuery, newId, now, plural } from '../../domain/util';
import { useAct, useData, useStore } from '../state';
import { go, href } from '../router';
import { Button, Confirm, Dialog, Empty, Field, PageHeader, Section } from '../components/basics';
import { Translit } from '../components/ancient';
import { Grounds } from '../components/research';
import { OraecImport } from '../components/OraecImport';

export const oraecUrl = (n: string): string => `https://github.com/oraec/corpus_raw_data/blob/main/oraec${encodeURIComponent(n)}.json`;

/** Words chosen for a search survive a visit to another page. */
let remembered: { all: string[][]; scope: QueryScope } = { all: [], scope: { mode: 'text' } };
const PLAIN: QueryScope = { mode: 'text' };
/** A search of whole texts without limits is stored as earlier releases store it. */
const stored = (s: QueryScope): QueryScope | undefined => (s.mode === 'text' && !s.periods?.length && !s.place && !s.type && !s.once ? undefined : s);

/** The first place of every text, then every second one, so that one long text does not fill the list. */
function byTurns(hits: Hit[]): Hit[] {
  const seen = new Map<number, number>(), turn = hits.map((h) => { const n = seen.get(h.text) ?? 0; seen.set(h.text, n + 1); return n; });
  return hits.map((h, i) => ({ h, n: turn[i]! })).sort((a, b) => a.n - b.n).map((x) => x.h);
}

export function Corpus({ id }: { id?: string }) {
  const data = useData();
  const [corpus, setCorpus] = useState<Index | null>(null);
  const [error, setError] = useState('');
  useEffect(() => { let live = true; loadCorpus().then((c) => { if (live) setCorpus(c); }, (e: unknown) => { if (live) setError(e instanceof Error ? e.message : String(e)); }); return () => { live = false; }; }, []);
  if (error) return <div className="view"><Empty title="The word index could not be loaded">{error}</Empty></div>;
  if (!corpus) return <div className="view"><p className="loading" role="status">Loading the word index…</p></div>;
  const finding = data.findings.find((f) => f.id === id);
  const word = id?.startsWith('word.') ? id.slice(5) : undefined;
  if (id && id !== 'search' && !word) return finding ? <FindingView key={finding.id} f={finding} c={corpus} /> : <div className="view"><Empty title="This finding no longer exists" actions={<a className="btn" href={href('corpus')}>The corpus</a>} /></div>;
  return (
    <div className="view view-wide">
      <PageHeader title="Egyptian corpus" lead={`Words, phrases and their neighbours in ${corpus.texts.length.toLocaleString('en')} Egyptian texts, by period, place and kind of object.`} actions={id ? <a className="btn" href={href('corpus')}>Findings of this project</a> : <a className="btn btn-primary" href={href('corpus', 'search')}>Search the corpus</a>} />
      {id === 'search' || word ? <Explorer key={word} c={corpus} word={word} /> : <Findings c={corpus} />}
    </div>
  );
}

function Findings({ c }: { c: Index }) {
  const { findings } = useData();
  return <>
    <p className="prose-line">Three texts in four come from the Old Kingdom, most of them short tomb inscriptions from the cemeteries of Memphis. Counts are therefore given beside the number of texts of each period. The absence of a word shows only that it is not in these texts.</p>
    {findings.length ? <ul className="index">{findings.map((f) => <li key={f.id}><a href={href('corpus', f.id)}><span className="index-title">{f.title}</span><span className="index-text">{f.question}</span><span className="meta">{f.weight && <span><strong>{weightLabel(f.weight)}</strong></span>}{f.queries.map((q) => <span key={q.id}>{q.label}: {plural(q.counts.reduce((a, b) => a + b, 0), 'text')}</span>)}</span></a></li>)}</ul>
      : <Empty title="No findings yet" actions={<a className="btn" href={href('corpus', 'search')}>Search the corpus</a>}>Search for one word or for several that must occur together. A result can be kept here with your reading of it.</Empty>}
    <p className="hint">{c.source}. Stored here are the words of each text in their order, as dictionary forms. Spellings, endings, damage and translations open at the source.</p>
  </>;
}

/** One thin bar per period, always beside the figures it stands for. `totals` are the texts that were searched. */
function Distribution({ c, rows, onPick, picked, totals = c.totals }: { c: Index; rows: { label: string; counts: number[]; per?: number[] }[]; onPick?: (p: number) => void; picked?: number; totals?: number[] }) {
  const share = (r: (typeof rows)[number], i: number) => { const n = r.counts[i] ?? 0, of = (r.per ?? totals)[i]; return of ? ((r.per ? 10000 : 100) * n) / of : 0; };
  const shown = c.periods.map((p, i) => ({ p, i })).filter(({ i }) => totals[i]! > 0);
  const max = (r: (typeof rows)[number]) => Math.max(0.0001, ...(r.per ? [r] : rows.filter((x) => !x.per)).flatMap((x) => shown.map(({ i }) => share(x, i))));
  return <div className="matrix-wrap" tabIndex={0} role="region" aria-label="Texts by period">
    <table className="matrix distribution"><thead><tr><th scope="col">Period</th><th scope="col">{totals === c.totals ? 'Texts in the corpus' : 'Texts searched'}</th>{rows.map((r) => <th key={r.label} scope="col">{r.label}</th>)}</tr></thead>
      <tbody>{shown.map(({ p, i }) => <tr key={p} aria-current={picked === i ? 'true' : undefined}><th scope="row">{onPick ? <Button kind="quiet" aria-pressed={picked === i} onClick={() => onPick(i)}>{p}</Button> : p}</th><td>{totals[i]!.toLocaleString('en')}</td>
        {rows.map((r) => { const n = r.counts[i] ?? 0, x = share(r, i); return <td key={r.label}><span className="dist-n">{n.toLocaleString('en')}</span> <span className="dim">{n ? (r.per ? `${x < 0.1 ? 'under 0.1' : x.toFixed(1)}` : `${x < 0.1 ? 'under 0.1' : x.toFixed(1)}%`) : ''}</span><span className="dist-bar" aria-hidden="true"><i style={{ width: `${(100 * x) / max(r)}%` }} /></span></td>; })}</tr>)}</tbody>
      <tfoot><tr><th scope="row">All</th><td>{totals.reduce((a, b) => a + b, 0).toLocaleString('en')}</td>{rows.map((r) => <td key={r.label}>{r.counts.reduce((a, b) => a + b, 0).toLocaleString('en')}</td>)}</tr></tfoot></table></div>;
}

const wordLabel = (l?: CorpusLemma) => (l ? <><Translit>{l.form}</Translit> <span className="dim">{l.gloss}</span></> : <span className="dim">Unknown word</span>);
const describe = (c: Index, all: string[][], phrase = false) => all.map((g) => g.map((id) => c.byLemma.get(id)?.form ?? id).join(' or ')).join(phrase ? ' + ' : ' with ');

/** What a reader needs to repeat a search kept from the explorer. */
const procedureOf = (c: Index, all: string[][], scope: QueryScope, searched: number): Procedure => ({
  steps: ['Search the word index of the corpus for the lemma numbers given with the search.', 'Count each text once, and each place where the words stand together.'],
  parameters: [{ label: 'Words', value: describe(c, all, scope.mode === 'phrase') }, { label: 'Lemma numbers', value: all.map((g) => g.join(' or ')).join('; ') }, { label: 'Together', value: scopeText(scope) }],
  coverage: `${searched.toLocaleString('en')} of ${c.texts.length.toLocaleString('en')} texts. Words without a lemma number, and whatever the corpus does not contain, cannot be found.`,
});

function Explorer({ c, word }: { c: Index; word?: string }) {
  const data = useData();
  const [query, setQuery] = useState('');
  const [{ all, scope }, setSearch] = useState(() => (word && c.byLemma.has(word) ? (remembered = { all: [[word]], scope: PLAIN }) : remembered));
  const [either, setEither] = useState(false);
  const [period, setPeriod] = useState<number | undefined>();
  const [span, setSpan] = useState(4);
  const [words, setWords] = useState('');
  const [limit, setLimit] = useState(40);
  const [lines, setLines] = useState(12);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState<string | null>(null);
  const late = useDeferredValue(query), at = useDeferredValue(scope);
  const hitsFor = useMemo(() => searchLemmas(c, late), [c, late]);
  const searched = useMemo(() => textsIn(c, at), [c, at]);
  const { texts: found, hits, counts, hitCounts } = useMemo(() => runQuery(c, all, at), [c, all, at]);
  const near = useMemo(() => (found.length >= 5 && !stored(at) ? companions(c, found, new Set(all.flat())) : []), [c, found, all, at]);
  const beside = useMemo(() => (hits.length >= 3 ? collocates(c, hits, at, span) : []), [c, hits, at, span]);
  const limited = !!(at.periods?.length || at.place || at.type), totals = useMemo(() => (limited ? countByPeriod(c, [...searched]) : c.totals), [c, searched, limited]);
  const size = useMemo(() => { if (!limited) return c.words; const n = c.periods.map(() => 0); for (const t of searched) n[c.texts[t]!.period]! += c.start[t + 1]! - c.start[t]!; return n; }, [c, searched, limited]);
  const set = (next: typeof remembered) => { remembered = next; setSearch(next); setPeriod(undefined); setLimit(40); setLines(12); };
  const change = (next: string[][]) => set({ all: next.filter((g) => g.length), scope });
  const tune = (p: Partial<QueryScope>) => set({ all, scope: { ...scope, ...p } });
  const add = (id: string) => { if (scope.mode !== 'phrase' && all.flat().includes(id)) return; change(either && all.length ? [...all.slice(0, -1), [...all.at(-1)!, id]] : [...all, [id]]); setQuery(''); };
  const phrase = scope.mode === 'phrase', inPeriod = (t: number) => period === undefined || c.texts[t]!.period === period;
  const list = found.filter((t) => inPeriod(t) && matchesQuery(words, c.texts[t]!.title, c.texts[t]!.date, c.texts[t]!.place, c.texts[t]!.type)), shown = byTurns(hits.filter((h) => inPeriod(h.text)));
  const toggle = (i: number) => tune({ periods: scope.periods?.includes(i) ? scope.periods.filter((x) => x !== i) : [...(scope.periods ?? []), i].sort((x, y) => x - y) });
  return <>
    <Section title="Words">
      {all.length > 0 && <ul className="query" aria-label="Words searched for">{all.map((g, i) => <li key={i}>{i > 0 && <span className="dim">{phrase ? 'then ' : 'and '}</span>}{g.map((id, j) => <span key={id}>{j > 0 && <span className="dim"> or </span>}<span className="tag">{wordLabel(c.byLemma.get(id))}<button type="button" aria-label={`Remove ${c.byLemma.get(id)?.form ?? id}`} onClick={() => change(all.map((x, k) => (k === i ? x.filter((y) => y !== id) : x)))}>×</button></span></span>)}</li>)}</ul>}
      <Field label={all.length ? 'Another word' : 'Word'} hint="Transliteration, German meaning as in the corpus, or lemma number. Such as “mꜣꜥ.t”, “maat” or “Gerechtigkeit”.">{(p) => <input {...p} type="search" value={query} onChange={(e) => setQuery(e.target.value)} />}</Field>
      {all.length > 0 && <label className="check"><input type="checkbox" checked={either} onChange={(e) => setEither(e.target.checked)} /> Add it as an alternative to the last word, not as a further condition</label>}
      {query.trim() && <div className="picker"><ul>{hitsFor.map((l) => <li key={l.id}><button type="button" onClick={() => add(l.id)}><span>{wordLabel(l)}</span><span className="meta">{plural(l.texts.length, 'text')}, {plural(l.n, 'occurrence')}, lemma {l.id}</span></button></li>)}{!hitsFor.length && <li className="none">No word matches.</li>}</ul></div>}
      <details className="limits" open={!!stored(scope) || undefined}><summary>Conditions <span className="dim">{scopeText(scope)}</span></summary>
        <div className="form-grid">
          <Field label="The words stand">{(p) => <select {...p} value={scope.mode} onChange={(e) => tune({ mode: e.target.value as QueryScope['mode'] })}><option value="text">anywhere in one text</option><option value="sentence">in one sentence</option><option value="phrase">one after the other, in this order</option></select>}</Field>
          {phrase && <Field label="Distance to the next word" hint="1 means side by side.">{(p) => <input {...p} type="number" min={1} max={20} value={scope.within ?? 1} onChange={(e) => tune({ within: Math.min(20, Math.max(1, Math.round(Number(e.target.value)) || 1)) })} />}</Field>}
          <Field label="Place contains" hint="In German, such as Gisa or Saqqara.">{(p) => <input {...p} value={scope.place ?? ''} onChange={(e) => tune({ place: e.target.value || undefined })} />}</Field>
          <Field label="Object contains" hint="In German, such as Papyrus or Stele.">{(p) => <input {...p} value={scope.type ?? ''} onChange={(e) => tune({ type: e.target.value || undefined })} />}</Field>
        </div>
        <div className="checks checks-row" role="group" aria-label="Periods searched">{c.periods.map((x, i) => <label key={x} className="check"><input type="checkbox" checked={!!scope.periods?.includes(i)} onChange={() => toggle(i)} /> {x}</label>)}</div>
        <label className="check"><input type="checkbox" checked={!!scope.once} onChange={(e) => tune({ once: e.target.checked || undefined })} /> Count sentences made of exactly the same words once, so that copies and formulas do not add up</label>
        {stored(scope) && <p><Button kind="quiet" onClick={() => set({ all, scope: PLAIN })}>Remove all conditions</Button></p>}
      </details>
    </Section>
    {all.length > 0 && <>
      <Section title="By period" aside={<Button small onClick={() => setSaving(true)}>Keep as a finding</Button>}>
        <p role="status">{plural(found.length, 'text')} with {describe(c, all, phrase)}, at {plural(hits.length, 'place')}{limited && `, among ${plural(searched.size, 'text')} searched`}.</p>
        <Distribution c={c} totals={totals} rows={[{ label: 'Texts found', counts }, { label: 'Places, and for 10,000 words', counts: hitCounts, per: size }]} picked={period} onPick={(p) => { setPeriod(period === p ? undefined : p); setLimit(40); setLines(12); }} />
        <p className="hint">The bars show the share of the texts searched, and the places for every 10,000 words, which allows for texts of different length. Choose a period to see only its texts.</p>
      </Section>
      <Section title="In their sentences">
        {shown.length ? <><p className="hint">Dictionary forms in the order of the text, without endings and restorations. {phrase || scope.mode === 'sentence' ? 'One line for each place.' : 'Lines show the first word.'} Open the text to read what is written.</p>
          <ol className="concordance">{shown.slice(0, lines).map((h) => { const t = c.texts[h.text]!, all_ = sentenceOf(c, h), a = Math.max(0, h.at[0]! - h.from - 9), b = Math.min(all_.length, h.at.at(-1)! - h.from + 10); return <li key={`${h.from}.${h.at[0]}`}><p>{a > 0 && '… '}{all_.slice(a, b).map((w, i) => <span key={i}>{i > 0 && ' '}{w.hit ? <mark><Translit>{w.form}</Translit></mark> : <Translit>{w.form}</Translit>}</span>)}{b < all_.length && ' …'}</p><p className="meta"><a href={oraecUrl(t.oraec)} target="_blank" rel="noreferrer">ORAEC {t.oraec}</a><span>{t.title}</span>{t.date && <span>{t.date}</span>}{t.place && <span>{t.place}</span>}</p></li>; })}</ol>
          {shown.length > lines && <p><Button onClick={() => setLines(lines + 50)}>Show more of {shown.length.toLocaleString('en')} places</Button></p>}</> : <p className="dim">No place{period !== undefined && ' in this period'}.</p>}
      </Section>
      <Section title="Neighbours" aside={<select aria-label="Distance" value={span} onChange={(e) => setSpan(Number(e.target.value))}>{[1, 2, 4, 8].map((n) => <option key={n} value={n}>{n === 1 ? 'next word' : `up to ${n} words away`}</option>)}<option value={999}>whole sentence</option></select>}>
        {beside.length ? <>
          <p className="hint">Words in the same sentence near the ones searched for, compared with their frequency in the same periods. The last column says how many texts carry the result. With thirty words compared at once, a small excess can be chance.</p>
          <div className="matrix-wrap" tabIndex={0} role="region" aria-label="Neighbouring words"><table className="matrix companions"><thead><tr><th scope="col">Word</th><th scope="col">Found</th><th scope="col">Expected</th><th scope="col">In texts</th></tr></thead><tbody>{beside.map((n) => <tr key={n.lemma.id}><th scope="row"><Button kind="quiet" onClick={() => set({ all: [...all, [n.lemma.id]], scope: { ...scope, mode: 'sentence' } })} aria-label={`Require ${n.lemma.form} in the same sentence`}>{wordLabel(n.lemma)}</Button></th><td>{n.found}</td><td>{n.expected < 10 ? n.expected.toFixed(1) : Math.round(n.expected)}</td><td>{n.texts}</td></tr>)}</tbody></table></div>
        </> : <p className="dim">{hits.length < 3 ? 'Fewer than three places: too few for a comparison.' : 'No word stands out.'}</p>}
      </Section>
      {near.length > 0 && <Section title="Companions">
          <p className="hint">Words that stand anywhere in these texts more often than their frequency in each period leads one to expect. Copies of one work, such as the Book of the Dead, count once for each copy and can dominate the list.</p>
          <div className="matrix-wrap" tabIndex={0} role="region" aria-label="Companion words"><table className="matrix companions"><thead><tr><th scope="col">Word</th><th scope="col">Texts found</th><th scope="col">Expected</th></tr></thead><tbody>{near.map((n) => <tr key={n.lemma.id}><th scope="row"><Button kind="quiet" onClick={() => change([...all, [n.lemma.id]])} aria-label={`Add ${n.lemma.form} as a condition`}>{wordLabel(n.lemma)}</Button></th><td>{n.found}</td><td>{n.expected < 10 ? n.expected.toFixed(1) : Math.round(n.expected)}</td></tr>)}</tbody></table></div>
      </Section>}
      {found.length > 0 && <Section title="Places and objects"><div className="parallel parallel-2">{(['place', 'type'] as const).map((by) => <div key={by} className="matrix-wrap" tabIndex={0} role="region" aria-label={by === 'place' ? 'Texts by place' : 'Texts by kind of object'}><table className="matrix spread"><thead><tr><th scope="col">{by === 'place' ? 'Place' : 'Object'}</th><th scope="col">Texts found</th><th scope="col">Of all searched there</th></tr></thead><tbody>{spread(c, found, by, at).map((r) => <tr key={r.label}><th scope="row">{r.label}</th><td>{r.found}</td><td>{r.all.toLocaleString('en')} <span className="dim">{((100 * r.found) / r.all).toFixed(1)}%</span></td></tr>)}</tbody></table></div>)}</div><p className="hint">The twelve most frequent. A place with few texts can show a high share by accident.</p></Section>}
      <Section title="Texts">
        <div className="filters filters-row"><input type="search" aria-label="Filter texts" placeholder="Filter by title, date or place" value={words} onChange={(e) => { setWords(e.target.value); setLimit(40); }} />{period !== undefined && <Button kind="quiet" onClick={() => setPeriod(undefined)}>{c.periods[period]} only: show all</Button>}<span className="count" role="status">{plural(list.length, 'text')}</span></div>
        <ul className="texts">{list.slice(0, limit).map((t) => { const x = c.texts[t]!, here = data.ancientSources.find((s) => s.ids.oraec === `oraec${x.oraec}`); return <li key={t}><span><a href={oraecUrl(x.oraec)} target="_blank" rel="noreferrer">{x.title || `Text ${x.oraec}`}</a></span><span className="meta"><span>ORAEC {x.oraec}</span>{x.date && <span>{x.date}</span>}{x.place && <span>{x.place}</span>}{here ? <a href={href('sources', here.id)}>In this project</a> : <Button kind="quiet" aria-label={`Import ORAEC ${x.oraec}`} onClick={() => setImporting(x.oraec)}>Import</Button>}</span></li>; })}</ul>
        {list.length > limit && <p><Button onClick={() => setLimit(limit + 100)}>Show more</Button></p>}
      </Section>
    </>}
    <p className="hint">{c.source}. Titles, dates and meanings are in German, as there. A text is counted once however often it uses the word. Dates that span two periods are counted as not dated to one period.</p>
    {saving && <FindingEditor queries={[{ id: newId('q'), label: describe(c, all, phrase), all, counts, ...(stored(scope) && { scope, hits: hitCounts }) }]} procedure={procedureOf(c, all, scope, searched.size)} onClose={() => setSaving(false)} onSaved={(f) => go('corpus', f.id)} />}
    {importing && <OraecImport initial={importing} onClose={() => setImporting(null)} />}
  </>;
}

function FindingView({ f, c }: { f: CorpusFinding; c: Index }) {
  const store = useStore();
  const act = useAct();
  const { cases } = useData();
  const [dialog, setDialog] = useState<'edit' | 'delete' | null>(null);
  const again = useMemo(() => f.queries.map((q) => runQuery(c, q.all, q.scope)), [c, f.queries]);
  const same = f.queries.every((q, i) => q.counts.join() === again[i]!.counts.join() && (!q.hits || q.hits.join() === again[i]!.hitCounts.join()));
  const used = cases.filter((k) => k.evidence.some((e) => e.findingIds.includes(f.id)));
  const open = (q: CorpusQuery) => { remembered = { all: q.all, scope: q.scope ?? PLAIN }; go('corpus', 'search'); };
  return (
    <div className="view view-wide">
      <PageHeader back={{ href: href('corpus'), label: 'Egyptian corpus' }} title={f.title} lead={f.question} actions={<Button onClick={() => setDialog('edit')}>Edit</Button>} />
      {f.weight && <p className="weight"><strong>{weightLabel(f.weight)}</strong> <span className="dim">{WEIGHTS.find((w) => w.value === f.weight)?.description}</span></p>}
      {f.queries.length > 0 && <>
        <Distribution c={c} rows={f.queries.map((q) => ({ label: q.label, counts: q.counts }))} />
        <ul className="searches">{f.queries.map((q) => <li key={q.id}><Button kind="quiet" onClick={() => open(q)} aria-label={`Open the search ${q.label}`}>{q.label}</Button>: {q.all.map((g) => g.map((id) => { const l = c.byLemma.get(id); return l ? `${l.form} (${id})` : id; }).join(' or ')).join(q.scope?.mode === 'phrase' ? '; then ' : '; together with ')}{q.scope && `; ${scopeText(q.scope)}`}.{q.hits && ` ${plural(q.hits.reduce((a, b) => a + b, 0), 'place')}.`}{q.note && ` ${q.note}`}</li>)}</ul>
        <p className="hint">{same ? 'These counts were compared with the word index just now and agree.' : 'These counts no longer agree with the word index. Open the search to see the present figures.'} Bars show the share of all texts of the period.</p>
      </>}
      {f.table && <><div className="matrix-wrap" tabIndex={0} role="region" aria-label="Counts"><table className="matrix counts"><thead><tr><td />{f.table.columns.map((x) => <th key={x} scope="col">{x}</th>)}</tr></thead><tbody>{f.table.rows.map((r) => <tr key={r.label}><th scope="row">{r.label}</th>{r.cells.map((x, i) => <td key={i}>{x}</td>)}</tr>)}</tbody></table></div><p className="hint">{f.table.method}</p></>}
      <section className="block"><h2>What it shows</h2>{f.reading.split('\n\n').map((p, i) => <p key={i}>{p}</p>)}<Grounds refs={f.refs} sourceRefs={f.sourceRefs} claimIds={f.claimIds} /></section>
      <section className="block"><h2>How far it carries</h2><p>{f.limits}</p>{f.known && <><h3>Known before</h3><p>{f.known}</p></>}</section>
      {f.procedure && <section className="block"><h2>How it was done</h2>
        <ol className="bullets">{f.procedure.steps.map((x) => <li key={x}>{x}</li>)}</ol>
        <dl className="facts">{f.procedure.parameters.map((x) => <div key={x.label}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}<div><dt>Covers</dt><dd>{f.procedure.coverage}</dd></div>{f.procedure.sensitivity && <div><dt>With other values</dt><dd>{f.procedure.sensitivity}</dd></div>}{f.procedure.script && <div><dt>Repeat with</dt><dd className="code">{f.procedure.script}</dd></div>}</dl></section>}
      {f.examples.length > 0 && <section className="block"><h2>Texts to open first</h2><ul className="texts">{f.examples.map((x) => { const t = c.texts.find((y) => y.oraec === x.oraec); return <li key={x.oraec}><span><a href={oraecUrl(x.oraec)} target="_blank" rel="noreferrer">{t?.title ?? `ORAEC ${x.oraec}`}</a></span><span>{x.note}</span><span className="meta"><span>ORAEC {x.oraec}</span><span>{t?.date}</span></span></li>; })}</ul></section>}
      {used.length > 0 && <section className="block"><h2>Used in</h2><ul>{used.map((k) => <li key={k.id}><a href={href('cases', k.id)}>{k.title}</a></li>)}</ul></section>}
      <p className="hint">{c.source}.</p>
      <p><Button kind="danger" onClick={() => setDialog('delete')}>Delete finding</Button></p>
      {dialog === 'edit' && <FindingEditor f={f} queries={f.queries} onClose={() => setDialog(null)} />}
      {dialog === 'delete' && <Confirm title={`Delete “${f.title}”?`} action="Delete finding" onClose={() => setDialog(null)} onConfirm={() => { void act(() => store.removeResearch('findings', f.id), 'Finding deleted.'); go('corpus'); }}><p>The search can be made again at any time. Your reading of it is deleted.</p></Confirm>}
    </div>
  );
}

function FindingEditor({ f, queries, procedure, onClose, onSaved }: { f?: CorpusFinding; queries: CorpusQuery[]; procedure?: Procedure; onClose: () => void; onSaved?: (f: CorpusFinding) => void }) {
  const data = useData();
  const store = useStore();
  const act = useAct();
  const [v, setV] = useState({ title: f?.title ?? '', question: f?.question ?? '', reading: f?.reading ?? '', limits: f?.limits ?? '' });
  const [weight, setWeight] = useState(f ? f.weight ?? '' : 'exploratory');
  const [error, setError] = useState('');
  const save = async () => {
    if (!v.title.trim() || !v.reading.trim() || !v.limits.trim()) { setError('A finding needs a title, a reading, and its limits.'); return; }
    const t = now();
    const value: CorpusFinding = { ...(f ?? { id: newId('f'), projectId: data.project.id, queries, procedure, examples: [], sourceRefs: [], claimIds: [], refs: [], origin: 'researcher', createdAt: t }), ...v, weight: (weight || undefined) as CorpusFinding['weight'], updatedAt: t };
    if (await act(() => store.put('findings', value), 'Finding saved.')) { onSaved?.(value); onClose(); }
  };
  const area = (k: keyof typeof v, label: string, hint?: string) => <Field label={label} hint={hint}>{(p) => <textarea {...p} rows={k === 'title' ? 1 : 3} value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />}</Field>;
  return <Dialog title={f ? 'Edit finding' : 'Keep as a finding'} onClose={onClose} onSubmit={() => void save()} footer={<><Button onClick={onClose}>Cancel</Button><Button type="submit" kind="primary">Save</Button></>}>
    {area('title', 'Finding')}{area('question', 'Question it answers')}{area('reading', 'What it shows')}{area('limits', 'How far it carries', 'For example, how many texts of the period survive, and of what kind.')}
    <Field label="Weight" hint={WEIGHTS.find((w) => w.value === weight)?.description}>{(p) => <select {...p} value={weight} onChange={(e) => setWeight(e.target.value)}><option value="">Not stated</option>{WEIGHTS.map((w) => <option key={w.value} value={w.value}>{w.label}</option>)}</select>}</Field>
    {error && <p className="notice notice-error" role="alert">{error}</p>}
  </Dialog>;
}
