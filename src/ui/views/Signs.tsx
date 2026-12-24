import { useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES, loadSigns, readCodes, searchSigns, toCodes, tokensToUnicode, type Sign } from '../../egyptology/signs';
import { ALPHABET, DEFAULT_STYLE, fromAscii, toAscii, type TranslitStyle } from '../../egyptology/transliteration';
import { plural } from '../../domain/util';
import { Button, Field, PageHeader, Section, useCopy } from '../components/basics';
import { Glyphs, Translit } from '../components/ancient';

export function Signs() {
  const [signs, setSigns] = useState<Sign[] | null>(null);
  useEffect(() => { let live = true; void loadSigns().then((s) => { if (live) setSigns(s); }); return () => { live = false; }; }, []);
  return (
    <div className="view">
      <PageHeader title="Signs and transliteration" lead="Write hieroglyphs by Gardiner number and transliteration by keyboard, and look up what a sign stands for." />
      <Transliteration />
      {signs ? <><Codes signs={signs} /><Browser signs={signs} /></> : <p className="loading" role="status">Loading the sign list…</p>}
      <p className="hint">Signs, descriptions and values come from the Unicode Consortium’s Unikemet database, version 17. The list covers the 1,072 signs of the basic Unicode block. Signs are set in a line; grouping marks are read but not drawn. The font is Noto Sans Egyptian Hieroglyphs.</p>
    </div>
  );
}

function Transliteration() {
  const [ascii, setAscii] = useState('mAat');
  const [style, setStyle] = useState<TranslitStyle>(DEFAULT_STYLE);
  const [copied, copy] = useCopy();
  const area = useRef<HTMLTextAreaElement>(null);
  const out = fromAscii(ascii, style);
  const insert = (key: string) => { const el = area.current!; const a = el.selectionStart, b = el.selectionEnd; setAscii(ascii.slice(0, a) + key + ascii.slice(b)); requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + key.length, a + key.length); }); };
  return <Section title="Transliteration">
    <Field label="Type in keyboard letters, or paste a transliteration to convert it" hint="Capitals stand for the special letters: A for ꜣ, a for ꜥ, H for ḥ, x for ḫ, X for ẖ, S for š, T for ṯ, D for ḏ.">{(p) => <textarea {...p} ref={area} className="code" rows={2} value={ascii} onChange={(e) => setAscii(/[ꜣꜥꞽḥḫẖšṯḏ]/.test(e.target.value) && !/[ꜣꜥꞽḥḫẖšṯḏ]/.test(ascii) ? toAscii(e.target.value) : e.target.value)} />}</Field>
    <div className="keys" role="group" aria-label="Letters">{ALPHABET.map((a) => <button key={a.key} type="button" title={`${a.name}, said “${a.say}”`} aria-label={`${a.letter} ${a.key}, ${a.name}`} onClick={() => insert(a.key)}><Translit>{a.letter}</Translit>{' '}<kbd>{a.key}</kbd></button>)}</div>
    <div className="filters filters-row">
      <select aria-label="Yod" value={style.yod} onChange={(e) => setStyle({ ...style, yod: e.target.value as TranslitStyle['yod'] })}><option value="ꞽ">Yod as ꞽ</option><option value="j">Yod as j</option><option value="i">Yod as i</option></select>
      <select aria-label="Letter q" value={style.qof} onChange={(e) => setStyle({ ...style, qof: e.target.value as TranslitStyle['qof'] })}><option value="q">q</option><option value="ḳ">ḳ (older works)</option></select>
      <select aria-label="Letters s and z" value={style.sibilants} onChange={(e) => setStyle({ ...style, sibilants: e.target.value as TranslitStyle['sibilants'] })}><option value="s-z">z and s</option><option value="s-ś">s and ś (older works)</option></select>
    </div>
    <p className="converted" aria-live="polite" data-testid="translit-out"><Translit>{out}</Translit></p>
    <p className="actions actions-start"><Button onClick={() => void copy('t', out)}>{copied === 't' ? 'Copied' : 'Copy'}</Button></p>
  </Section>;
}

function Codes({ signs }: { signs: Sign[] }) {
  const [codes, setCodes] = useState('i-mn:n-Htp:t*p');
  const [copied, copy] = useCopy();
  const tokens = readCodes(codes, signs);
  const out = tokensToUnicode(tokens), unknown = tokens.filter((t) => t.kind === 'unknown').map((t) => t.text);
  return <Section title="Hieroglyphs">
    <Field label="Gardiner numbers or Manuel de Codage" hint="Such as A1-B1:Z2 or i-mn:n-ra. You can also paste hieroglyphs to get their numbers.">{(p) => <input {...p} className="code" value={codes} onChange={(e) => setCodes(e.target.value)} />}</Field>
    <p className="converted" data-testid="glyphs-out">{out ? <Glyphs big>{out}</Glyphs> : <span className="dim">No signs yet.</span>}</p>
    {unknown.length > 0 && <p className="notice notice-error" role="status">Not found in the sign list: {unknown.join(', ')}</p>}
    <p className="hint code">{toCodes(out, signs)}</p>
    <p className="actions actions-start"><Button disabled={!out} onClick={() => void copy('g', out)}>{copied === 'g' ? 'Copied' : 'Copy signs'}</Button></p>
  </Section>;
}

function Browser({ signs }: { signs: Sign[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('A');
  const [limit, setLimit] = useState(60);
  const [copied, copy] = useCopy();
  const list = useMemo(() => searchSigns(signs, query, query.trim() ? '' : category), [signs, query, category]);
  return <Section title="Sign list">
    <div className="filters filters-row">
      <input type="search" aria-label="Search signs" placeholder="Number, sound or description" value={query} onChange={(e) => { setQuery(e.target.value); setLimit(60); }} />
      <select aria-label="Category" value={query.trim() ? '' : category} onChange={(e) => { setCategory(e.target.value); setQuery(''); setLimit(60); }}><option value="">All categories</option>{CATEGORIES.map(([k, l]) => <option key={k} value={k}>{k}. {l}</option>)}</select>
    </div>
    <p className="count" role="status">{plural(list.length, 'sign')}</p>
    <ul className="signs">{list.slice(0, limit).map((s) => <li key={s.code}><button type="button" aria-label={`${s.char} ${s.code}, copy sign`} onClick={() => void copy(s.code, s.char)}><Glyphs big>{s.char}</Glyphs></button><div><p><strong>{s.code}</strong>{s.value && <> <Translit>{s.value}</Translit></>}{copied === s.code && <span className="dim"> Copied</span>}</p><p className="hint">{[s.description, s.use].filter(Boolean).join(' ') || 'No description in the source.'}</p></div></li>)}</ul>
    {list.length > limit && <Button onClick={() => setLimit(limit + 180)}>Show more</Button>}
  </Section>;
}
