import { useEffect, useState } from 'react';
import type { ChronologyScheme } from '../../domain/types';
import { formatPeriod } from '../../domain/dates';
import { newId, plural } from '../../domain/util';
import { BREASTED_1905, compareSchemes, entryLabel, findRuler, inPeriod, loadReference, parseChronology, PETRIE_1906, writeChronology } from '../../egyptology/chronology';
import { useAct, useData, useIndex, useStore } from '../state';
import { go, href } from '../router';
import { Button, ClaimLine, Dialog, Field, PageHeader } from '../components/basics';
import { dateOf } from '../components/ancient';

const bce = (y: number): string => (y < 0 ? String(-y) : `${y} CE`);
const span = (d?: { start: number; end: number }) => (d ? `${bce(d.start)}–${bce(d.end)}` : '');

export function Reigns({ id }: { id?: string }) {
  const data = useData();
  const [ref, setRef] = useState<ChronologyScheme | null>(null);
  const [edit, setEdit] = useState<ChronologyScheme | 'new' | null>(null);
  useEffect(() => { let live = true; void loadReference().then((r) => { if (live) setRef(r); }); return () => { live = false; }; }, []);
  if (!ref) return <div className="view"><p className="loading" role="status">Loading the reign list…</p></div>;
  const own = data.project.chronologies ?? [];
  const schemes = [ref, BREASTED_1905, PETRIE_1906, ...own];
  const rows = compareSchemes(schemes);
  const current = id && rows.some((r) => r.dynasty === id) ? id : undefined;
  return (
    <div className="view view-wide">
      <PageHeader title="Egyptian chronology" lead="Dynasties and reigns under competing reconstructions. All dates are BCE unless marked." actions={<Button onClick={() => setEdit('new')}>Add a chronology</Button>} />
      <p className="prose-line">Early dates differ because scholars weigh reign lengths, king lists, astronomical records and radiocarbon differently. The application does not choose between them.</p>
      <div className="matrix-wrap" tabIndex={0} role="region" aria-label="Chronologies compared">
        <table className="matrix chronologies"><thead><tr><th scope="col">Dynasty</th>{schemes.map((s) => <th key={s.id} scope="col">{s.label}</th>)}<th scope="col">Widest gap between starting dates</th></tr></thead>
          <tbody>{rows.map((r) => { const starts = [...r.dates.values()].map((d) => d.start); const spread = starts.length > 1 ? Math.max(...starts) - Math.min(...starts) : null;
            return <tr key={r.dynasty} aria-current={current === r.dynasty ? 'true' : undefined}><th scope="row"><a href={href('reigns', r.dynasty)}>{r.dynasty}</a></th>{schemes.map((s) => { const d = r.dates.get(s.id); return <td key={s.id} data-label={s.label}>{d ? <>{span(d)}{!/^(Dynasty \d+|\d+\w\w Dynasty|Dynasty 0)$/.test(d.label) && d.label && <span className="hint-line">{d.label}</span>}</> : <span className="dim">—</span>}</td>; })}<td data-label="Widest difference">{spread !== null ? plural(spread, 'year') : <span className="dim">—</span>}</td></tr>; })}</tbody></table>
      </div>
      {current && <Dynasty key={current} n={current} schemes={schemes} />}
      <section className="block"><h2>Sources of these dates</h2><dl className="defs">{schemes.map((s) => <div key={s.id}><dt>{s.label} {own.some((o) => o.id === s.id) && <Button kind="quiet" onClick={() => setEdit(s)} aria-label={`Edit ${s.label}`}>Edit</Button>}</dt><dd>{s.source}{s.licence && `. ${s.licence}`}.{s.note && ` ${s.note}`}</dd></div>)}</dl></section>
      {edit && <SchemeEditor scheme={edit === 'new' ? undefined : edit} onClose={() => setEdit(null)} />}
    </div>
  );
}

function Dynasty({ n, schemes }: { n: string; schemes: ChronologyScheme[] }) {
  const data = useData();
  const { pubs } = useIndex();
  const ref = schemes[0]!;
  const head = ref.entries.find((e) => e.dynasty === n && !e.ruler) ?? schemes.flatMap((s) => s.entries).find((e) => e.dynasty === n && !e.ruler)!;
  const rulers = ref.entries.filter((e) => e.dynasty === n && e.ruler);
  const others = schemes.slice(1).map((s) => ({ s, of: new Map(rulers.map((r) => [r, s.entries.some((e) => e.ruler) ? findRuler(s, r.ruler!.replace(/\(.*?\)/g, '').split(' ').slice(0, 2).join(' ')) : undefined])) })).filter((x) => [...x.of.values()].some(Boolean));
  const within = (a?: number | null, b?: number | null) => a != null && b != null && a < head.end && b > head.start;
  const sources = data.ancientSources.filter((s) => (s.dynasty ? s.dynasty.split(/\D+/).includes(n) : within(s.dateNotBefore, s.dateNotAfter)));
  const names = data.names.filter((x) => x.kind === 'ruler' && within(x.start, x.end));
  // A claim about three thousand years of history is not about this dynasty.
  const claims = data.claims.filter((c) => within(c.periodStart, c.periodEnd) && c.periodEnd! - c.periodStart! < 700);
  const same = inPeriod(ref, head.start, head.end).filter((e) => !e.ruler && e.dynasty && e.dynasty !== n && e.start < head.end && e.end > head.start);
  return <section className="block" aria-label={`Dynasty ${n}`}><h2>Dynasty {n}</h2>
    {same.length > 0 && <p>Overlaps in part with {same.map((e, i) => <span key={e.dynasty}>{i > 0 && ', '}<a href={href('reigns', e.dynasty)}>{entryLabel(e)}</a></span>)}.</p>}
    {rulers.length > 0 && <div className="matrix-wrap" tabIndex={0} role="region" aria-label={`Rulers of dynasty ${n}`}><table className="matrix chronologies"><thead><tr><th scope="col">Ruler</th><th scope="col">{ref.label}</th>{others.map(({ s }) => <th key={s.id} scope="col">{s.label}</th>)}</tr></thead>
      <tbody>{rulers.map((r) => <tr key={r.ruler! + r.start}><th scope="row">{r.ruler}</th><td data-label={ref.label}>{span(r)}{r.quality && <span className="hint-line">{r.quality === 'order' ? 'Years only keep the order; the reign is not dated' : 'Estimated by the source'}</span>}</td>{others.map(({ s, of }) => <td key={s.id} data-label={s.label}>{span(of.get(r)) || <span className="dim">—</span>}</td>)}</tr>)}</tbody></table></div>}
    {(sources.length > 0 || names.length > 0) && <><h3>In this project</h3><ul className="open-list">{sources.map((s) => <li key={s.id}><a href={href('sources', s.id)}>{s.title}</a><span className="dim">{dateOf(s)}</span></li>)}{names.map((x) => <li key={x.id}><a href={href('names', x.id)}>{x.name}</a><span className="dim">{formatPeriod(x.start, x.end, x.dateLabel)}</span></li>)}</ul></>}
    {claims.length > 0 && <><h3>Claims about this time</h3><div className="claim-list">{claims.map((c) => <ClaimLine key={c.id} claim={c} pub={pubs.get(c.publicationId)} note={<span>{formatPeriod(c.periodStart, c.periodEnd, c.periodLabel)}</span>} />)}</div></>}
    {!sources.length && !names.length && !claims.length && <p className="dim">Nothing in this project is dated to this dynasty.</p>}
  </section>;
}

function SchemeEditor({ scheme, onClose }: { scheme?: ChronologyScheme; onClose: () => void }) {
  const data = useData();
  const store = useStore();
  const act = useAct();
  const [f, setF] = useState({ label: scheme?.label ?? '', source: scheme?.source ?? '', note: scheme?.note ?? '', text: scheme ? writeChronology(scheme) : '' });
  const [error, setError] = useState<string[]>([]);
  const own = data.project.chronologies ?? [];
  const save = async () => {
    const { entries, problems } = parseChronology(f.text);
    const wrong = [...(!f.label.trim() || !f.source.trim() ? ['Give the chronology a name and say where it is published.'] : []), ...(!entries.length ? ['Enter at least one line.'] : []), ...problems.map((p) => `This line could not be read: ${p}`)];
    setError(wrong);
    if (wrong.length) return;
    const value: ChronologyScheme = { id: scheme?.id ?? newId('h'), label: f.label.trim(), source: f.source.trim().replace(/\.$/, ''), note: f.note.trim() || undefined, entries };
    if (await act(() => store.updateProject({ chronologies: scheme ? own.map((s) => (s.id === scheme.id ? value : s)) : [...own, value] }), 'Chronology saved.')) onClose();
  };
  const remove = () => { void act(() => store.updateProject({ chronologies: own.filter((s) => s.id !== scheme!.id) }), 'Chronology deleted.').then((ok) => { if (ok) { onClose(); go('reigns'); } }); };
  return <Dialog wide title={scheme ? 'Edit chronology' : 'Add a chronology'} onClose={onClose} onSubmit={() => void save()} footer={<>{scheme && <Button kind="danger" onClick={remove}>Delete</Button>}<Button onClick={onClose}>Cancel</Button><Button type="submit" kind="primary">Save</Button></>}>
    <Field label="Name">{(p) => <input {...p} value={f.label} placeholder="Author and year" onChange={(e) => setF({ ...f, label: e.target.value })} />}</Field>
    <Field label="Published in">{(p) => <input {...p} value={f.source} onChange={(e) => setF({ ...f, source: e.target.value })} />}</Field>
    <Field label="Dates" hint="One line for each dynasty or ruler: “18: 1550-1292” or “18: Ahmose, 1550-1525”. Years are BCE unless you add CE.">{(p) => <textarea {...p} className="code" rows={9} value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} />}</Field>
    <Field label="What it rests on">{(p) => <textarea {...p} rows={2} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />}</Field>
    {error.length > 0 && <div className="notice notice-error" role="alert">{error.slice(0, 5).map((e) => <p key={e}>{e}</p>)}</div>}
  </Dialog>;
}
