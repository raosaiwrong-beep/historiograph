import { useData } from '../state';
import { href } from '../router';
import { Empty, PageHeader } from '../components/basics';
import { Grounds, StandingTag } from '../components/research';
import { STANDINGS } from '../../domain/vocab';
import { plural } from '../../domain/util';

export function Comparisons({ id }: { id?: string }) {
  const { tables } = useData();
  const t = tables.find((x) => x.id === id) ?? (tables.length === 1 && !id ? tables[0] : undefined);
  if (!t) return (
    <div className="view">
      <PageHeader title="Comparisons" lead="Periods, regions, genres or practices set side by side under the same headings." />
      {tables.length ? <ul className="index">{tables.map((x) => <li key={x.id}><a href={href('comparisons', x.id)}><span className="index-title">{x.title}</span><span className="index-text">{x.question}</span><span className="meta"><span>{x.units.map((u) => u.label).join(', ')}</span><span>{plural(x.aspects.length, 'heading')}</span></span></a></li>)}</ul> : <Empty title="No comparison in this project">Uses of a word can be compared under Concepts.</Empty>}
    </div>
  );
  const used = STANDINGS.filter((s) => t.cells.some((c) => c.standing === s.value));
  return (
    <div className="view view-wide">
      <PageHeader back={tables.length > 1 ? { href: href('comparisons'), label: 'Comparisons' } : undefined} title={t.title} lead={t.question} />
      <div className="matrix-wrap" tabIndex={0} role="region" aria-label={t.title}>
        <table className="matrix comparison"><thead><tr><td />{t.units.map((u) => <th key={u.id} scope="col"><strong>{u.label}</strong>{u.note && <span className="hint-line">{u.note}</span>}</th>)}</tr></thead>
          <tbody>{t.aspects.map((a) => <tr key={a.id}><th scope="row">{a.label}</th>{t.units.map((u) => { const c = t.cells.find((x) => x.unitId === u.id && x.aspectId === a.id); return <td key={u.id}>{c ? <><p>{c.text}</p>{c.standing && <p className="hint-line"><StandingTag standing={c.standing} /></p>}<Grounds refs={c.refs} sourceRefs={c.sourceRefs} claimIds={c.claimIds} /></> : <span className="dim">Not recorded</span>}</td>; })}</tr>)}</tbody></table>
      </div>
      <section className="block"><h2>What the comparison shows</h2><p>{t.reading}</p></section>
      <section className="block"><h2>What it cannot show</h2><p>{t.limits}</p></section>
      {used.length > 0 && <p className="hint">{used.map((s) => `${s.label}: ${s.description}`).join(' ')}</p>}
    </div>
  );
}
