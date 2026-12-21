import { useMemo, useState, type ReactNode } from 'react';
import type { Claim } from '../../domain/types';
import { claimHolder, shortCitation } from '../../domain/citation';
import { formatPeriod, formatYear, publicationYearLabel } from '../../domain/dates';
import { CLAIM_TYPES, claimTypeLabel } from '../../domain/vocab';
import { groupBy, plural } from '../../domain/util';
import { makeTimeScale } from '../../analysis/timeScale';
import { useData, useIndex, useNarrow } from '../state';
import { href } from '../router';
import { Button, Empty, PageHeader, StatusMark, Switch } from '../components/basics';

type Group = 'none' | 'author' | 'publication' | 'concept' | 'discipline' | 'type' | 'controversy';
const EMPTY = { author: '', publication: '', concept: '', discipline: '', type: '', controversy: '' };

export function Timeline() {
  const data = useData();
  const { pubs, concepts } = useIndex();
  const narrow = useNarrow();
  const [f, setF] = useState(EMPTY);
  const [group, setGroup] = useState<Group>('none');
  const [scaleMode, setScaleMode] = useState<'compressed' | 'linear'>('compressed');
  const [showPeriod, setShowPeriod] = useState(true);
  const holder = (c: Claim) => claimHolder(c, pubs.get(c.publicationId));
  const inControversy = useMemo(() => new Map(data.controversies.map((v) => [v.id, new Set(v.positions.flatMap((p) => p.claimIds))])), [data.controversies]);

  const list = data.claims.filter((c) => (!f.author || holder(c) === f.author) && (!f.publication || c.publicationId === f.publication) && (!f.concept || c.conceptIds.includes(f.concept))
    && (!f.discipline || c.discipline === f.discipline) && (!f.type || c.type === f.type) && (!f.controversy || inControversy.get(f.controversy)?.has(c.id)));
  const dated = list.filter((c) => pubs.get(c.publicationId)?.year != null).sort((a, b) => pubs.get(a.publicationId)!.year! - pubs.get(b.publicationId)!.year! || (a.periodStart ?? 0) - (b.periodStart ?? 0));
  const undated = list.length - dated.length;

  const points = dated.flatMap((c) => [pubs.get(c.publicationId)!.year!, ...(showPeriod ? [c.periodStart, c.periodEnd].filter((y): y is number => y != null) : [])]);
  const scale = useMemo(() => makeTimeScale(points, { compress: scaleMode === 'compressed' }), [points.join(), scaleMode]);
  const ticks = scale.ticks(narrow ? 330 : 760);

  const keys = (c: Claim): string[] => {
    switch (group) {
      case 'author': return [holder(c)];
      case 'publication': { const p = pubs.get(c.publicationId)!; return [`${shortCitation(p)}: ${p.title}`]; }
      case 'concept': return c.conceptIds.length ? c.conceptIds.map((i) => concepts.get(i)?.name ?? '') : ['No concept'];
      case 'discipline': return [c.discipline ?? 'No discipline'];
      case 'type': return [claimTypeLabel(c.type)];
      case 'controversy': { const v = data.controversies.filter((x) => inControversy.get(x.id)!.has(c.id)).map((x) => x.title); return v.length ? v : ['Not part of a recorded controversy']; }
      default: return [''];
    }
  };
  const groups = [...groupBy(dated.flatMap((c) => keys(c).map((k) => ({ k, c }))), (x) => x.k)];
  const select = (key: keyof typeof EMPTY, label: string, options: [string, string][]) => options.length > 1 && (
    <select aria-label={label} value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })}><option value="">{label}</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
  );
  const uniq = (l: (string | undefined)[]): [string, string][] => [...new Set(l.filter((x): x is string => !!x))].sort().map((x) => [x, x]);
  const used = new Set(data.claims.map((c) => c.publicationId));

  return (
    <div className="view view-wide">
      <PageHeader title="Timeline" lead="When each claim was argued, and the period it is about." />
      {!data.claims.length ? <Empty title="No claims to place yet">The timeline fills as you record claims from dated publications.</Empty> : <>
        <Filters narrow={narrow} active={Object.values(f).filter(Boolean).length}><div className="filters filters-row">
          {select('author', 'Any author', uniq(data.claims.map(holder)))}
          {select('publication', 'Any publication', data.publications.filter((p) => used.has(p.id)).map((p) => [p.id, `${shortCitation(p)}: ${p.title}`]))}
          {select('concept', 'Any concept', data.concepts.map((c) => [c.id, c.name]))}
          {select('discipline', 'Any discipline', uniq(data.claims.map((c) => c.discipline)))}
          {select('type', 'Any type of claim', CLAIM_TYPES.filter((t) => data.claims.some((c) => c.type === t.value)).map((t) => [t.value, t.label]))}
          {select('controversy', 'Any controversy', data.controversies.map((c) => [c.id, c.title]))}
          {Object.values(f).some(Boolean) && <Button kind="quiet" onClick={() => setF(EMPTY)}>Clear filters</Button>}
        </div></Filters>
        <div className="filters filters-row">
          <label className="inline">Group by <select value={group} onChange={(e) => setGroup(e.target.value as Group)}><option value="none">nothing</option><option value="author">author</option><option value="publication">publication</option><option value="concept">concept</option><option value="discipline">discipline</option><option value="type">type of claim</option><option value="controversy">controversy</option></select></label>
          <Switch label="Time scale" value={scaleMode} onChange={setScaleMode} options={[{ value: 'compressed', label: 'Shorten empty intervals' }, { value: 'linear', label: 'True scale' }]} />
          <label className="check"><input type="checkbox" checked={showPeriod} onChange={(e) => setShowPeriod(e.target.checked)} /> Show period discussed</label>
        </div>
        <p className="tl-key"><span><i className="tl-dot tl-dot-key" /> Date argued</span>{showPeriod && <span><i className="tl-bar tl-bar-key" /> Period discussed</span>}{scale.breaks.length > 0 && <span><i className="tl-break-key" /> Empty interval left out</span>}<span className="count" role="status">{plural(dated.length, 'claim')}</span></p>
        {dated.length > 0 && <div className="tl">
          <div className="tl-axis" aria-hidden="true"><div className="tl-track">
            {ticks.map((t) => <span key={t.year} className="tl-tick" style={{ left: `${t.x * 100}%` }}>{t.label}</span>)}
          </div></div>
          {groups.map(([k, items]) => <section key={k} aria-label={k || undefined}>
            {k && <h2 className="tl-group">{k} <span className="dim">{items.length}</span></h2>}
            <ol>{items.map(({ c }) => {
              const p = pubs.get(c.publicationId)!;
              const x = scale.x(p.year!);
              const has = showPeriod && (c.periodStart != null || c.periodEnd != null);
              const a = c.periodStart != null ? scale.x(c.periodStart) : 0, b = c.periodEnd != null ? scale.x(c.periodEnd) : a;
              const period = formatPeriod(c.periodStart, c.periodEnd);
              return (
                <li key={c.id} className="tl-row"><a href={href('claims', c.id)} title={`${publicationYearLabel(p)}. ${c.normalized}${period ? ` About ${c.periodLabel ? `${c.periodLabel}, ` : ''}${period}.` : ''}`}>
                  <span className="tl-label"><span className="tl-who"><StatusMark status={c.status} />{holder(c)}, {publicationYearLabel(p).replace(/ \(.*/, '')}</span><span className="tl-claim">{c.normalized}</span></span>
                  <span className="tl-track">
                    {scale.breaks.map((g) => <i key={g.x} className="tl-break" style={{ left: `${g.x * 100}%` }} />)}
                    {has && <i className="tl-link" style={{ left: `${Math.min(b, x) * 100}%`, width: `${Math.abs(x - b) * 100}%` }} />}
                    {has && <i className={c.periodStart == null ? 'tl-bar tl-bar-open' : 'tl-bar'} style={{ left: `${a * 100}%`, width: `max(${(b - a) * 100}%, 5px)` }} />}
                    <i className="tl-dot" style={{ left: `${x * 100}%` }} />
                    <span className="sr">Argued {publicationYearLabel(p)}. {period && `About ${period}.`}</span>
                  </span>
                </a></li>
              );
            })}</ol>
          </section>)}
        </div>}
        {!dated.length && <Empty title="No dated claim matches these filters" />}
        {undated > 0 && <p className="hint">{plural(undated, 'claim')} not shown because the publication has no date.</p>}
        {scale.breaks.length > 0 && <p className="hint">Intervals left out: {scale.breaks.map((_, i) => `${formatYear(scale.segments[i]!.to)} to ${formatYear(scale.segments[i + 1]!.from)}`).join('; ')}.</p>}
      </>}
    </div>
  );
}

/** On a phone the six filters would push the timeline off the screen, so they start folded. */
function Filters({ narrow, active, children }: { narrow: boolean; active: number; children: ReactNode }) {
  if (!narrow) return children;
  return <details className="more-filters"><summary>{active ? `Filters (${active} in use)` : 'Filters'}</summary>{children}</details>;
}
