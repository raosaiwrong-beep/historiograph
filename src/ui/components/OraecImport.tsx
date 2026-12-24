import { useMemo, useRef, useState } from 'react';
import { fetchOraec, loadCatalogue, nameFromOraec, oraecId, readOraec, searchCatalogue, type CatalogueEntry, type OraecRecord } from '../../importers/oraec';
import { nameKindLabel } from '../../domain/vocab';
import { plural } from '../../domain/util';
import { useAct, useData, useMessages, useStore } from '../state';
import { go } from '../router';
import type { Change } from '../../storage/store';
import { Button, Dialog, Field } from './basics';
import { Glyphs, Translit } from './ancient';

export function OraecImport({ onClose, initial = '' }: { onClose: () => void; initial?: string }) {
  const data = useData();
  const store = useStore();
  const act = useAct();
  const { fail } = useMessages();
  const [id, setId] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [rec, setRec] = useState<OraecRecord | null>(null);
  const [chosen, setChosen] = useState<Set<string>>(new Set());
  const [error, setError] = useState('');
  const [catalogue, setCatalogue] = useState<CatalogueEntry[] | null>(null);
  const hits = useMemo(() => (catalogue ? searchCatalogue(catalogue, id) : []), [catalogue, id]);
  const file = useRef<HTMLInputElement>(null);
  const load = async (work: () => Promise<OraecRecord>) => { setBusy(true); setError(''); try { setRec(await work()); setChosen(new Set()); } catch (e) { setError(e instanceof Error ? e.message : String(e)); } setBusy(false); };
  const exists = rec && data.ancientSources.find((s) => s.ids.oraec === rec.source.ids.oraec);
  const openText = (number: string, entry?: CatalogueEntry) => load(async () => { const r = await fetchOraec(number, data.project.id); if (entry) Object.assign(r.source.ids, { tla: entry.tla ?? r.source.ids.tla, tm: entry.tm }); return r; });
  const loadList = async () => { setBusy(true); setError(''); try { setCatalogue(await loadCatalogue()); } catch (e) { setError(e instanceof Error ? e.message : String(e)); } setBusy(false); };
  const isNumber = /^(oraec)?\s*\d+$/i.test(id.trim());
  const save = async () => {
    if (!rec) { if (isNumber) void openText(oraecId(id.replace(/\s/g, '')) ?? id, catalogue?.find((e) => e.id === oraecId(id.replace(/\s/g, '')))); else void loadList(); return; }
    if (exists) return;
    const names = rec.names.filter((n) => chosen.has(n.lemma)).map((n) => { const old = data.names.find((x) => x.ids.tla === n.lemma); return old ? { ...old, sourceIds: [...new Set([...old.sourceIds, rec.source.id])] } : nameFromOraec(n, data.project.id, rec.source.id); });
    const ok = await act(() => store.commit([{ op: 'put', in: 'ancientSources', value: rec.source }, ...names.map((value): Change => ({ op: 'put', in: 'names', value }))]), 'Text imported.');
    if (ok) { onClose(); go('sources', rec.source.id); }
  };
  const first = rec?.source.passages.find((p) => p.signs) ?? rec?.source.passages[0];
  return <Dialog wide title="Import a text from ORAEC" onClose={onClose} onSubmit={() => void save()} footer={<><Button onClick={onClose}>Cancel</Button><Button type="submit" kind="primary" disabled={busy || !!exists || (!rec && (!id.trim() || (!!catalogue && !isNumber)))}>{busy ? 'Reading…' : rec ? 'Import' : isNumber ? 'Open text' : 'Search'}</Button></>}>
    {!rec && <>
      <p>ORAEC holds about 13,000 Egyptian texts from the <cite>Thesaurus Linguae Aegyptiae</cite>, with transliteration, a German translation and, for some texts, hieroglyphs. The texts are licensed CC BY-SA 4.0; their authors are credited in the import.</p>
      <Field label="Title, museum number or ORAEC number" error={error} hint={catalogue ? 'Titles are in German, such as “Beredter Bauer”. A Trismegistos number works as “TM 48496”.' : 'Such as “Ptahhotep”, “pBM EA 10371” or 36. A title search first loads the list of all texts from GitHub, about 2 MB. What you type is searched on this device; only the number of the text you open is sent.'}>{(p) => <input {...p} value={id} onChange={(e) => setId(e.target.value)} />}</Field>
      {catalogue && !isNumber && id.trim().length > 2 && <><p className="count" role="status">{hits.length ? `${hits.length === 40 ? 'First 40' : plural(hits.length, 'text')}` : 'No text matches.'}</p><div className="picker"><ul>{hits.map((h) => <li key={h.id}><button type="button" disabled={busy} onClick={() => void openText(h.id, h)}><span>{h.path.slice(-2).join(', ')}</span><span className="meta">{h.id.replace('oraec', 'ORAEC ')}{h.tm && `, TM ${h.tm}`}, {h.path.slice(0, -2).join(' → ')}</span></button></li>)}</ul></div></>}
      <p><Button kind="quiet" onClick={() => file.current?.click()}>Open an ORAEC file from this computer</Button></p>
      <input ref={file} type="file" accept=".json,application/json" hidden data-testid="oraec-input" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void load(async () => { try { return readOraec(JSON.parse(await f.text()), data.project.id); } catch (x) { if (x instanceof SyntaxError) throw new Error('This file is not valid JSON.'); fail(x); throw x; } }); }} />
    </>}
    {rec && <>
      {exists && <p className="notice notice-error" role="alert">This text is in the project already.</p>}
      <h3>{rec.source.title}</h3>
      <p className="meta"><span>{rec.source.siglum}</span><span>{rec.source.dateLabel}</span><span>{plural(rec.sentences, 'sentence')}</span><span>{rec.withSigns ? `hieroglyphs for ${rec.withSigns}` : 'without hieroglyphs'}</span></p>
      {first && <div className="passage"><h4>{first.label}</h4>{first.signs && <p><Glyphs big>{first.signs}</Glyphs></p>}{first.versions.map((v) => <p key={v.id}>{v.kind === 'transliteration' ? <Translit>{v.text}</Translit> : <span lang="de">{v.text}</span>}</p>)}</div>}
      {rec.names.length > 0 && <fieldset className="checks"><legend>Also add these names</legend><p className="hint">They are recognised from the corpus’s own annotation and keep their dictionary number.</p>{rec.names.slice(0, 24).map((n) => <label key={n.lemma} className="check"><input type="checkbox" checked={chosen.has(n.lemma)} onChange={(e) => { const s = new Set(chosen); if (e.target.checked) s.add(n.lemma); else s.delete(n.lemma); setChosen(s); }} /> <Translit>{n.name}</Translit> <span className="dim">{nameKindLabel(n.kind)}{n.gloss && `, “${n.gloss}”`}, {plural(n.count, 'time')}</span></label>)}</fieldset>}
      <p className="hint">{rec.source.provenance}</p>
    </>}
  </Dialog>;
}
