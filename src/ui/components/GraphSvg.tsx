import { useId, type ReactNode } from 'react';
import type { ID } from '../../domain/types';
import type { GraphLayout } from '../../analysis/genealogy';
import { relationTerm, statusLabel, type RelationFamily } from '../../domain/vocab';
import { authorsShort, claimHolder } from '../../domain/citation';
import { truncate } from '../../domain/util';
import { cx, shortYear } from './basics';

export interface Selection { kind: 'claim' | 'relation'; id: ID }

let pen: CanvasRenderingContext2D | null | undefined;
/** Width in the app's font or in Arial, whichever is larger: an exported file may be opened without the font. */
function widthOf(text: string): number {
  pen ??= document.createElement('canvas').getContext('2d');
  if (!pen) return text.length * 6.6;
  return Math.max(...["12.4px 'Hanken Grotesk'", '12.9px Arial, sans-serif'].map((font) => { pen!.font = font; return pen!.measureText(text).width; }));
}

/** Breaks text into lines; SVG has no wrapping of its own. */
function wrap(text: string, room: number, lines: number): string[] {
  const out: string[] = [];
  let cur = '';
  for (const w of text.split(' ')) {
    if (cur && widthOf(`${cur} ${w}`) > room) { out.push(cur); cur = w; } else cur = cur ? `${cur} ${w}` : w;
    if (out.length === lines) break;
  }
  if (out.length < lines && cur) out.push(cur);
  const used = out.join(' ');
  if (used.length < text.length && out.length) {
    let last = out[out.length - 1]!;
    while (last.includes(' ') && widthOf(`${last}…`) > room) last = last.slice(0, last.lastIndexOf(' '));
    out[out.length - 1] = `${last.replace(/[,;:]$/, '')}…`;
  }
  return out;
}

const FAMILIES: RelationFamily[] = ['support', 'opposition', 'revision', 'influence', 'similarity'];

/** The genealogy itself. Used on screen and, without interaction, for export. */
export function GraphContent({ layout, selection, onSelect, transform }: { layout: GraphLayout; selection?: Selection | null; onSelect?: (s: Selection) => void; transform?: string }): ReactNode {
  const uid = useId().replace(/[^a-z0-9]/gi, '');
  const touched = new Set<ID>();
  if (selection) for (const { relation: r } of layout.edges) if (selection.id === r.id || selection.id === r.from || selection.id === r.to) { touched.add(r.id); touched.add(r.from); touched.add(r.to); }
  if (selection) touched.add(selection.id);
  const dim = (id: ID) => !!selection && !touched.has(id);
  const press = (s: Selection) => ({
    role: 'button', tabIndex: 0, onClick: () => onSelect?.(s),
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect?.(s); } },
  });
  return (
    <>
      <defs>{FAMILIES.map((f) => <marker key={f} id={`${uid}${f}`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 .6 7.4 4 0 7.4z" className={`arrow arrow-${f}`} /></marker>)}</defs>
      <g data-viewport transform={transform}>
        {layout.columns.map((c) => (
          <g key={c.pub.id} className="g-col">
            <line x1={c.x} x2={c.x + c.size} y1={c.y + 38} y2={c.y + 38} />
            <text x={c.x} y={c.y + 13} className="g-year">{shortYear(c.pub)}</text>
            <text x={c.x} y={c.y + 30} className="g-author">{authorsShort(c.pub)}</text>
          </g>
        ))}
        {layout.edges.map(({ relation: r, path }) => {
          const t = relationTerm(r.type);
          return (
            <g key={r.id} className={cx('g-edge', `rel-${t.family}`, `rel-${r.basis}`, dim(r.id) && 'g-dim', selection?.id === r.id && 'g-on')}
              {...(onSelect ? press({ kind: 'relation', id: r.id }) : {})} aria-label={onSelect ? `${t.label}, ${r.basis}` : undefined}>
              {onSelect && <path d={path} className="g-hit" data-ui />}
              <path d={path} className="g-line" markerEnd={t.family === 'similarity' ? undefined : `url(#${uid}${t.family})`} />
            </g>
          );
        })}
        {layout.nodes.map(({ claim: c, pub, x, y, w, h }) => {
          const reported = c.attributedTo ? claimHolder(c, pub) : '';
          const lines = wrap(c.normalized, w - 20, reported ? 3 : 4);
          return (
            <g key={c.id} className={cx('g-node', dim(c.id) && 'g-dim', selection?.id === c.id && 'g-on')} transform={`translate(${x},${y})`}
              {...(onSelect ? press({ kind: 'claim', id: c.id }) : {})} aria-label={onSelect ? `${reported ? `${reported}, as reported: ` : ''}${c.normalized} ${claimHolder(c, pub)}. ${statusLabel(c.status)}` : undefined}>
              <rect width={w} height={h} rx="1" />
              {reported && <text x="10" y="17" className="g-reported">{truncate(reported, 30)}, as reported{' '}</text>}
              {lines.map((l, i) => <text key={i} x="10" y={(reported ? 33 : 20) + i * 15.5} className="g-text">{l}{' '}</text>)}
              <g className={`g-status mark-${c.status}`} transform={`translate(${w - 14},${h - 14})`}>
                <circle cx="4" cy="4" r="3.6" className="mark-ring" />
                {c.status === 'located' && <path d="M4 .4a3.6 3.6 0 0 0 0 7.2z" className="mark-fill" />}
                {c.status === 'verified' && <circle cx="4" cy="4" r="3.6" className="mark-fill" />}
                {c.status === 'disputed' && <path d="M1.4 6.6 6.6 1.4" className="mark-ring" />}
              </g>
            </g>
          );
        })}
      </g>
    </>
  );
}
