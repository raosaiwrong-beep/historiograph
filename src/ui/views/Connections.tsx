import { useState } from 'react';
import type { Connection } from '../../domain/types';
import { STANDINGS } from '../../domain/vocab';
import { matchesQuery, plural } from '../../domain/util';
import { useData } from '../state';
import { go } from '../router';
import { Button, Empty, PageHeader } from '../components/basics';
import { ConnectionEditor, ConnectionItem, endpointLabel, order, StandingTag } from '../components/research';

/** `id` is the record whose connections are shown, if one was chosen. */
export function Connections({ id }: { id?: string }) {
  const data = useData();
  const [edit, setEdit] = useState<Connection | 'new' | null>(null);
  const [f, setF] = useState({ query: '', standing: '' });
  const ends = [...new Map(data.connections.flatMap((c) => [c.from, c.to]).map((e) => [e.id, endpointLabel(data, e)]))].sort((a, b) => a[1].localeCompare(b[1]));
  const centre = ends.some(([x]) => x === id) ? id : undefined;
  const near = data.connections.filter((c) => !centre || c.from.id === centre || c.to.id === centre);
  const list = near.filter((c) => (!f.standing || c.standing === f.standing) && matchesQuery(f.query, endpointLabel(data, c.from), endpointLabel(data, c.to), c.label, c.argument, c.against)).sort((a, b) => order(a) - order(b));
  return (
    <div className="view">
      <PageHeader title="Connections" lead="Ties between people, places, institutions, texts and ideas, sorted by how they are known." actions={<Button onClick={() => setEdit('new')}>Add connection</Button>} />
      {data.connections.length > 0 ? <>
        <dl className="standings">{STANDINGS.map((s) => { const n = near.filter((c) => c.standing === s.value).length; return <div key={s.value}><dt><StandingTag standing={s.value} /> <strong>{n}</strong></dt><dd>{s.description}</dd></div>; })}</dl>
        <div className="filters filters-row">
          <input type="search" aria-label="Search connections" placeholder="Search names, texts and grounds" value={f.query} onChange={(e) => setF({ ...f, query: e.target.value })} />
          <select aria-label="How it is known" value={f.standing} onChange={(e) => setF({ ...f, standing: e.target.value })}><option value="">Any ground</option>{STANDINGS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
          <select aria-label="Centre on" value={centre ?? ''} onChange={(e) => go('connections', e.target.value || undefined)}><option value="">All records</option>{ends.map(([x, l]) => <option key={x} value={x}>{l}</option>)}</select>
        </div>
        <p className="count" role="status">{plural(list.length, 'connection')}</p>
        <div>{list.map((c) => <ConnectionItem key={c.id} c={c} here={centre} onEdit={() => setEdit(c)} />)}</div>
      </> : <Empty title="No connections yet" actions={<Button onClick={() => setEdit('new')}>Add connection</Button>}>Tie two names, sources, concepts or claims together, and say whether a source states the tie or whether it is a conclusion.</Empty>}
      {edit && <ConnectionEditor c={edit === 'new' ? undefined : edit} onClose={() => setEdit(null)} />}
    </div>
  );
}
