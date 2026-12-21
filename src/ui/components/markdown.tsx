import { Fragment, type ReactNode } from 'react';
import { useIndex } from '../state';
import { claimCitation } from '../../domain/citation';
import { href } from '../router';

/**
 * A deliberately small Markdown subset rendered to React elements, never to raw
 * HTML, so that an imported project cannot run code.
 */
export function Markdown({ text }: { text: string }) {
  const blocks = text.replace(/\r/g, '').split(/\n{2,}/).filter((b) => b.trim());
  return <div className="prose">{blocks.map((b, i) => <Block key={i} text={b.replace(/^\n+/, '')} />)}</div>;
}

function Block({ text }: { text: string }) {
  const lines = text.split('\n');
  const h = /^(#{1,4})\s+(.*)$/.exec(lines[0]!);
  if (h) {
    const rest = lines.slice(1).join('\n');
    const head = h[1]!.length <= 2 ? <h3><Inline text={h[2]!} /></h3> : <h4><Inline text={h[2]!} /></h4>;
    return <>{head}{rest.trim() && <Block text={rest} />}</>;
  }
  if (lines.every((l) => /^\s*[-*]\s+/.test(l) || /^\s{2,}\S/.test(l))) return <ul>{items(lines, /^\s*[-*]\s+/).map((l, i) => <li key={i}><Inline text={l} /></li>)}</ul>;
  if (/^\s*\d+[.)]\s+/.test(lines[0]!)) return <ol>{items(lines, /^\s*\d+[.)]\s+/).map((l, i) => <li key={i}><Inline text={l} /></li>)}</ol>;
  if (lines.every((l) => l.startsWith('>'))) return <blockquote><Inline text={lines.map((l) => l.replace(/^>\s?/, '')).join('\n')} /></blockquote>;
  if (/^(-{3,}|\*{3,})$/.test(text.trim())) return <hr />;
  return <p><Inline text={text} /></p>;
}
const items = (lines: string[], mark: RegExp): string[] => lines.reduce<string[]>((out, l) => { if (mark.test(l) || !out.length) out.push(l.replace(mark, '')); else out[out.length - 1] += ` ${l.trim()}`; return out; }, []);

const TOKEN = /\[\[claim:([a-z0-9]+)\]\]|\*\*(.+?)\*\*|\*(.+?)\*|_(.+?)_(?=\W|$)|`([^`]+)`|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/gi;
export function Inline({ text }: { text: string }): ReactNode {
  const out: ReactNode[] = [];
  let at = 0;
  for (const m of text.matchAll(TOKEN)) {
    if (m.index > at) out.push(text.slice(at, m.index));
    at = m.index + m[0].length;
    if (m[1]) out.push(<ClaimReference key={at} id={m[1]} />);
    else if (m[2]) out.push(<strong key={at}><Inline text={m[2]} /></strong>);
    else if (m[3] || m[4]) out.push(<em key={at}>{m[3] ?? m[4]}</em>);
    else if (m[5]) out.push(<code key={at}>{m[5]}</code>);
    else if (m[6]) out.push(<a key={at} href={m[7]} target="_blank" rel="noopener noreferrer">{m[6]}</a>);
  }
  if (at < text.length) out.push(text.slice(at));
  return out.map((n, i) => <Fragment key={i}>{n}</Fragment>);
}

function ClaimReference({ id }: { id: string }) {
  const { claims, pubs } = useIndex();
  const c = claims.get(id);
  if (!c) return <span className="missing">[reference to a deleted claim]</span>;
  return <a href={href('claims', id)} title={c.normalized}>({claimCitation(c, pubs.get(c.publicationId))})</a>;
}
