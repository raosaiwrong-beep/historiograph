import type { AncientSource, EvidenceKind, NameEntry, SourceRef } from '../../domain/types';
import { evidenceKindLabel } from '../../domain/vocab';
import { formatYear } from '../../domain/dates';
import { linear } from '../../egyptology/signs';
import { useData, useIndex } from '../state';
import { href } from '../router';
import { shortCitation } from '../../domain/citation';

export const Glyphs = ({ children, big }: { children: string; big?: boolean }) => <span className={big ? 'glyphs glyphs-big' : 'glyphs'} lang="egy-Egyp">{linear(children)}</span>;
export const Translit = ({ children }: { children: string }) => <span className="translit" lang="egy-Latn">{children}</span>;

/** Says whether something rests on words, on material remains, on laboratory work, or on a scholar's reading. */
export const KindTag = ({ kind }: { kind?: EvidenceKind }) => (kind ? <span className={`kind kind-${kind}`}>{evidenceKindLabel(kind)}</span> : null);

export function dateOf(s: Pick<AncientSource, 'dateLabel' | 'dateNotBefore' | 'dateNotAfter' | 'dynasty' | 'reign'>): string {
  if (s.dateLabel) return s.dateLabel;
  const a = s.dateNotBefore, b = s.dateNotAfter;
  if (a != null && b != null) return a === b ? formatYear(a) : `${formatYear(a)} – ${formatYear(b)}`;
  return [s.dynasty && `Dynasty ${s.dynasty}`, s.reign].filter(Boolean).join(', ');
}

export const passageLabel = (sources: AncientSource[], r: SourceRef): string => {
  const s = sources.find((x) => x.id === r.sourceId);
  const p = r.passageId && s?.passages.find((x) => x.id === r.passageId);
  return s ? (p ? `${s.title}, ${p.label}` : s.title) : 'Deleted source';
};

export function Cite({ publicationId, locator }: { publicationId?: string; locator?: string }) {
  const { pubs } = useIndex();
  const p = publicationId ? pubs.get(publicationId) : undefined;
  if (!p) return locator ? <span className="dim">{locator}</span> : null;
  return <a href={href('library', p.id)}>{shortCitation(p)}{locator ? `, ${locator}` : ''}</a>;
}

export function PublicationSelect({ value, onChange, ...rest }: { value?: string; onChange: (id?: string) => void; id?: string; 'aria-label'?: string; 'aria-describedby'?: string }) {
  const data = useData();
  return <select {...rest} value={value ?? ''} onChange={(e) => onChange(e.target.value || undefined)}><option value="">No publication</option>{[...data.publications].sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999)).map((x) => <option key={x.id} value={x.id}>{shortCitation(x)}: {x.title}</option>)}</select>;
}

/** Adds and removes links to records that already exist. */
export function LinkList({ label, items, options, onAdd, onRemove }: { label: string; items: { key: string; text: string }[]; options: { value: string; label: string }[]; onAdd: (v: string) => void; onRemove: (key: string) => void }) {
  return (
    <div className="linklist">
      {items.length > 0 && <div className="tags">{items.map((i) => <span key={i.key} className="tag">{i.text}<button type="button" aria-label={`Remove ${i.text}`} onClick={() => onRemove(i.key)}>×</button></span>)}</div>}
      <select aria-label={label} value="" onChange={(e) => { if (e.target.value) onAdd(e.target.value); }}><option value="">{label}…</option>{options.filter((o) => !items.some((i) => i.key === o.value)).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
    </div>
  );
}

export const sourceLinks = (ids: AncientSource['ids']): { label: string; url: string }[] => [
  ...(ids.tm ? [{ label: `Trismegistos ${ids.tm}`, url: `https://www.trismegistos.org/text/${encodeURIComponent(ids.tm)}` }] : []),
  ...(ids.tla ? [{ label: 'Thesaurus Linguae Aegyptiae', url: `https://thesaurus-linguae-aegyptiae.de/text/${encodeURIComponent(ids.tla)}` }] : []),
  ...(ids.oraec ? [{ label: `ORAEC ${ids.oraec.replace('oraec', '')}`, url: `https://github.com/oraec/corpus_raw_data/blob/main/${encodeURIComponent(ids.oraec)}.json` }] : []),
  ...(ids.topbib ? [{ label: `Topographical Bibliography ${ids.topbib}`, url: 'https://topbib.griffith.ox.ac.uk/' }] : []),
  ...(ids.url && /^https?:\/\//i.test(ids.url) ? [{ label: new URL(ids.url).hostname.replace(/^www\./, ''), url: ids.url }] : []),
];
export const nameLinks = (ids: NameEntry['ids']): { label: string; url: string }[] => [
  ...(ids.tla ? [{ label: `Thesaurus Linguae Aegyptiae, lemma ${ids.tla}`, url: `https://thesaurus-linguae-aegyptiae.de/lemma/${encodeURIComponent(ids.tla)}` }] : []),
  ...(ids.tm ? [{ label: `Trismegistos ${ids.tm}`, url: `https://www.trismegistos.org/ref/${encodeURIComponent(ids.tm)}` }] : []),
  ...(ids.url && /^https?:\/\//i.test(ids.url) ? [{ label: new URL(ids.url).hostname.replace(/^www\./, ''), url: ids.url }] : []),
];
export const OutLinks = ({ links }: { links: { label: string; url: string }[] }) => <>{links.map((l, i) => <span key={l.url + l.label}>{i > 0 && ', '}<a href={l.url} target="_blank" rel="noreferrer">{l.label}</a></span>)}</>;
