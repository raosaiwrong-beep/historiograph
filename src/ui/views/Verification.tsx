import { useEffect, useRef, useState } from 'react';
import type { Claim, SourceMeta, SourceText, VerificationStatus } from '../../domain/types';
import { claimCitation } from '../../domain/citation';
import { plural } from '../../domain/util';
import { STATUSES, statusLabel } from '../../domain/vocab';
import { judge, reviewQueue } from '../../domain/rules';
import { joinPages, matchQuotation, MATCH_LABEL, pageAt, type QuoteMatch } from '../../analysis/quoteMatch';
import { useAct, useData, useIndex, useNarrow, useSourceText, useStore } from '../state';
import { go, href } from '../router';
import { Button, ClaimLine, Empty, OriginTag, PageHeader, StatusMark, Switch } from '../components/basics';
import { ClaimEditor } from '../components/ClaimEditor';
import { ImportDialog } from '../components/ImportDialog';
import { SourcePane } from '../components/SourcePane';

export function Verification({ id }: { id?: string }) {
  const data = useData();
  const { claims, pubs } = useIndex();
  const [status, setStatus] = useState<VerificationStatus | 'queue'>('queue');
  if (id) {
    const c = claims.get(id);
    return c ? <Workbench key={id} claim={c} /> : <div className="view"><Empty title="This claim no longer exists" actions={<a className="btn" href={href('verification')}>Back to verification</a>} /></div>;
  }
  const queue = reviewQueue(data);
  const list = status === 'queue' ? queue : data.claims.filter((c) => c.status === status);
  const count = (s: VerificationStatus) => data.claims.filter((c) => c.status === s).length;
  return (
    <div className="view">
      <PageHeader title="Verification" lead="Compare each quotation and restatement with its source. Only a person can mark a claim as verified."
        actions={queue[0] && <a className="btn btn-primary" href={href('verification', queue[0].id)}>Review the next claim</a>} />
      {data.claims.length ? <>
        <ul className="status-table">
          {STATUSES.map((s) => <li key={s.value}><button type="button" aria-pressed={status === s.value} onClick={() => setStatus(status === s.value ? 'queue' : s.value)}><StatusMark status={s.value} /><span><strong>{s.label}</strong><span className="hint">{s.description}</span></span><span className="n">{count(s.value)}</span></button></li>)}
        </ul>
        <h2 className="list-head">{status === 'queue' ? `Awaiting review: ${plural(list.length, 'claim')}` : `${statusLabel(status)}: ${plural(list.length, 'claim')}`}{status !== 'queue' && <Button kind="quiet" onClick={() => setStatus('queue')}>Show the queue</Button>}</h2>
        <div className="claim-list">{list.map((c) => <ClaimLine key={c.id} claim={c} pub={pubs.get(c.publicationId)} hrefTo={href('verification', c.id)} />)}</div>
        {!list.length && <p className="dim">{status === 'queue' ? 'Every claim has been reviewed.' : 'No claims have this status.'}</p>}
      </> : <Empty title="Nothing to verify yet">Claims appear here once they have been recorded.</Empty>}
    </div>
  );
}

function Workbench({ claim: c }: { claim: Claim }) {
  const data = useData();
  const store = useStore();
  const act = useAct();
  const narrow = useNarrow();
  const { pubs } = useIndex();
  const pub = pubs.get(c.publicationId);
  const sources = data.sources.filter((s) => s.publicationId === c.publicationId);
  const source = sources.find((s) => s.id === c.anchor?.sourceId) ?? sources[0];
  const text = useSourceText(source?.id);
  const [note, setNote] = useState('');
  const [dialog, setDialog] = useState<'edit' | 'attach' | null>(null);
  const [side, setSide] = useState<'text' | 'image'>('text');
  const match: QuoteMatch | null = text && c.quotation ? matchQuotation(c.quotation, joinPages(text.pages)) : null;
  const page = text && match && match.kind !== 'none' ? pageAt(text.pages, match.start) : null;
  // The queue keeps its order while the reader works through it.
  const [order] = useState(() => reviewQueue(data).map((q) => q.id));
  const next = order.slice(order.indexOf(c.id) + 1).concat(order.slice(0, Math.max(0, order.indexOf(c.id)))).find((q) => q !== c.id && data.claims.some((x) => x.id === q && (x.status === 'located' || x.status === 'unverified')));

  const decide = async (status: VerificationStatus) => {
    if (await act(() => store.put('claims', judge(c, status, note)), `Marked as ${statusLabel(status).toLowerCase()}.`)) setNote('');
  };

  return (
    <div className="view view-wide">
      <PageHeader back={{ href: href('verification'), label: 'Verification' }} title="Source and claim" lead={<>{claimCitation(c, pub)}</>}
        actions={<><a className="btn" href={href('claims', c.id)}>Open claim</a>{next && <Button onClick={() => go('verification', next)}>Next claim</Button>}</>} />
      <div className="compare">
        <section aria-labelledby="src-h">
          <div className="compare-head"><h2 id="src-h">Source</h2>{source?.hasFile && <Switch label="Source view" value={side} onChange={setSide} options={[{ value: 'text', label: 'Text' }, { value: 'image', label: 'Page image' }]} />}</div>
          {!source && <Empty title="No source text is attached" actions={pub && <Button onClick={() => setDialog('attach')}>Attach text</Button>}>Without the text, the quotation cannot be compared here. You can still check it against a printed copy and record your judgement.</Empty>}
          {source && text === undefined && <p className="hint">Loading the text…</p>}
          {source && text && (side === 'image' && source.hasFile ? <PageImage source={source} index={page?.index ?? 0} /> :
            <SourcePane meta={source} pages={text.pages} activeId="q" highlights={match && match.kind !== 'none' ? [{ id: 'q', start: match.start, end: match.end, kind: 'claim' }] : []} />)}
          {source?.provenance && <p className="hint">{source.provenance}</p>}
        </section>
        <section aria-labelledby="claim-h">
          <div className="compare-head"><h2 id="claim-h">Extracted claim</h2><Button small onClick={() => setDialog('edit')}>Edit</Button></div>
          <h3>Quotation as recorded</h3>
          {c.quotation ? <p className="source-type recorded">{c.quotation}</p> : <p className="dim">No quotation is recorded.</p>}
          {match && <MatchReport match={match} text={text!} />}
          <h3>Restatement <OriginTag origin={c.normalizedOrigin} always /></h3>
          <p className="recorded">{c.normalized}</p>
          <p className="hint">Is this what the passage says? Look for a lost qualification, a changed subject, or a view the author only reports.</p>
          <div className="decide">
            <h3>Your judgement</h3>
            <textarea rows={2} aria-label="Reason or remark" placeholder="Reason or remark (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
            <div className="decide-buttons">
              {(['verified', 'disputed', 'insufficient', 'unverified'] as const).map((s) => <Button key={s} kind={s === 'verified' ? 'primary' : 'plain'} aria-pressed={c.status === s} onClick={() => void decide(s)}><StatusMark status={s} />{s === 'verified' ? 'I have checked it' : statusLabel(s)}</Button>)}
            </div>
            <p className="hint" role="status">Current status: {statusLabel(c.status).toLowerCase()}.{c.history.length > 0 && c.history[c.history.length - 1]!.note ? ` ${c.history[c.history.length - 1]!.note}` : ''}</p>
          </div>
          {narrow && next && <p><Button onClick={() => go('verification', next)}>Next claim</Button></p>}
        </section>
      </div>
      {dialog === 'edit' && <ClaimEditor claim={c} onClose={() => setDialog(null)} />}
      {dialog === 'attach' && pub && <ImportDialog attachTo={pub} onClose={() => setDialog(null)} />}
    </div>
  );
}

function MatchReport({ match, text }: { match: QuoteMatch; text: SourceText }) {
  const at = match.kind !== 'none' ? pageAt(text.pages, match.start)?.label : undefined;
  return (
    <div className={`match match-${match.kind}`}>
      <p><strong>{MATCH_LABEL[match.kind]}</strong>{at && <>, {at}</>}</p>
      {match.kind === 'near' && match.diff && <>
        <p className="diff source-type">{match.diff.map((d, i) => d.kind === 'same' ? <span key={i}>{d.text} </span> : d.kind === 'missing' ? <span key={i}><ins title="In the source, missing from the quotation">{d.text}</ins> </span> : <span key={i}><del title="In the quotation, not in the source">{d.text}</del> </span>)}</p>
        <p className="hint"><ins>Underlined</ins> words are in the source but not in the quotation. <del>Struck</del> words are in the quotation but not in the source.{match.diff.every((d) => d.kind === 'same') && ' Every word agrees; only punctuation differs.'}</p>
      </>}
      {match.kind === 'elided' && <p className="hint">The quotation marks its omissions. Read the omitted words in the source to see whether they change the sense.</p>}
      {match.kind === 'none' && <p className="hint">The wording was not found. It may be misquoted, taken from another edition, or lost in text recognition.</p>}
    </div>
  );
}

function PageImage({ source, index }: { source: SourceMeta; index: number }) {
  const store = useStore();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [n, setN] = useState(index);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  useEffect(() => setN(index), [index]);
  useEffect(() => {
    let live = true;
    setState('loading');
    void (async () => {
      try {
        const file = await store.file(source.id);
        if (!file) throw new Error('missing');
        const { renderPdfPage } = await import('../../importers/pdf');
        const el = canvas.current;
        if (!live || !el) return;
        await renderPdfPage(file.data, n + 1, el, Math.min(720, el.parentElement!.clientWidth - 2));
        if (live) setState('ready');
      } catch { if (live) setState('failed'); }
    })();
    return () => { live = false; };
  }, [n, source.id, store]);
  return (
    <div className="page-image">
      <div className="source-bar"><Button small disabled={n === 0} onClick={() => setN(n - 1)}>Previous</Button><span>Page {n + 1} of {source.pageCount} in the file</span><Button small disabled={n >= source.pageCount - 1} onClick={() => setN(n + 1)}>Next</Button></div>
      {state === 'loading' && <p className="hint">Drawing the page…</p>}
      {state === 'failed' && <p className="notice notice-error">The page could not be drawn. The original file may be missing.</p>}
      <canvas ref={canvas} role="img" aria-label={`Image of page ${n + 1}`} hidden={state === 'failed'} />
    </div>
  );
}
