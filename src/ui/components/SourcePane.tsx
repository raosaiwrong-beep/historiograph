import { useEffect, useMemo, useRef, useState } from 'react';
import type { SourceMeta, SourcePage } from '../../domain/types';
import { Button, cx } from './basics';

export interface Highlight { id: string; start: number; end: number; kind: 'claim' | 'annotation' | 'candidate' }
export interface PickedText { start: number; end: number; pageIndex: number }

interface Props {
  meta: SourceMeta;
  pages: SourcePage[];
  highlights?: Highlight[];
  activeId?: string;
  /** Called when the reader selects words and chooses an action. */
  actions?: { label: string; run: (p: PickedText) => void }[];
}

/**
 * The source text, divided as in the file. Offsets in the DOM map back to offsets
 * in the stored text, so a selection yields the exact source wording.
 */
export function SourcePane({ meta, pages, highlights = [], activeId, actions }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<(PickedText & { x: number; y: number }) | null>(null);
  const bases = useMemo(() => { let b = 0; return pages.map((p) => { const v = b; b += p.text.length + 2; return v; }); }, [pages]);

  useEffect(() => {
    const el = root.current;
    if (!el || !activeId) return;
    let live = true;
    const show = () => {
      const target = live && el.querySelector<HTMLElement>(`[data-h~="${CSS.escape(activeId)}"]`);
      if (!target) return;
      // Scroll only the pane, never the page around it.
      const box = el.getBoundingClientRect(), t = target.getBoundingClientRect();
      el.scrollTop += t.top - box.top - Math.min(140, el.clientHeight * 0.25);
    };
    // Sections off screen have estimated heights and the serif may still be loading,
    // so the position is corrected once both have settled, unless the reader has moved.
    const stop = () => { live = false; };
    show();
    const frame = requestAnimationFrame(() => { show(); void document.fonts?.ready.then(() => requestAnimationFrame(show)); });
    el.addEventListener('wheel', stop, { passive: true }); el.addEventListener('pointerdown', stop); el.addEventListener('keydown', stop);
    return () => { stop(); cancelAnimationFrame(frame); el.removeEventListener('wheel', stop); el.removeEventListener('pointerdown', stop); el.removeEventListener('keydown', stop); };
  }, [activeId, pages, meta.id]);

  useEffect(() => {
    if (!actions) return;
    const read = () => {
      const sel = window.getSelection();
      const el = root.current;
      if (!sel || sel.isCollapsed || !el || !sel.rangeCount) { setPicked(null); return; }
      const range = sel.getRangeAt(0);
      if (!el.contains(range.commonAncestorContainer)) { setPicked(null); return; }
      const a = offsetOf(range.startContainer, range.startOffset, 'start'), b = offsetOf(range.endContainer, range.endOffset, 'end');
      if (a === null || b === null || b - a < 3) { setPicked(null); return; }
      const r = range.getBoundingClientRect(), box = el.getBoundingClientRect();
      let pageIndex = 0;
      bases.forEach((base, i) => { if (a >= base) pageIndex = i; });
      setPicked({ start: a, end: b, pageIndex, x: Math.min(Math.max(8, r.left - box.left), box.width - 220), y: r.bottom - box.top + el.scrollTop + 8 });
    };
    document.addEventListener('selectionchange', read);
    // A passage may already be selected when the text becomes ready.
    if (window.getSelection()?.isCollapsed === false) read();
    return () => document.removeEventListener('selectionchange', read);
  }, [actions, bases]);

  const jump = (i: number) => {
    const el = root.current, t = el?.querySelector<HTMLElement>(`[data-page="${i}"]`);
    if (!el || !t) return;
    const go = () => { el.scrollTop = t.offsetTop - 8; };
    go(); requestAnimationFrame(() => { go(); requestAnimationFrame(go); });
  };
  const unit = meta.labelKind === 'printed' ? 'Page' : 'Section';

  return (
    <div className="source">
      <div className="source-bar">
        {pages.length > 1 && (
          <label>{unit} <select onChange={(e) => jump(Number(e.target.value))} defaultValue="0">{pages.map((p, i) => <option key={i} value={i}>{p.label}</option>)}</select></label>
        )}
        <span className="hint">{meta.labelKind === 'sequence' ? 'These divisions follow the file. They are not printed page numbers.' : meta.labelKind === 'section' ? 'Printed page numbers are not available for this text.' : 'Page numbers are taken from the file.'}</span>
      </div>
      <div className="source-text" ref={root} tabIndex={0} role="region" aria-label={`Source text: ${meta.name}`}>
        {pages.map((p, i) => <Page key={i} page={p} index={i} base={bases[i]!} highlights={highlights} activeId={activeId} preserve={meta.kind === 'text' || meta.kind === 'markdown'} />)}
        {picked && actions && (
          <div className="pick" style={{ left: picked.x, top: picked.y }}>
            {actions.map((a) => <Button key={a.label} small kind="primary" onPointerDown={(e) => e.preventDefault()} onClick={() => { const { start, end, pageIndex } = picked; setPicked(null); window.getSelection()?.removeAllRanges(); a.run({ start, end, pageIndex }); }}>{a.label}</Button>)}
          </div>
        )}
      </div>
    </div>
  );
}

function offsetOf(node: Node, offset: number, side: 'start' | 'end'): number | null {
  if (node.nodeType === Node.TEXT_NODE) {
    const holder = node.parentElement?.closest<HTMLElement>('[data-start]');
    return holder ? Number(holder.dataset.start) + offset : null;
  }
  // The selection ends at an element boundary: use the nearest text inside it.
  const el = node as Element;
  const own = el.closest<HTMLElement>('[data-start]');
  if (own) return Number(own.dataset.start) + (offset > 0 ? own.textContent!.length : 0);
  const spans = [...(el.closest('.source-text') ?? el).querySelectorAll<HTMLElement>('[data-start]')];
  const at = el.childNodes[offset];
  const span = side === 'start'
    ? spans.find((s) => (at ? at.contains(s) || !!(at.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING) : !!(el.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING)))
    : [...spans].reverse().find((s) => (at ? !!(at.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_PRECEDING) : el.contains(s) || !!(el.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_PRECEDING)));
  if (!span) return null;
  return Number(span.dataset.start) + (side === 'end' ? span.textContent!.length : 0);
}

function Page({ page, index, base, highlights, activeId, preserve }: { page: SourcePage; index: number; base: number; highlights: Highlight[]; activeId?: string; preserve: boolean }) {
  const blocks = useMemo(() => {
    const out: { start: number; text: string }[] = [];
    let at = 0;
    for (const part of page.text.split(/(\n{2,})/)) { if (part.trim()) out.push({ start: base + at, text: part }); at += part.length; }
    return out;
  }, [page.text, base]);
  const here = highlights.filter((h) => h.start < base + page.text.length && h.end > base);
  return (
    <section className="leaf" data-page={index}>
      <p className="leaf-label">{page.label}</p>
      {!page.text && <p className="hint">No readable text on this page.</p>}
      {blocks.map((b) => <p key={b.start} className={cx(preserve && 'keep-lines')}>{split(b.text, b.start, here).map((s) => (
        <span key={s.start} data-start={s.start} data-h={s.ids.join(' ') || undefined} className={cx(s.kinds.map((k) => `h-${k}`).join(' '), !!activeId && s.ids.includes(activeId) && 'h-active')}>{s.text}</span>
      ))}</p>)}
    </section>
  );
}

function split(text: string, start: number, hs: Highlight[]) {
  const end = start + text.length;
  const cuts = new Set([start, end]);
  for (const h of hs) { if (h.start > start && h.start < end) cuts.add(h.start); if (h.end > start && h.end < end) cuts.add(h.end); }
  const list = [...cuts].sort((a, b) => a - b);
  return list.slice(0, -1).map((a, i) => {
    const b = list[i + 1]!;
    const on = hs.filter((h) => h.start < b && h.end > a);
    return { start: a, text: text.slice(a - start, b - start), ids: on.map((h) => h.id), kinds: [...new Set(on.map((h) => h.kind))] };
  });
}
