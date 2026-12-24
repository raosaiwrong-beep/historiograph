import { useState } from 'react';
import { endsOf, traceAnswer, traceMarkdown, traceRows, TRACE_HEAD, TRACE_LABEL, type TraceNode } from '../../analysis/trace';
import { toCsv } from '../../export/csv';
import { saveFile } from '../../export/download';
import { plural } from '../../domain/util';
import { useData, useMessages } from '../state';
import { go, href } from '../router';
import { Button, Empty, PageHeader, Switch, useCopy } from '../components/basics';

/** `id` is the case and the answer, joined by a full stop. */
export function Trace({ id }: { id?: string }) {
  const data = useData();
  const { notify, fail } = useMessages();
  const [copied, copy] = useCopy();
  const [show, setShow] = useState<'all' | 'open'>('all');
  const [caseId, answerId] = (id ?? '').split('.');
  const c = data.cases.find((x) => x.id === caseId) ?? (id ? undefined : data.cases[0]), h = c?.hypotheses.find((x) => x.id === answerId) ?? c?.hypotheses[0];
  if (!c || !h) return <div className="view"><Empty title={id ? 'This case no longer exists' : 'Nothing to trace yet'} actions={<a className="btn" href={href('cases')}>Case studies</a>}>A conclusion can be traced once a case has an answer with evidence or an argument.</Empty></div>;
  const root = traceAnswer(data, c, h), ends = endsOf(root);
  const file = (ext: string, text: string, mime: string) => { saveFile(`trace-${h.label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50)}.${ext}`, text, mime).then((m) => notify(m), fail); };
  const leads = (n: TraceNode): boolean => n.kind === 'missing' || n.children.some(leads);
  const list = show === 'open' ? root.children.filter(leads) : root.children;
  return (
    <div className="view">
      <PageHeader back={{ href: href('cases', c.id), label: c.title }} title="Trace a conclusion" lead="From an answer down to the passages, pages and searches on which it rests." actions={<><Button onClick={() => file('md', traceMarkdown(data, c, h), 'text/markdown')}>Download Markdown</Button><Button onClick={() => file('csv', toCsv(TRACE_HEAD, traceRows(data, c, h)), 'text/csv')}>CSV</Button><Button kind="quiet" onClick={() => void copy('trace', traceMarkdown(data, c, h))}>{copied === 'trace' ? 'Copied' : 'Copy'}</Button></>} />
      <div className="filters filters-row"><select aria-label="Answer to trace" value={`${c.id}.${h.id}`} onChange={(e) => go('trace', e.target.value)}>{data.cases.map((x) => <optgroup key={x.id} label={x.title}>{x.hypotheses.map((y) => <option key={y.id} value={`${x.id}.${y.id}`}>{y.label}</option>)}</optgroup>)}</select>
        {ends.missing.length > 0 && <Switch label="Branches" value={show} onChange={setShow} options={[{ value: 'all', label: 'All branches' }, { value: 'open', label: 'Open ends only' }]} />}</div>
      <h2>{h.label}</h2><p>{h.summary}</p>
      <p role="status">Ends in {[ends.passages && plural(ends.passages, 'passage or source', 'passages and sources'), ends.pages && plural(ends.pages, 'page reference'), ends.searches && plural(ends.searches, 'search or procedure', 'searches and procedures')].filter(Boolean).join(', ') || 'nothing that can be looked up'}. {ends.missing.length ? `${plural(ends.missing.length, 'branch', 'branches')} ${ends.missing.length === 1 ? 'ends' : 'end'} in something that no reference shows.` : 'Every branch ends in something that can be looked up.'}</p>
      {!h.argument && <p className="hint">No argument has been written out for this answer, so its evidence is listed as it stands in the case.</p>}
      <ul className="trace">{list.map((n, i) => <Branch key={i} n={n} />)}</ul>
    </div>
  );
}

function Branch({ n }: { n: TraceNode }) {
  const label = <span className="trace-kind">{TRACE_LABEL[n.kind]}{n.grade && <span className="dim"> {n.grade.toLowerCase()}</span>}</span>;
  const text = n.link && !['evidence', 'answer'].includes(n.kind) ? <a href={href(n.link.view, n.link.id)}>{n.text}</a> : n.text;
  const out = n.url && /^https?:/.test(n.url) ? <> <a className="trace-out" href={n.url} target="_blank" rel="noreferrer" aria-label={`Open at the source: ${n.text.slice(0, 60)}`}>open</a></> : null;
  return <li className={`trace-${n.kind}`}>{n.children.length ? <details open={n.kind === 'step' || n.kind === 'evidence'}><summary>{label}<span>{n.text}</span></summary>{n.link && ['foundation', 'finding'].includes(n.kind) && <p className="trace-open"><a href={href(n.link.view, n.link.id)}>Open this {n.kind}</a></p>}<ul>{n.children.map((x, i) => <Branch key={i} n={x} />)}</ul></details> : <p>{label}<span>{text}{out}</span></p>}</li>;
}
