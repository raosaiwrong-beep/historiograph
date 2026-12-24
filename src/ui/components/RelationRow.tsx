import { useState } from 'react';
import { formatYear } from '../../domain/dates';
import { href } from '../router';
import type { ID, Relation } from '../../domain/types';
import { relationTerm } from '../../domain/vocab';
import { shortCitation } from '../../domain/citation';
import { useAct, useData, useIndex, useStore } from '../state';
import { Button, CiteLink, OriginTag, Quote, RelationMark } from './basics';
import { RelationEditor } from './RelationEditor';

/** One relation with its evidence. With `focus`, it is worded from that claim's side. */
export function RelationRow({ relation: r, focus, onClose }: { relation: Relation; focus?: ID; onClose?: () => void }) {
  const store = useStore();
  const act = useAct();
  const { claims, pubs } = useIndex();
  const { ancientSources } = useData();
  const [edit, setEdit] = useState(false);
  const from = claims.get(r.from), to = claims.get(r.to);
  if (!from || !to) return null;
  const term = relationTerm(r.type);
  const evidencePub = r.evidencePublicationId ? pubs.get(r.evidencePublicationId) : undefined;
  const event = r.promptedBy && ancientSources.find((s) => s.id === r.promptedBy!.sourceId)?.events.find((e) => e.id === r.promptedBy!.eventId);
  const other = focus === r.from ? to : from;
  return (
    <article className="relation">
      <p className="relation-head">
        <RelationMark relation={r} />
        {focus ? <span><strong>{focus === r.from ? term.label : term.inverse}</strong> <CiteLink claim={other} /></span>
          : <span><CiteLink claim={from} /> <strong>{term.label.toLowerCase()}</strong> <CiteLink claim={to} /></span>}
      </p>
      {focus && <p className="relation-claim">{other.normalized}</p>}
      <p>{r.rationale}</p>
      {r.basis === 'documented' && r.evidenceQuote
        ? <Quote size="small" cite={evidencePub ? `${shortCitation(evidencePub)}${r.evidenceLocator ? `, ${r.evidenceLocator}` : ''}` : 'Source no longer in the library'}>{r.evidenceQuote}</Quote>
        : null}
      {event && <p className="hint">Prompted by: <a href={href('sources', r.promptedBy!.sourceId)}>{formatYear(event.year)}, {event.label}</a></p>}
      <p className="meta"><span>{r.basis === 'documented' ? 'Documented: a source states this connection' : 'Inferred by a reader: no source states it'}</span><OriginTag origin={r.origin} />
        <Button kind="quiet" onClick={() => setEdit(true)}>Edit</Button>
        <Button kind="quiet" onClick={() => { void act(() => store.commit([{ op: 'delete', in: 'relations', id: r.id }]), 'Relation deleted.'); onClose?.(); }}>Delete</Button></p>
      {edit && <RelationEditor relation={r} onClose={() => setEdit(false)} />}
    </article>
  );
}
