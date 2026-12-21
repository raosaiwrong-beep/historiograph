import { useState } from 'react';
import type { Publication } from '../../domain/types';
import { PUBLICATION_TYPES } from '../../domain/vocab';
import { formatPeople, makeCiteKey, parsePeople } from '../../domain/citation';
import { formatYear, parseYear } from '../../domain/dates';
import { newId, now } from '../../domain/util';
import { cleanDoi } from '../../importers/bibtex';
import { findDuplicate } from '../../importers';
import { useAct, useData, useStore } from '../state';
import { Button, Dialog, Field, Select, TagInput } from './basics';

export function PublicationEditor({ publication: p, onClose, onSaved }: { publication?: Publication; onClose: () => void; onSaved?: (p: Publication) => void }) {
  const data = useData();
  const store = useStore();
  const act = useAct();
  const [f, setF] = useState({
    type: p?.type ?? ('book' as Publication['type']), title: p?.title ?? '', authors: formatPeople(p?.authors ?? []), editors: formatPeople(p?.editors ?? []), translators: formatPeople(p?.translators ?? []),
    year: p ? (p.yearLabel ?? (p.year === null ? '' : formatYear(p.year))) : '', editionYear: p?.editionYear ? String(p.editionYear) : '', edition: p?.edition ?? '', containerTitle: p?.containerTitle ?? '',
    volume: p?.volume ?? '', issue: p?.issue ?? '', pages: p?.pages ?? '', place: p?.place ?? '', publisher: p?.publisher ?? '', doi: p?.doi ?? '', isbn: p?.isbn ?? '', url: p?.url ?? '',
    language: p?.language ?? '', originalLanguage: p?.originalLanguage ?? '', discipline: p?.discipline ?? data.project.discipline, tags: p?.tags ?? [], notes: p?.notes ?? '',
  });
  const [tried, setTried] = useState(false);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));
  const year = f.year.trim() ? (p?.yearLabel && f.year === p.yearLabel ? p.year : parseYear(f.year)) : null;
  const errors = {
    title: f.title.trim() ? '' : 'A title is needed.',
    year: f.year.trim() && year === null ? 'Enter a year, such as 1882 or c. 430 BCE.' : '',
    doi: f.doi.trim() && !cleanDoi(f.doi) ? 'A DOI begins with “10.” and contains a slash.' : '',
  };
  const twin = !p && f.title.trim() ? findDuplicate({ title: f.title, year, doi: cleanDoi(f.doi), type: f.type, authors: [], tags: [], recordSource: 'manual' }, data.publications) : undefined;

  const save = async () => {
    setTried(true);
    if (Object.values(errors).some(Boolean)) return;
    const t = now();
    const text = (s: string) => s.trim() || undefined;
    const people = (s: string) => { const l = parsePeople(s); return l.length ? l : undefined; };
    const plainYear = year !== null && (f.year.trim() === formatYear(year) || f.year.trim() === String(year));
    const value: Publication = {
      ...(p ?? { id: newId('b'), projectId: data.project.id, recordSource: 'manual' as const, createdAt: t }),
      type: f.type, title: f.title.trim(), authors: parsePeople(f.authors), editors: people(f.editors), translators: people(f.translators), year, yearLabel: plainYear ? undefined : text(f.year),
      editionYear: f.editionYear.trim() ? parseYear(f.editionYear) : undefined, edition: text(f.edition), containerTitle: text(f.containerTitle), volume: text(f.volume), issue: text(f.issue), pages: text(f.pages),
      place: text(f.place), publisher: text(f.publisher), doi: cleanDoi(f.doi) || undefined, isbn: text(f.isbn), url: /^https?:\/\//i.test(f.url.trim()) ? f.url.trim() : undefined,
      language: text(f.language), originalLanguage: text(f.originalLanguage), discipline: text(f.discipline), tags: f.tags, notes: text(f.notes), incomplete: undefined, updatedAt: t,
    };
    value.citeKey ||= makeCiteKey(value);
    if (await act(() => store.put('publications', value), p ? 'Publication updated.' : 'Publication added.')) { onSaved?.(value); onClose(); }
  };
  const text = (k: 'edition' | 'editionYear' | 'containerTitle' | 'volume' | 'issue' | 'pages' | 'place' | 'publisher' | 'isbn' | 'url' | 'language' | 'originalLanguage' | 'discipline' | 'editors' | 'translators', label: string, hint?: string, wide?: boolean) =>
    <Field label={label} hint={hint} wide={wide}>{(x) => <input {...x} value={f[k]} onChange={(e) => set(k, e.target.value)} />}</Field>;
  const inside = f.type === 'chapter' || f.type === 'article';

  return (
    <Dialog wide title={p ? 'Edit publication' : 'Add a publication'} onClose={onClose} onSubmit={() => void save()}
      footer={<><Button onClick={onClose}>Cancel</Button><Button type="submit" kind="primary">{p ? 'Save changes' : 'Add publication'}</Button></>}>
      <div className="form">
        <Field label="Type">{(x) => <Select {...x} value={f.type} onChange={(v) => set('type', v)} options={PUBLICATION_TYPES} />}</Field>
        <Field label="Date the argument was made" error={tried ? errors.year : ''} hint="Year of the original, such as 1848 or c. 430 BCE. The timeline uses it.">{(x) => <input {...x} value={f.year} onChange={(e) => set('year', e.target.value)} />}</Field>
        <Field label="Title" wide error={tried ? errors.title : ''} hint={twin ? `Already in the library: ${twin.title}` : undefined}>{(x) => <input {...x} value={f.title} onChange={(e) => set('title', e.target.value)} />}</Field>
        <Field label="Authors" wide hint="Family name first. Separate names with semicolons: Grote, George; Benn, Alfred William">{(x) => <input {...x} value={f.authors} onChange={(e) => set('authors', e.target.value)} />}</Field>
        {inside && text('containerTitle', f.type === 'article' ? 'Journal' : 'Published in', undefined, true)}
        {text('editors', 'Editors')}{text('translators', 'Translators')}
        {text('editionYear', 'Year of the edition consulted', 'If different from the date above.')}{text('edition', 'Edition')}
        {text('volume', 'Volume')}{f.type === 'article' ? text('issue', 'Issue') : null}{inside && text('pages', 'Pages')}
        {f.type !== 'article' && <>{text('place', 'Place')}{text('publisher', 'Publisher')}</>}
        <Field label="DOI" error={tried ? errors.doi : ''}>{(x) => <input {...x} value={f.doi} onChange={(e) => set('doi', e.target.value)} />}</Field>
        {text('isbn', 'ISBN')}{text('url', 'Web address')}{text('discipline', 'Discipline')}{text('language', 'Language of the text used')}{text('originalLanguage', 'Original language')}
        <Field label="Tags" wide hint="Press Enter after each one.">{(x) => <TagInput {...x} value={f.tags} onChange={(v) => set('tags', v)} suggestions={[...new Set(data.publications.flatMap((q) => q.tags))]} />}</Field>
        <Field label="Notes" wide>{(x) => <textarea {...x} rows={3} value={f.notes} onChange={(e) => set('notes', e.target.value)} />}</Field>
      </div>
    </Dialog>
  );
}
