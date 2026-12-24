import { useMemo, useState } from 'react';
import type { Claim } from '../../domain/types';
import { CLAIM_TYPES, claimTypeLabel, confidenceLabel, STATUSES, ORIGIN_LABEL, statusLabel, isMachine } from '../../domain/vocab';
import { claimCitation, claimHolder, fullReference } from '../../domain/citation';
import { formatPeriod, publicationYearLabel } from '../../domain/dates';
import { matchesQuery, plural } from '../../domain/util';
import { useAct, useData, useIndex, useNarrow, useStore } from '../state';
import { go, href } from '../router';
import { Button, ClaimLine, cx, Empty, OriginTag, PageHeader, Quote, StatusTag, useCopy } from '../components/basics';
import { ClaimEditor } from '../components/ClaimEditor';
import { RelationEditor } from '../components/RelationEditor';
import { RelationRow } from '../components/RelationRow';
import { Inline } from '../components/markdown';
import { KindTag, passageLabel } from '../components/ancient';

type Sort = 'date' | 'holder' | 'updated';
// Filters survive moving between a claim and the list.
const CLEAR = { query: '', status: '', type: '', concept: '', discipline: '', sort: 'date' as Sort };
const memory = { ...CLEAR };
let memoryOf = '';

export function Claims({ id }: { id?: string }) {
  const data = useData();
  const { pubs, claims } = useIndex();
  const narrow = useNarrow();
  const [f, setF] = useState(() => { if (memoryOf !== data.project.id) { memoryOf = data.project.id; Object.assign(memory, CLEAR); } return { ...memory }; });
  const [adding, setAdding] = useState(false);
  const [limit, setLimit] = useState(150);
  const set = (patch: Partial<typeof memory>) => { Object.assign(memory, patch); setF({ ...memory }); setLimit(150); };
  const filtered = !!(f.query || f.status || f.type || f.concept || f.discipline);

  const list = useMemo(() => {
    const year = (c: Claim) => pubs.get(c.publicationId)?.year ?? 9999;
    const holder = (c: Claim) => claimHolder(c, pubs.get(c.publicationId));
    return data.claims.filter((c) => (!f.status || c.status === f.status) && (!f.type || c.type === f.type) && (!f.concept || c.conceptIds.includes(f.concept)) && (!f.discipline || c.discipline === f.discipline)
      && matchesQuery(f.query, c.normalized, c.quotation, holder(c), pubs.get(c.publicationId)?.title, c.notes))
      .sort((a, b) => (f.sort === 'date' ? year(a) - year(b) : f.sort === 'holder' ? holder(a).localeCompare(holder(b)) || year(a) - year(b) : b.updatedAt.localeCompare(a.updatedAt)));
  }, [data.claims, pubs, f]);

  const current = id ? claims.get(id) : undefined;
  const disciplines = [...new Set(data.claims.map((c) => c.discipline).filter((d): d is string => !!d))].sort();
  if (narrow && id) return current ? <div className="view"><Detail key={current.id} claim={current} /></div> : <Missing />;

  return (
    <div className={cx('view', 'view-split', !id && 'view-split-empty')}>
      <div className="split-list">
        <PageHeader title="Claims" actions={<Button kind="primary" onClick={() => setAdding(true)} disabled={!data.publications.length}>Record a claim</Button>} />
        <div className="filters">
          <input type="search" aria-label="Search claims" placeholder="Search wording, author or title" value={f.query} onChange={(e) => set({ query: e.target.value })} />
          <select aria-label="Status" value={f.status} onChange={(e) => set({ status: e.target.value })}><option value="">Any status</option>{STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
          <select aria-label="Type of claim" value={f.type} onChange={(e) => set({ type: e.target.value })}><option value="">Any type</option>{CLAIM_TYPES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
          <select aria-label="Concept" value={f.concept} onChange={(e) => set({ concept: e.target.value })}><option value="">Any concept</option>{data.concepts.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
          {disciplines.length > 1 && <select aria-label="Discipline" value={f.discipline} onChange={(e) => set({ discipline: e.target.value })}><option value="">Any discipline</option>{disciplines.map((s) => <option key={s}>{s}</option>)}</select>}
          <select aria-label="Order" value={f.sort} onChange={(e) => set({ sort: e.target.value as Sort })}><option value="date">By date argued</option><option value="holder">By author</option><option value="updated">Recently changed</option></select>
        </div>
        <p className="count" role="status">{filtered ? `${list.length} of ${plural(data.claims.length, 'claim')}` : plural(list.length, 'claim')}{filtered && <> <Button kind="quiet" onClick={() => set({ query: '', status: '', type: '', concept: '', discipline: '' })}>Clear filters</Button></>}</p>
        <div className="claim-list">{list.slice(0, limit).map((c) => <ClaimLine key={c.id} claim={c} pub={pubs.get(c.publicationId)} active={c.id === id} />)}</div>
        {list.length > limit && <Button onClick={() => setLimit(limit + 300)}>Show more</Button>}
        {!data.claims.length && <Empty title="No claims yet" actions={<a className="btn btn-primary" href={href('library')}>Open the library</a>}>A claim is one assertion that another scholar could dispute, kept with its exact wording and location. Open a publication and select a passage to record the first one.</Empty>}
        {!!data.claims.length && !list.length && <Empty title="No claim matches these filters" />}
      </div>
      {!narrow && <div className="split-detail">{current ? <Detail key={current.id} claim={current} /> : id ? <Missing /> : !!data.claims.length && <p className="placeholder">Choose a claim to see its wording, evidence and relations.</p>}</div>}
      {adding && <ClaimEditor onClose={() => setAdding(false)} onSaved={(c) => go('claims', c.id)} />}
    </div>
  );
}

const Missing = () => <div className="view"><Empty title="This claim no longer exists" actions={<a className="btn" href={href('claims')}>All claims</a>}>It may have been deleted, or it belongs to another project.</Empty></div>;

function Detail({ claim: c }: { claim: Claim }) {
  const data = useData();
  const store = useStore();
  const act = useAct();
  const narrow = useNarrow();
  const { pubs, concepts } = useIndex();
  const [dialog, setDialog] = useState<'edit' | 'relate' | null>(null);
  const [copied, copy] = useCopy();
  const pub = pubs.get(c.publicationId);
  const relations = data.relations.filter((r) => r.from === c.id || r.to === c.id);
  const controversies = data.controversies.filter((v) => v.positions.some((p) => p.claimIds.includes(c.id)));
  const period = formatPeriod(c.periodStart, c.periodEnd);
  const forms = c.evidence.filter((e) => e.stance === 'for'), against = c.evidence.filter((e) => e.stance === 'against');

  return (
    <article className="detail">
      {narrow && <a className="back" href={href('claims')}>← Claims</a>}
      <h1 className="claim-title">{c.normalized}</h1>
      <p className="meta"><StatusTag status={c.status} /><span>Restated by: {ORIGIN_LABEL[c.normalizedOrigin].toLowerCase()}</span><OriginTag origin={c.normalizedOrigin} /></p>
      <div className="actions actions-start">
        <a className="btn btn-primary" href={href('verification', c.id)}>{c.status === 'verified' ? 'Review again' : 'Verify against source'}</a>
        <Button onClick={() => setDialog('edit')}>Edit</Button>
        <a className="btn" href={href('genealogy', c.id)}>Show in genealogy</a>
        {relations.length > 0 && <a className="btn" href={href('interpretations', c.id)}>Trace its history</a>}
        <Button onClick={() => void copy('cite', `${c.quotation ? `“${c.quotation}” ` : `${c.normalized} `}(${claimCitation(c, pub)}).${pub ? ` ${fullReference(pub)}` : ''}`)}>{copied === 'cite' ? 'Copied' : 'Copy with citation'}</Button>
      </div>

      {c.quotation ? <Quote cite={pub ? <><a href={href('library', pub.id)}>{claimCitation(c, pub)}</a></> : 'Publication missing'}>{c.quotation}</Quote>
        : <p className="notice">No quotation is recorded, so this claim cannot be checked against its source. {pub && <a href={href('library', pub.id)}>{claimCitation(c, pub)}</a>}</p>}

      <dl className="facts">
        <div><dt>Held by</dt><dd>{claimHolder(c, pub)}</dd></div>
        <div><dt>Date argued</dt><dd>{pub ? publicationYearLabel(pub) : 'Unknown'}</dd></div>
        <div><dt>Period discussed</dt><dd>{c.periodLabel || period || 'Not recorded'}{c.periodLabel && period ? ` (${period})` : ''}</dd></div>
        <div><dt>Page</dt><dd>{c.page || <span className="dim">Not recorded</span>}</dd></div>
        <div><dt>Type</dt><dd>{claimTypeLabel(c.type)}</dd></div>
        <div><dt>Confidence in the reading</dt><dd>{confidenceLabel(c.confidence)}</dd></div>
        <div><dt>Discipline</dt><dd>{c.discipline || <span className="dim">Not recorded</span>}</dd></div>
        <div><dt>Concepts</dt><dd>{c.conceptIds.length ? c.conceptIds.map((i, n) => <span key={i}>{n > 0 && ', '}<a href={href('concepts', i)}>{concepts.get(i)?.name}</a></span>) : <span className="dim">None</span>}</dd></div>
        {!!c.sourceRefs?.length && <div><dt>Primary sources</dt><dd>{c.sourceRefs.map((r, n) => <span key={r.sourceId + (r.passageId ?? '')}>{n > 0 && '; '}<a href={href('sources', r.sourceId)}>{passageLabel(data.ancientSources, r)}</a></span>)}</dd></div>}
        {!!c.nameIds?.length && <div><dt>Names</dt><dd>{c.nameIds.map((i, n) => <span key={i}>{n > 0 && ', '}<a href={href('names', i)}>{data.names.find((x) => x.id === i)?.name}</a></span>)}</dd></div>}
      </dl>

      <section className="block"><h2>Evidence</h2>
        {!c.evidence.length && <p className="dim">No evidence has been recorded for this claim. That is a gap in the record, not a judgement on the claim.</p>}
        {forms.length > 0 && <><h3>Offered in support</h3><ul className="evidence">{forms.map((e) => <li key={e.id}><KindTag kind={e.kind} /> {e.text}{e.locator && <span className="dim"> ({e.locator})</span>} <OriginTag origin={e.origin} /></li>)}</ul></>}
        {against.length > 0 && <><h3>Counting against</h3><ul className="evidence">{against.map((e) => <li key={e.id}><KindTag kind={e.kind} /> {e.text}{e.locator && <span className="dim"> ({e.locator})</span>} <OriginTag origin={e.origin} /></li>)}</ul></>}
      </section>

      <section className="block"><div className="block-head"><h2>Relations</h2><Button small onClick={() => setDialog('relate')} disabled={data.claims.length < 2}>Relate to another claim</Button></div>
        {!relations.length && <p className="dim">Not yet related to any other claim.</p>}
        {relations.map((r) => <RelationRow key={r.id} relation={r} focus={c.id} />)}
      </section>

      {controversies.length > 0 && <section className="block"><h2>Controversies</h2><ul className="plain">{controversies.map((v) => <li key={v.id}><a href={href('controversies', v.id)}>{v.title}</a> <span className="dim">{v.positions.filter((p) => p.claimIds.includes(c.id)).map((p) => p.label).join(', ')}</span></li>)}</ul></section>}
      {c.notes && <section className="block"><h2>Notes</h2><p><Inline text={c.notes} /></p></section>}
      <section className="block"><h2>History</h2>
        <ol className="history">{[...c.history].reverse().map((h, i) => <li key={i}><StatusTag status={h.status} /><span className="dim">{new Date(h.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}, {h.by === 'system' ? 'automatic text check' : h.by === 'demo' ? 'demonstration editor' : 'researcher'}</span>{h.note && <p>{h.note}</p>}</li>)}
          {!c.history.length && <li><span className="dim">{statusLabel(c.status)} since it was recorded.</span></li>}</ol>
        {isMachine(c.origin) && <p className="hint">The passage was first suggested by a machine and accepted by a person.</p>}
      </section>
      <p><Button kind="danger" onClick={() => { void act(() => store.removeClaims([c.id]), 'Claim deleted, with its relations.'); go('claims'); }}>Delete claim</Button></p>
      {dialog === 'edit' && <ClaimEditor claim={c} onClose={() => setDialog(null)} />}
      {dialog === 'relate' && <RelationEditor seed={{ from: c.id }} onClose={() => setDialog(null)} />}
    </article>
  );
}
