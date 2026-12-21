import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ProjectData } from '../../domain/types';
import { FAMILY_LABEL, relationTerm, type RelationFamily } from '../../domain/vocab';
import { claimCitation } from '../../domain/citation';
import { plural, truncate } from '../../domain/util';
import { layoutGenealogy, neighbourhood, type Orientation } from '../../analysis/genealogy';
import { similarPairs, type SimilarPair } from '../../analysis/similarity';
import { suggestRelations, type ProposedRelation } from '../../ai/tasks';
import { useData, useIndex, useMessages, useNarrow, usePreferences } from '../state';
import { go, href } from '../router';
import { Button, CiteLink, Dialog, Empty, OriginTag, PageHeader, Quote, StatusTag, Switch } from '../components/basics';
import { GraphContent, type Selection } from '../components/GraphSvg';
import { RelationEditor, type RelationSeed } from '../components/RelationEditor';
import { RelationRow } from '../components/RelationRow';

const FAMILIES: RelationFamily[] = ['support', 'opposition', 'revision', 'influence', 'similarity'];
interface View { k: number; x: number; y: number }

export function Genealogy({ id }: { id?: string }) {
  const data = useData();
  const { claims, pubs } = useIndex();
  const narrow = useNarrow();
  const [mode, setMode] = useState<'graph' | 'list'>('graph');
  const [hidden, setHidden] = useState<Set<RelationFamily>>(new Set());
  const [basis, setBasis] = useState<'' | 'documented' | 'inferred'>('');
  const [concept, setConcept] = useState('');
  const [depth, setDepth] = useState(1);
  const [loose, setLoose] = useState(false);
  const [turned, setTurned] = useState<Orientation | null>(null);
  const orientation = turned ?? (narrow ? 'down' : 'across');
  const [selection, setSelection] = useState<Selection | null>(id ? { kind: 'claim', id } : null);
  const [dialog, setDialog] = useState<RelationSeed | 'suggest' | null>(null);
  useEffect(() => { if (id) setSelection({ kind: 'claim', id }); }, [id]);
  const focus = id ? claims.get(id) : undefined;

  const { shown, relations } = useMemo(() => {
    let rs = data.relations.filter((r) => claims.has(r.from) && claims.has(r.to) && !hidden.has(relationTerm(r.type).family) && (!basis || r.basis === basis));
    if (concept) rs = rs.filter((r) => claims.get(r.from)!.conceptIds.includes(concept) && claims.get(r.to)!.conceptIds.includes(concept));
    let ids: Set<string>;
    if (focus) ids = neighbourhood(focus.id, rs, depth);
    else {
      ids = new Set(rs.flatMap((r) => [r.from, r.to]));
      if (loose) for (const c of data.claims) if (!concept || c.conceptIds.includes(concept)) ids.add(c.id);
    }
    return { shown: ids, relations: rs.filter((r) => ids.has(r.from) && ids.has(r.to)) };
  }, [data.relations, data.claims, claims, hidden, basis, concept, focus, depth, loose]);

  const count = (f: RelationFamily) => data.relations.filter((r) => relationTerm(r.type).family === f).length;
  const toggle = (f: RelationFamily) => setHidden((h) => { const n = new Set(h); if (n.has(f)) n.delete(f); else n.add(f); return n; });
  const unrelated = data.claims.length - new Set(data.relations.flatMap((r) => [r.from, r.to])).size;

  return (
    <div className="view view-graph">
      <PageHeader title="Genealogy" lead={focus ? <>Around: {truncate(focus.normalized, 100)} <a href={href('genealogy')}>Show everything</a></> : 'How claims answer, support and revise one another, in order of date.'}
        actions={<><Button onClick={() => setDialog('suggest')} disabled={data.claims.length < 2}>Suggest links</Button><Button kind="primary" onClick={() => setDialog({})} disabled={data.claims.length < 2}>Add relation</Button></>} />
      {!data.relations.length ? <Empty title="No relations recorded" actions={data.claims.length >= 2 && <Button kind="primary" onClick={() => setDialog({})}>Relate two claims</Button>}>{data.claims.length < 2 ? 'Record at least two claims first. ' : ''}A genealogy grows from relations between claims: who supports, criticizes or revises whom, and on what evidence.</Empty> : <>
        <div className="graph-tools">
          <div className="legend" role="group" aria-label="Kinds of relation">
            {FAMILIES.filter((f) => count(f)).map((f) => <button key={f} type="button" aria-pressed={!hidden.has(f)} onClick={() => toggle(f)}><svg className={`rel rel-${f} rel-documented`} viewBox="0 0 28 8" width="28" height="8" aria-hidden="true"><path d="M1 4h26" /></svg>{FAMILY_LABEL[f]} <span className="dim">{count(f)}</span></button>)}
          </div>
          <div className="filters filters-row">
            <select aria-label="Basis" value={basis} onChange={(e) => setBasis(e.target.value as typeof basis)}><option value="">Documented and inferred</option><option value="documented">Documented only (solid)</option><option value="inferred">Inferred only (broken)</option></select>
            <select aria-label="Concept" value={concept} onChange={(e) => setConcept(e.target.value)}><option value="">Any concept</option>{data.concepts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            {focus && <select aria-label="Distance from the chosen claim" value={depth} onChange={(e) => setDepth(Number(e.target.value))}><option value={1}>One step away</option><option value={2}>Two steps away</option><option value={3}>Three steps away</option></select>}
            <Switch label="Display" value={mode} onChange={setMode} options={[{ value: 'graph', label: 'Graph' }, { value: 'list', label: 'List' }]} />
            {mode === 'graph' && <Switch label="Direction of time" value={orientation} onChange={setTurned} options={[{ value: 'across', label: 'Across' }, { value: 'down', label: 'Down' }]} />}
          </div>
        </div>
        {mode === 'graph' ? <div className="graph-area">
          <Canvas data={data} shown={shown} relations={relations} orientation={orientation} selection={selection} onSelect={setSelection} centre={focus?.id} />
          <aside className="inspector" aria-label="Details">
            {selection ? <Inspector selection={selection} onClear={() => setSelection(null)} onRelate={(from) => setDialog({ from })} /> : <div className="inspector-idle">
              <p>Choose a claim or a line to see its wording and evidence.</p>
              <dl className="key"><div><dt><svg className="rel rel-influence rel-documented" viewBox="0 0 28 8" width="28" height="8" aria-hidden="true"><path d="M1 4h26" /></svg></dt><dd>Solid: a source states the connection.</dd></div><div><dt><svg className="rel rel-influence rel-inferred" viewBox="0 0 28 8" width="28" height="8" aria-hidden="true"><path d="M1 4h26" /></svg></dt><dd>Broken: a reader infers it.</dd></div></dl>
              {orientation === 'down' && <p className="hint">In this direction a line can pass behind a claim that it does not concern. Select a line to see which two claims it joins.</p>}
              <p className="hint">{plural(shown.size, 'claim')} and {plural(relations.length, 'relation')} shown.{unrelated > 0 && !focus && <> {plural(unrelated, 'claim')} without relations. <Button kind="quiet" onClick={() => setLoose(!loose)}>{loose ? 'Hide' : 'Show'}</Button></>}</p>
            </div>}
          </aside>
        </div> : <div className="relation-list">
          <p className="count">{plural(relations.length, 'relation')}</p>
          {[...relations].sort((a, b) => (pubs.get(claims.get(a.from)!.publicationId)?.year ?? 9999) - (pubs.get(claims.get(b.from)!.publicationId)?.year ?? 9999)).map((r) => <RelationRow key={r.id} relation={r} />)}
        </div>}
      </>}
      {dialog === 'suggest' && <SuggestDialog onClose={() => setDialog(null)} onReview={(s) => setDialog(s)} />}
      {dialog && dialog !== 'suggest' && <RelationEditor seed={dialog} onClose={() => setDialog(null)} />}
    </div>
  );
}

function Canvas({ data, shown, relations, orientation, selection, onSelect, centre }: { data: ProjectData; shown: Set<string>; relations: ProjectData['relations']; orientation: Orientation; selection: Selection | null; onSelect: (s: Selection | null) => void; centre?: string }) {
  const layout = useMemo(() => layoutGenealogy(data, shown, relations, orientation), [data, shown, relations, orientation]);
  const box = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>({ k: 1, x: 0, y: 0 });
  const [size, setSize] = useState({ w: 0, h: 0 });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const moved = useRef(0);

  useLayoutEffect(() => {
    const el = box.current!;
    const o = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    o.observe(el);
    setSize({ w: el.clientWidth, h: el.clientHeight });
    return () => o.disconnect();
  }, []);
  const PAD = 24;
  const fitScale = Math.min((size.w - PAD * 2) / layout.width, (size.h - PAD * 2) / layout.height, 1.1);
  const fit = () => setView({ k: fitScale, x: (size.w - layout.width * fitScale) / 2, y: Math.max(PAD, (size.h - layout.height * fitScale) / 2) });

  // First view: everything if it stays legible, otherwise the start of the debate or the focus claim.
  const placed = useRef('');
  useEffect(() => {
    if (!size.w || !size.h) return;
    const key = `${orientation}|${layout.nodes.length}|${centre ?? ''}|${size.w > 0}`;
    if (placed.current === key) return;
    placed.current = key;
    const legible = orientation === 'down' ? Math.min(1, (size.w - PAD) / layout.width) : 0.72;
    if (fitScale >= legible) { fit(); return; }
    const k = orientation === 'down' ? legible : Math.max(legible, Math.min(1, (size.h - PAD * 2) / layout.height));
    const c = layout.nodes.find((n) => n.claim.id === centre);
    // Centre the claim, but do not leave space empty that its neighbours could use.
    const along = (view: number, content: number, middle: number) => (content + PAD * 2 <= view ? (view - content) / 2 : Math.min(PAD, Math.max(view - PAD - content, view / 2 - middle)));
    if (c) setView({ k, x: along(size.w, layout.width * k, (c.x + c.w / 2) * k), y: along(size.h, layout.height * k, (c.y + c.h / 2) * k) });
    else setView({ k, x: orientation === 'down' ? (size.w - layout.width * k) / 2 : PAD, y: orientation === 'down' ? PAD : Math.max(PAD, (size.h - layout.height * k) / 2) });
  });

  const zoomAt = (px: number, py: number, factor: number) => setView((v) => {
    const k = Math.min(2.5, Math.max(Math.min(0.15, fitScale), v.k * factor));
    return { k, x: px - ((px - v.x) / v.k) * k, y: py - ((py - v.y) / v.k) * k };
  });
  const zoomRef = useRef(zoomAt);
  zoomRef.current = zoomAt;
  useEffect(() => {
    const el = box.current!;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      if (e.ctrlKey || e.metaKey) zoomRef.current(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * 0.01));
      else setView((v) => ({ ...v, x: v.x - (e.shiftKey ? e.deltaY : e.deltaX), y: v.y - (e.shiftKey ? 0 : e.deltaY) }));
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, []);

  const down = (e: React.PointerEvent) => { if (e.button !== 0) return; pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pointers.current.size === 1) moved.current = 0; };
  const move = (e: React.PointerEvent) => {
    const p = pointers.current.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    moved.current += Math.abs(dx) + Math.abs(dy);
    // Capture only once a drag begins, so that a plain click still reaches the claim.
    if (moved.current > 4 && !box.current!.hasPointerCapture(e.pointerId)) box.current!.setPointerCapture(e.pointerId);
    if (pointers.current.size === 1) setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
    else if (pointers.current.size === 2) {
      const other = [...pointers.current].find(([i]) => i !== e.pointerId)![1];
      const before = Math.hypot(p.x - other.x, p.y - other.y), after = Math.hypot(e.clientX - other.x, e.clientY - other.y);
      const r = box.current!.getBoundingClientRect();
      if (before > 0) zoomAt((e.clientX + other.x) / 2 - r.left, (e.clientY + other.y) / 2 - r.top, after / before);
    }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  const up = (e: React.PointerEvent) => { pointers.current.delete(e.pointerId); };
  const key = (e: React.KeyboardEvent) => {
    const step = 60;
    const pan: Record<string, [number, number]> = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    if (pan[e.key]) { e.preventDefault(); const [x, y] = pan[e.key]!; setView((v) => ({ ...v, x: v.x + x, y: v.y + y })); }
    else if (e.key === '+' || e.key === '=') zoomAt(size.w / 2, size.h / 2, 1.2);
    else if (e.key === '-') zoomAt(size.w / 2, size.h / 2, 1 / 1.2);
    else if (e.key === '0') fit();
    else if (e.key === 'Escape') onSelect(null);
  };
  // Bring a node reached with the keyboard into view.
  const reveal = (e: React.FocusEvent) => {
    if (!(e.target as Element).matches(':focus-visible')) return;
    const r = e.target.getBoundingClientRect(), b = box.current!.getBoundingClientRect();
    if (r.left < b.left || r.right > b.right || r.top < b.top || r.bottom > b.bottom) setView((v) => ({ ...v, x: v.x + (b.left + b.width / 2 - (r.left + r.width / 2)), y: v.y + (b.top + b.height / 2 - (r.top + r.height / 2)) }));
  };

  return (
    <div className="canvas" ref={box} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key} onFocus={reveal}
      onClickCapture={(e) => { if (moved.current > 4) { e.stopPropagation(); e.preventDefault(); moved.current = 0; } }}>
      <svg width="100%" height="100%" role="group" aria-label={`Genealogy of ${plural(layout.nodes.length, 'claim')}. A list view is available.`} onClick={(e) => { if (e.target === e.currentTarget) onSelect(null); }}>
        <GraphContent layout={layout} selection={selection} onSelect={onSelect} transform={`translate(${view.x},${view.y}) scale(${view.k})`} />
      </svg>
      {!layout.nodes.length && <p className="canvas-empty">No relation matches these filters.</p>}
      <div className="zoom"><button type="button" aria-label="Zoom in" onClick={() => zoomAt(size.w / 2, size.h / 2, 1.25)}>+</button><button type="button" aria-label="Zoom out" onClick={() => zoomAt(size.w / 2, size.h / 2, 0.8)}>−</button><button type="button" onClick={fit}>Fit</button></div>
    </div>
  );
}

function Inspector({ selection, onClear, onRelate }: { selection: Selection; onClear: () => void; onRelate: (id: string) => void }) {
  const data = useData();
  const { claims, pubs } = useIndex();
  if (selection.kind === 'relation') {
    const r = data.relations.find((x) => x.id === selection.id);
    if (!r) return null;
    return <div><div className="inspector-head"><h2>Relation</h2><Button kind="quiet" onClick={onClear}>Close</Button></div>
      <RelationRow relation={r} onClose={onClear} />
      {[r.from, r.to].map((id) => { const c = claims.get(id)!; return <div key={id} className="inspector-claim"><p><strong>{c.normalized}</strong></p>{c.quotation && <Quote size="small" cite={claimCitation(c, pubs.get(c.publicationId))}>{c.quotation}</Quote>}</div>; })}</div>;
  }
  const c = claims.get(selection.id);
  if (!c) return null;
  const rs = data.relations.filter((r) => r.from === c.id || r.to === c.id);
  return (
    <div>
      <div className="inspector-head"><h2>Claim</h2><Button kind="quiet" onClick={onClear}>Close</Button></div>
      <p className="inspector-title">{c.normalized}</p>
      <p className="meta"><StatusTag status={c.status} /><OriginTag origin={c.normalizedOrigin} /></p>
      {c.quotation && <Quote size="small" cite={claimCitation(c, pubs.get(c.publicationId))}>{c.quotation}</Quote>}
      <p className="actions actions-start"><a className="btn btn-small" href={href('claims', c.id)}>Open claim</a><Button small onClick={() => go('genealogy', c.id)}>Focus here</Button><Button small onClick={() => onRelate(c.id)}>Relate</Button></p>
      {rs.map((r) => <RelationRow key={r.id} relation={r} focus={c.id} />)}
      {!rs.length && <p className="dim">No relations yet.</p>}
    </div>
  );
}

function SuggestDialog({ onClose, onReview }: { onClose: () => void; onReview: (s: RelationSeed) => void }) {
  const data = useData();
  const { claims } = useIndex();
  const { aiReady, prefs, aiKey } = usePreferences();
  const { fail } = useMessages();
  const pairs = useMemo(() => similarPairs(data), [data]);
  const [ai, setAi] = useState<ProposedRelation[] | null>(null);
  const [busy, setBusy] = useState(false);
  const why = (p: SimilarPair) => `Shared vocabulary: ${p.terms.slice(0, 5).join(', ')}.${p.concepts.length ? ` Shared concepts: ${p.concepts.join(', ')}.` : ''}`;
  const ask = async () => { setBusy(true); try { setAi(await suggestRelations(prefs.ai, aiKey, data)); } catch (e) { fail(e); } setBusy(false); };
  return (
    <Dialog wide title="Suggested links" onClose={onClose}>
      <h3>By similar wording</h3>
      <p className="hint">These claims come from different publications, are not yet related, and use similar terms. Similar wording is not evidence that one author knew the other, so these can only be saved as inferred similarities unless you find more.</p>
      <ul className="candidates">{pairs.map((p) => <li key={p.from + p.to} className="proposal"><p><CiteLink claim={claims.get(p.from)!} short />: {claims.get(p.from)!.normalized}</p><p><CiteLink claim={claims.get(p.to)!} short />: {claims.get(p.to)!.normalized}</p>
        <p className="meta"><OriginTag origin="heuristic" /><span>{why(p)}</span></p><Button small onClick={() => onReview({ from: p.from, to: p.to, type: 'similar', basis: 'inferred', rationale: why(p), origin: 'heuristic' })}>Review</Button></li>)}</ul>
      {!pairs.length && <p className="dim">No unrelated pair of claims is similar enough to suggest.</p>}
      <h3>With a language model</h3>
      {!aiReady ? <p className="hint">Not set up. Suggestions by wording work without it. You can add your own provider in <a href={href('preferences')} onClick={onClose}>Preferences</a>.</p>
        : <><p className="hint">All claims and quotations in this project will be sent to the provider you configured ({prefs.ai.model}). The model may not propose influence.</p><p><Button disabled={busy} onClick={() => void ask()}>{busy ? 'Comparing…' : 'Propose relations'}</Button></p></>}
      {ai && <ul className="candidates">{ai.map((r, i) => <li key={i} className="proposal"><p><CiteLink claim={claims.get(r.from)!} short /> <strong>{relationTerm(r.type).label.toLowerCase()}</strong> <CiteLink claim={claims.get(r.to)!} short /></p><p>{r.rationale}</p><p className="meta"><OriginTag origin="ai" /></p><Button small onClick={() => onReview({ ...r, basis: 'inferred', origin: 'ai' })}>Review</Button></li>)}{!ai.length && <li>The model proposed nothing.</li>}</ul>}
    </Dialog>
  );
}
