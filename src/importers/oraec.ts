import type { AncientSource, NameEntry, NameKind, SourceCategory, SourcePassage, SourceWord } from '../domain/types';
import { matchesQuery, newId, now } from '../domain/util';
import { RegistryError } from './registries';

/**
 * ORAEC, the Open Richly Annotated Egyptian Corpus (Simon D. Schweitzer and
 * contributors), republishes texts of the Thesaurus Linguae Aegyptiae as one JSON
 * file per text under CC BY-SA 4.0. Reading it sends only the number of the text to
 * GitHub's file server.
 */
export const ORAEC_URL = (id: string): string => `https://raw.githubusercontent.com/oraec/corpus_raw_data/main/${id}.json`;
const LICENCE = 'CC BY-SA 4.0';

interface OraecToken { written_form?: string; hiero?: string; lineCount?: string; lemma_form?: string; lemmaID?: string; cotext_translation?: string; pos?: string; name?: string; epitheton?: string; inflection?: string; voice?: string; morphology?: string; status?: string; numerus?: string; genus?: string }
interface OraecText {
  title?: string; date?: { date: string }[]; origplace?: { origplace: string }[]; objecttype?: { objecttype: string }[]; location?: { location: string }[]; idno?: string[];
  bibliography?: string; credits?: { license?: string; author?: string; source?: string[] }; sentences?: { translation?: string; token?: OraecToken[] }[];
}

const clean = (s?: string): string => (s ?? '').replace(/\$([^$]+)\$/g, '$1').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/[\u2329\u3008]/g, '⟨').replace(/[\u232A\u3009]/g, '⟩').replace(/\s+/g, ' ').trim();

/** The corpus marks a sign it could not encode with U+FFFD. Show it as the Egyptological sign for a lost or unread one. */
const glyphs = (s?: string): string => (s ?? '').replace(/\uFFFD/g, '⯑');

const POS: Record<string, string> = { substantive: 'noun', entity_name: 'name', epitheton_title: 'title or epithet' };
const NAMED: Record<string, string> = { kings_name: 'king’s name', gods_name: 'god’s name', person_name: 'personal name', place_name: 'place name', org_name: 'name of an institution', artifact_name: 'name of an object', animal_name: 'name of an animal' };
const INFLECTION: Record<string, string> = { suffixConjugation: 'suffix conjugation', 'suffixConjugation;special': 'suffix conjugation, special form', pseudoParticiple: 'old perfective (stative)', relativeform: 'relative form', participle: 'participle', infinitive: 'infinitive', imperative: 'imperative' };

/**
 * The analysis that the corpus gives for each word. Brackets of the edition decide what is
 * preserved: a word wholly inside [ ] was supplied by an editor, one partly inside [ ] or in
 * ⸢ ⸣ is damaged, one in ⟨ ⟩ was added because the scribe seems to have left it out.
 */
export function wordsOf(tokens: OraecToken[]): SourceWord[] {
  let open = false;
  return tokens.filter((k) => k.written_form).map((k) => {
    const w = clean(k.written_form), was = open;
    for (const c of w) { if (c === '[') open = true; else if (c === ']') open = false; }
    const bare = w.replace(/\[[^\]]*\]?/g, '').replace(was ? /^[^\]]*\]/ : /$^/, '').replace(/[()?⸮.,=\s]/g, '');
    const state = (w.includes('[') || was) && !bare ? 'restored' : /^[⟨〈].*[⟩〉]$/.test(w) ? 'added' : /[[\]⸢⸣]/.test(w) || was ? 'damaged' : undefined;
    const verb = k.pos === 'verb' ? [INFLECTION[k.inflection ?? ''], k.voice === 'passive' && 'passive', k.morphology && k.morphology.replace('-morpheme', '-form'), k.inflection !== 'suffixConjugation' && k.genus, k.inflection !== 'suffixConjugation' && k.numerus !== 'singular' && k.numerus].filter(Boolean).join(', ') : '';
    const pos = k.pos === 'undefined' || k.pos === 'unknown' ? undefined : NAMED[k.name ?? ''] ?? POS[k.pos ?? ''] ?? k.pos;
    return { w, ...(k.lemma_form && { form: k.lemma_form }), ...(k.lemmaID && { lemma: k.lemmaID }), ...(k.cotext_translation && { gloss: clean(k.cotext_translation) }), ...(pos && { pos }), ...(verb && { verb }), ...(state && { state }) } as SourceWord;
  });
}

const TYPES: [RegExp, SourceCategory][] = [
  [/papyrus|schriftrolle/i, 'papyrus'], [/ostrak/i, 'ostracon'], [/stele/i, 'stela'], [/grab|mastaba|sarg/i, 'tomb'], [/tempel|fels|obelisk|wand/i, 'temple'], [/statue|figur/i, 'statue'], [/tafel/i, 'tablet'],
];

const RAW = 'https://raw.githubusercontent.com/oraec/corpus_raw_data/main/';
export interface CatalogueEntry { id: string; path: string[]; tla?: string; tm?: string }

/** Reads the corpus's own list of texts: number, place in the archive, link to the TLA. */
export function readCatalogue(list: string, trismegistos: string): CatalogueEntry[] {
  const tm = new Map(trismegistos.split('\n').map((l) => l.trim().split(',') as [string, string]));
  return list.split('\n').filter(Boolean).map((line) => {
    const [id = '', path = '', html = ''] = line.split('\t');
    return { id, path: path.split('→').map((x) => x.replace(/[\u2329\u232A\u3008\u3009]/g, '').trim()).filter(Boolean), tla: html.match(/\/text\/([A-Z0-9]+)"/)?.[1], tm: tm.get(id) };
  }).filter((e) => /^oraec\d+$/.test(e.id));
}
let catalogue: Promise<CatalogueEntry[]> | null = null;
export function loadCatalogue(): Promise<CatalogueEntry[]> {
  const get = async (file: string) => { const r = await fetch(RAW + file); if (!r.ok) throw new Error(String(r.status)); return r.text(); };
  return (catalogue ??= Promise.all([get('oraec_hierarchical_path.tsv'), get('mapping_oraec_trismegistos.csv')]).then(([a, b]) => readCatalogue(a, b)).catch(() => { catalogue = null; throw new RegistryError('unreachable', 'The list of texts could not be loaded. You can still enter an ORAEC number.'); }));
}
/** Matches words of the archive path, a museum number, "TM 48496" or an ORAEC number. */
export function searchCatalogue(list: CatalogueEntry[], query: string, limit = 40): CatalogueEntry[] {
  const q = query.trim(), tm = q.match(/^TM\s*(\d+)$/i)?.[1];
  if (tm) return list.filter((e) => e.tm === tm);
  if (/^(oraec)?\s*\d+$/i.test(q)) return list.filter((e) => e.id === oraecId(q.replace(/\s/g, '')));
  return q.length < 3 ? [] : list.filter((e) => matchesQuery(q, ...e.path)).slice(0, limit);
}

/** "12", "oraec12" or a link that contains "oraec12". */
export function oraecId(input: string): string | null {
  const m = input.trim().match(/(?:^|oraec)(\d{1,5})(?!\d)/i);
  return m && Number(m[1]) > 0 ? `oraec${Number(m[1])}` : null;
}

export interface FoundName { name: string; kind: NameKind; lemma: string; gloss: string; signs?: string; count: number }
export interface OraecRecord { source: AncientSource; names: FoundName[]; sentences: number; withSigns: number }

const NAME_TYPES: Record<string, NameKind> = { person_name: 'person', kings_name: 'ruler', gods_name: 'deity', place_name: 'place', org_name: 'institution' };

export function readOraec(json: unknown, projectId: string): OraecRecord {
  const entry = json && typeof json === 'object' ? Object.entries(json as Record<string, OraecText>)[0] : undefined;
  if (!entry || !/^oraec\d+$/.test(entry[0]) || !Array.isArray(entry[1].sentences)) throw new RegistryError('invalid', 'This file is not an ORAEC text.');
  const [id, t] = entry;
  const credit = `${t.credits?.author || 'Thesaurus Linguae Aegyptiae'}, in the Thesaurus Linguae Aegyptiae, by way of ORAEC (${id})`;
  const names = new Map<string, FoundName>();
  let withSigns = 0, line = '';
  const passages = t.sentences!.map((s, i): SourcePassage => {
    const tokens = s.token ?? [];
    const lines = [...new Set(tokens.map((k) => k.lineCount).filter((x): x is string => !!x))];
    const from = lines[0] ?? line, to = lines[lines.length - 1] ?? line;
    line = to || line;
    const signs = tokens.map((k) => glyphs(k.hiero)).filter(Boolean).join(' ');
    if (signs) withSigns++;
    for (const k of tokens) {
      const kind = k.pos === 'entity_name' ? NAME_TYPES[k.name ?? ''] : k.pos === 'epitheton_title' && k.epitheton === 'title' ? 'title' : undefined;
      if (!kind || !k.lemmaID || !k.lemma_form) continue;
      const old = names.get(k.lemmaID);
      if (old) { old.count++; old.signs ??= glyphs(k.hiero) || undefined; }
      else names.set(k.lemmaID, { name: k.lemma_form, kind, lemma: k.lemmaID, gloss: clean(k.cotext_translation), signs: glyphs(k.hiero) || undefined, count: 1 });
    }
    const words = tokens.map((k) => k.written_form).filter(Boolean).join(' ').replace(/ =/g, '=');
    return {
      id: newId('g'), label: from ? (from === to ? from : `${from}–${to}`).replace(/[[\]]/g, '') : `Sentence ${i + 1}`, signs: signs || undefined,
      versions: [
        ...(words ? [{ id: newId('v'), kind: 'transliteration' as const, language: 'Egyptian', text: clean(words), credit, licence: LICENCE, origin: 'researcher' as const }] : []),
        ...(s.translation ? [{ id: newId('v'), kind: 'translation' as const, language: 'German', text: clean(s.translation), credit, licence: LICENCE, origin: 'researcher' as const }] : []),
      ],
      commentary: [], cruxes: [], words: wordsOf(tokens),
    };
  });
  const type = t.objecttype?.map((o) => o.objecttype).join(', ') ?? '';
  const at = now();
  const textUrl = t.credits?.source?.map((x) => x.match(/files\/([A-Z0-9]{20,})\.xml/)?.[1]).find(Boolean);
  return {
    names: [...names.values()].sort((a, b) => b.count - a.count), sentences: passages.length, withSigns,
    source: {
      id: newId('o'), projectId, title: clean(t.title) || id, aliases: [], category: TYPES.find(([p]) => p.test(type))?.[1] ?? 'other', evidence: ['textual'],
      siglum: [...new Set(t.idno ?? [])].join(', ') || undefined, language: 'Egyptian', findspot: t.origplace?.map((o) => clean(o.origplace)).join(', ') || undefined, holding: t.location?.map((o) => clean(o.location)).join(', ') || undefined,
      dateLabel: t.date?.map((x) => clean(x.date)).join(', ') || undefined, dynasty: t.date?.[0]?.date.match(/^(\d+)\. Dyn/)?.[1],
      description: [type && `Object: ${clean(type)}.`, t.bibliography && `Bibliography given by the corpus: ${clean(t.bibliography)}`].filter(Boolean).join('\n'),
      ids: { oraec: id, tla: textUrl }, events: [], passages, provenance: `Imported from ORAEC, ${ORAEC_URL(id)}, ${LICENCE}. ${credit}.`, origin: 'researcher', createdAt: at, updatedAt: at,
    },
  };
}

export async function fetchOraec(input: string, projectId: string, signal?: AbortSignal): Promise<OraecRecord> {
  const id = oraecId(input);
  if (!id) throw new RegistryError('invalid', 'Type the number of an ORAEC text, such as 36 or oraec36.');
  let res: Response;
  try { res = await fetch(ORAEC_URL(id), { signal }); }
  catch { throw new RegistryError('unreachable', 'ORAEC could not be reached from this browser. You can download the file yourself and open it here.'); }
  if (res.status === 404) throw new RegistryError('not-found', `ORAEC has no text with the number ${id.slice(5)}.`);
  if (!res.ok) throw new RegistryError('unreachable', `ORAEC answered with an error (${res.status}).`);
  return readOraec(await res.json(), projectId);
}

export const nameFromOraec = (f: FoundName, projectId: string, sourceId: string): NameEntry => {
  const at = now();
  return { id: newId('n'), projectId, kind: f.kind, name: f.name, transliteration: f.name, signs: f.signs, variants: [], description: f.gloss.replace(/^(PN|KN|GN|ON|RN|TN)\/?.*$/, ''), ids: { tla: f.lemma }, sourceIds: [sourceId], roles: [], links: [], origin: 'researcher', createdAt: at, updatedAt: at };
};
