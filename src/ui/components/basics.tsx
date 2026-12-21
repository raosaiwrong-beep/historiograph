import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type FormEvent, type ReactNode } from 'react';
import type { Claim, Origin, Publication, Relation, VerificationStatus } from '../../domain/types';
import { claimCitation, claimHolder } from '../../domain/citation';
import { publicationYearLabel } from '../../domain/dates';
import { isMachine, ORIGIN_LABEL, relationTerm, statusLabel, STATUSES } from '../../domain/vocab';
import { fold, matchesQuery, truncate } from '../../domain/util';
import { useData, useIndex } from '../state';
import { href } from '../router';

export const cx = (...parts: (string | false | null | undefined)[]): string => parts.filter(Boolean).join(' ');

export function Button({ kind = 'plain', small, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: 'plain' | 'primary' | 'quiet' | 'danger'; small?: boolean }) {
  return <button type="button" {...rest} className={cx('btn', kind !== 'plain' && `btn-${kind}`, small && 'btn-small', className)} />;
}

export function PageHeader({ title, lead, actions, back }: { title: ReactNode; lead?: ReactNode; actions?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <header className="page-head">
      <div className="page-head-text">
        {back && <a className="back" href={back.href}>← {back.label}</a>}
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
      </div>
      {actions && <div className="actions">{actions}</div>}
    </header>
  );
}

/** A titled band with the heading hanging in the margin. */
export function Section({ title, aside, children, className }: { title: ReactNode; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cx('sec', className)}>
      <div className="sec-head"><h2>{title}</h2>{aside && <div className="sec-aside">{aside}</div>}</div>
      <div className="sec-body">{children}</div>
    </section>
  );
}

export function Field({ label, hint, error, children, wide }: { label: string; hint?: ReactNode; error?: string; children: (props: { id: string; 'aria-describedby'?: string; 'aria-invalid'?: true }) => ReactNode; wide?: boolean }) {
  const id = useId();
  const described = hint || error ? `${id}-d` : undefined;
  return (
    <div className={cx('field', wide && 'field-wide')}>
      <label htmlFor={id}>{label}</label>
      {children({ id, 'aria-describedby': described, ...(error ? { 'aria-invalid': true as const } : {}) })}
      {(hint || error) && <p id={described} className={cx('hint', error && 'hint-error')}>{error || hint}</p>}
    </div>
  );
}

export function Select<T extends string>({ value, onChange, options, ...rest }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; id?: string; 'aria-label'?: string; 'aria-describedby'?: string; className?: string }) {
  return (
    <select {...rest} value={value} onChange={(e) => onChange(e.target.value as T)}>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

/** Switches between views of the same material. */
export function Switch<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; label: string }) {
  return (
    <div className="switch" role="group" aria-label={label}>
      {options.map((o) => <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}>{o.label}</button>)}
    </div>
  );
}

export function Dialog({ title, onClose, onSubmit, children, footer, wide }: { title: string; onClose: () => void; onSubmit?: () => void; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current!;
    if (!d.open) d.showModal();
    return () => { if (d.open) d.close(); };
  }, []);
  const submit = (e: FormEvent) => { e.preventDefault(); onSubmit?.(); };
  return (
    <dialog ref={ref} className={cx('dialog', wide && 'dialog-wide')} aria-labelledby={titleId} onCancel={(e) => { if (e.target !== ref.current) return; e.preventDefault(); onClose(); }}>
      <form onSubmit={submit} noValidate>
        <header><h2 id={titleId}>{title}</h2><Button kind="quiet" onClick={onClose}>Close</Button></header>
        <div className="dialog-body">{children}</div>
        {footer && <footer>{footer}</footer>}
      </form>
    </dialog>
  );
}

export function Confirm({ title, children, action, onConfirm, onClose }: { title: string; children: ReactNode; action: string; onConfirm: () => void; onClose: () => void }) {
  return <Dialog title={title} onClose={onClose} onSubmit={onConfirm} footer={<><Button onClick={onClose}>Cancel</Button><Button type="submit" kind="danger">{action}</Button></>}>{children}</Dialog>;
}

export function Empty({ title, children, actions }: { title: string; children?: ReactNode; actions?: ReactNode }) {
  return <div className="empty"><p className="empty-title">{title}</p>{children && <div className="empty-text">{children}</div>}{actions && <div className="actions">{actions}</div>}</div>;
}

// ---- Scholarly marks ------------------------------------------------------

/** Status is drawn as a filling circle, so that it reads without colour. */
export function StatusMark({ status }: { status: VerificationStatus }) {
  return (
    <svg className={cx('mark', `mark-${status}`)} viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
      <circle cx="6" cy="6" r="4.75" className="mark-ring" />
      {status === 'located' && <path d="M6 1.25a4.75 4.75 0 0 0 0 9.5z" className="mark-fill" />}
      {status === 'verified' && <circle cx="6" cy="6" r="4.75" className="mark-fill" />}
      {status === 'disputed' && <path d="M2.6 9.4 9.4 2.6" className="mark-ring" />}
    </svg>
  );
}
export const StatusTag = ({ status }: { status: VerificationStatus }) => (
  <span className="status" title={STATUSES.find((s) => s.value === status)?.description}><StatusMark status={status} />{statusLabel(status)}</span>
);

export const OriginTag = ({ origin, always }: { origin: Origin; always?: boolean }) =>
  isMachine(origin) ? <span className="machine">{ORIGIN_LABEL[origin]}</span> : always ? <span className="origin">{ORIGIN_LABEL[origin]}</span> : null;

export function Quote({ children, cite, size }: { children: ReactNode; cite?: ReactNode; size?: 'small' }) {
  return <figure className={cx('quote', size === 'small' && 'quote-small')}><blockquote>{children}</blockquote>{cite && <figcaption>{cite}</figcaption>}</figure>;
}

/** The line drawn beside a relation; matches the graph. */
export function RelationMark({ relation }: { relation: Pick<Relation, 'type' | 'basis'> }) {
  const f = relationTerm(relation.type).family;
  return <svg className={`rel rel-${f} rel-${relation.basis}`} viewBox="0 0 28 8" width="28" height="8" aria-hidden="true"><path d="M1 4h26" /></svg>;
}

export function ClaimLine({ claim, pub, active, hrefTo, note }: { claim: Claim; pub?: Publication; active?: boolean; hrefTo?: string; note?: ReactNode }) {
  return (
    <a className="claim-line" href={hrefTo ?? href('claims', claim.id)} aria-current={active ? 'true' : undefined}>
      <span className="yr">{pub ? shortYear(pub) : ''}</span>
      <span className="claim-line-text">
        <span className="claim-line-main">{claim.normalized}</span>
        <span className="meta"><span>{claimHolder(claim, pub)}</span><StatusTag status={claim.status} />{note}</span>
      </span>
    </a>
  );
}
export const shortYear = (p: Publication): string => publicationYearLabel(p).replace(/^written /, '').replace(/ \(.*\)$/, '').replace(/^3rd century/, '3rd c.');

export function CiteLink({ claim, short }: { claim: Claim; short?: boolean }) {
  const { pubs } = useIndex();
  const pub = pubs.get(claim.publicationId);
  return <a href={href('claims', claim.id)}>{short ? `${claimHolder(claim, pub)}${pub ? `, ${shortYear(pub)}` : ''}` : claimCitation(claim, pub)}</a>;
}

// ---- Inputs ---------------------------------------------------------------

export function TagInput({ value, onChange, suggestions, id, placeholder, ...rest }: { value: string[]; onChange: (v: string[]) => void; suggestions: string[]; id?: string; placeholder?: string; 'aria-describedby'?: string }) {
  const [text, setText] = useState('');
  const list = useId();
  const add = (raw: string) => {
    const name = raw.trim().replace(/,$/, '').trim();
    if (name && !value.some((v) => fold(v) === fold(name))) onChange([...value, suggestions.find((s) => fold(s) === fold(name)) ?? name]);
    setText('');
  };
  return (
    <div className="tags">
      {value.map((v) => <span key={v} className="tag">{v}<button type="button" aria-label={`Remove ${v}`} onClick={() => onChange(value.filter((x) => x !== v))}>×</button></span>)}
      <input id={id} {...rest} list={list} value={text} placeholder={placeholder} onBlur={() => text && add(text)}
        onChange={(e) => { const t = e.target.value; if (suggestions.includes(t) || t.endsWith(',')) add(t); else setText(t); }}
        onKeyDown={(e) => { if (e.key === 'Enter' && text) { e.preventDefault(); add(text); } else if (e.key === 'Backspace' && !text && value.length) onChange(value.slice(0, -1)); }} />
      <datalist id={list}>{suggestions.filter((s) => !value.includes(s)).map((s) => <option key={s} value={s} />)}</datalist>
    </div>
  );
}

export function ClaimPicker({ label, value, onChange, exclude }: { label: string; value: string; onChange: (id: string) => void; exclude?: string }) {
  const { claims } = useData();
  const { pubs, claims: index } = useIndex();
  const [query, setQuery] = useState('');
  const chosen = index.get(value);
  if (chosen) {
    const pub = pubs.get(chosen.publicationId);
    return (
      <div className="field field-wide"><span className="label">{label}</span>
        <div className="picked"><div><strong>{chosen.normalized}</strong><span className="meta">{claimCitation(chosen, pub)}</span></div><Button small onClick={() => onChange('')} aria-label={`Change: ${label}`}>Change</Button></div>
      </div>
    );
  }
  const hits = claims.filter((c) => c.id !== exclude && matchesQuery(query, c.normalized, c.quotation, claimHolder(c, pubs.get(c.publicationId)), pubs.get(c.publicationId)?.title))
    .sort((a, b) => (pubs.get(a.publicationId)?.year ?? 9999) - (pubs.get(b.publicationId)?.year ?? 9999));
  return (
    <Field label={label} wide hint={hits.length > 40 ? `${hits.length} claims match. Type to narrow the list.` : undefined}>
      {(p) => (
        <div className="picker">
          <input {...p} type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by author, wording or title" />
          <ul>{hits.slice(0, 40).map((c) => <li key={c.id}><button type="button" onClick={() => onChange(c.id)}><span>{truncate(c.normalized, 130)}</span><span className="meta">{claimHolder(c, pubs.get(c.publicationId))}{pubs.get(c.publicationId) ? `, ${shortYear(pubs.get(c.publicationId)!)}` : ''}</span></button></li>)}
            {!hits.length && <li className="none">No claim matches.</li>}</ul>
        </div>
      )}
    </Field>
  );
}

export function useCopy(): [string | null, (key: string, text: string) => Promise<void>] {
  const [done, setDone] = useState<string | null>(null);
  return [done, async (key, text) => {
    try { await navigator.clipboard.writeText(text); }
    catch {
      const area = document.createElement('textarea');
      area.value = text; area.style.position = 'fixed'; area.style.opacity = '0';
      (document.querySelector('dialog[open]') ?? document.body).append(area);
      area.select(); document.execCommand('copy'); area.remove();
    }
    setDone(key);
    window.setTimeout(() => setDone((d) => (d === key ? null : d)), 2000);
  }];
}
