import { describe, expect, it } from 'vitest';
import { foldTransliteration, fromAscii, restyle, toAscii } from '../../src/egyptology/transliteration';
import { categoryOf, linear, loadSigns, readCodes, searchSigns, toCodes, tokensToUnicode } from '../../src/egyptology/signs';
import { BREASTED_1905, compareSchemes, findRuler, inPeriod, loadReference, parseChronology, PETRIE_1906, writeChronology } from '../../src/egyptology/chronology';
import { nameFromOraec, oraecId, readCatalogue, readOraec, searchCatalogue } from '../../src/importers/oraec';
import { compareWordings } from '../../src/analysis/wordDiff';
import { subjects, subjectTimeline } from '../../src/analysis/interpretations';
import { claim, project, pub, relation } from './helpers';

describe('transliteration', () => {
  it('turns keyboard letters into the special letters and back', () => {
    expect(fromAscii('mAat')).toBe('mꜣꜥt');
    expect(fromAscii('Htp-di-nsw')).toBe('ḥtp-dꞽ-nsw');
    expect(toAscii('mꜣꜥt ḥtp ḫpr ẖrd šms ṯs ḏd')).toBe('mAat Htp xpr Xrd Sms Ts Dd');
  });
  it('accepts yod and decomposed letters as other programs write them', () => {
    expect(toAscii('jtn')).toBe('itn');
    expect(toAscii('ḥ'.normalize('NFD') + 'tp')).toBe('Htp');
  });
  it('follows the chosen house style', () => {
    expect(restyle('ꞽqr zꜣ sn', { yod: 'j', qof: 'ḳ', sibilants: 's-ś' })).toBe('jḳr sꜣ śn');
  });
  it('is found by plain letters', () => expect(foldTransliteration('mꜣꜥt')).toBe('maat'));
});

describe('hieroglyphs', async () => {
  const signs = await loadSigns();
  it('covers the basic Unicode block', () => { expect(signs).toHaveLength(1072); expect(new Set(signs.map((s) => s.code)).size).toBe(1072); });
  it('writes signs from Gardiner numbers and Manuel de Codage', () => {
    expect(tokensToUnicode(readCodes('A1-G1', signs))).toBe('𓀀𓄿');
    expect(tokensToUnicode(readCodes('i-mn:n', signs))).toBe('𓇋𓏠𓈖');
    expect(toCodes('𓇋𓏠𓈖', signs)).toBe('M17-Y5-N35');
  });
  it('names a code it does not know instead of guessing', () => {
    const t = readCodes('A1-Q999', signs);
    expect(t.filter((x) => x.kind === 'unknown').map((x) => x.text)).toEqual(['Q999']);
  });
  it('finds a sign by number, sound, word and the sign itself', () => {
    expect(searchSigns(signs, 'G1')[0]!.code).toBe('G1');
    expect(searchSigns(signs, 'nfr').some((s) => s.code === 'F35')).toBe(true);
    expect(searchSigns(signs, '𓀀').map((s) => s.code)).toEqual(['A1']);
    expect(searchSigns(signs, 'seated', 'B').every((s) => categoryOf(s.code) === 'B')).toBe(true);
  });
  it('hides joiners only for display', () => expect(linear('𓀀\u{13430}𓀁')).toBe('𓀀𓀁'));
});

describe('chronology', async () => {
  const ref = await loadReference();
  it('lines up dynasties of competing schemes', () => {
    const row = compareSchemes([ref, BREASTED_1905, PETRIE_1906]).find((r) => r.dynasty === '12')!;
    expect([...row.dates.keys()]).toEqual([ref.id, PETRIE_1906.id]);
    expect(row.dates.get(PETRIE_1906.id)!.start).toBe(-3459);
  });
  it('finds rulers under common spellings', () => {
    for (const n of ['Sesostris III', 'Senusret III', 'Senwosret III']) expect(findRuler(ref, n)?.ruler).toMatch(/III/);
    expect(findRuler(ref, 'Thutmose III')?.ruler).toMatch(/III/);
    expect(findRuler(ref, 'Napoleon')).toBeUndefined();
  });
  it('gives the reigns that touch a span of years', () => expect(inPeriod(ref, -1350, -1340).some((e) => /Akhenaten/.test(e.ruler ?? ''))).toBe(true));
  it('reads a typed chronology and returns lines it cannot read', () => {
    const { entries, problems } = parseChronology('18: Ahmose, 1550-1525 BCE\n18: 1550-1292\nsoon after\n18: Ay, 1300-1310 BCE');
    expect(entries).toEqual([{ dynasty: '18', period: 'Dynasty 18', start: -1550, end: -1292 }, { dynasty: '18', ruler: 'Ahmose', start: -1550, end: -1525 }]);
    expect(problems).toEqual(['soon after', '18: Ay, 1300-1310 BCE']);
    expect(parseChronology(writeChronology({ id: 'x', label: 'x', source: 'x', entries })).entries).toEqual(entries);
  });
});

const oraec = { oraec9: {
  title: 'Test &lt;text&gt;', objecttype: [{ objecttype: 'Papyrus' }], idno: ['pTest 1'], date: [{ date: '18. Dynastie' }], origplace: [{ origplace: 'Theben' }], credits: { author: 'A. Editor', source: ['https://x/files/ABCDEFGHIJKLMNOPQRSTUVWX.xml'] },
  sentences: [
    { translation: '$Ein$ Satz.', token: [{ written_form: '〈j〉nk', hiero: '𓇋\uFFFD', lineCount: '[1]' }, { written_form: 'Ptḥ', lemma_form: 'Ptḥ', lemmaID: '62980', hiero: '\uFFFD', pos: 'entity_name', name: 'gods_name', cotext_translation: 'GN/Ptah' }] },
    { token: [{ written_form: 'sḏm', lineCount: '2' }, { written_form: '=f' }] },
  ],
} };
describe('ORAEC texts', () => {
  const r = readOraec(oraec, 'p');
  it('reads titles, places, lines, signs and translations', () => {
    expect([r.source.title, r.source.category, r.source.siglum, r.source.dynasty, r.source.ids.oraec, r.source.ids.tla]).toEqual(['Test <text>', 'papyrus', 'pTest 1', '18', 'oraec9', 'ABCDEFGHIJKLMNOPQRSTUVWX']);
    expect(r.source.passages.map((p) => p.label)).toEqual(['1', '2']);
    expect(r.source.passages[0]!.versions.map((v) => [v.kind, v.text])).toEqual([['transliteration', '⟨j⟩nk Ptḥ'], ['translation', 'Ein Satz.']]);
    expect(r.source.passages[1]!.versions[0]!.text).toBe('sḏm=f');
  });
  it('shows a sign the corpus could not encode as an unread sign', () => expect([r.source.passages[0]!.signs, r.names[0]!.signs]).toEqual(['𓇋⯑ ⯑', '⯑']));
  it('credits the editor and the licence on every version', () => {
    for (const v of r.source.passages.flatMap((p) => p.versions)) { expect(v.credit).toContain('A. Editor'); expect(v.licence).toBe('CC BY-SA 4.0'); }
  });
  it('offers the names it marks up', () => expect(nameFromOraec(r.names[0]!, 'p', 'o1')).toMatchObject({ kind: 'deity', name: 'Ptḥ', description: '', ids: { tla: '62980' }, sourceIds: ['o1'] }));
  it('recognises numbers and refuses other files', () => {
    expect(['36', 'oraec36', 'https://oraec.github.io/corpus/oraec36.html', 'Ptah', '0'].map(oraecId)).toEqual(['oraec36', 'oraec36', 'oraec36', null, null]);
    expect(() => readOraec({ other: {} }, 'p')).toThrow(/not an ORAEC text/);
    expect(() => readOraec(null, 'p')).toThrow(/not an ORAEC text/);
  });
  it('searches the list by words, number and Trismegistos number', () => {
    const list = readCatalogue('oraec1\t〈A〉→pBerlin 3022\t<a href="https://x/text/ABC1"\noraec2\tB→pTurin\t', 'oraec1,48496');
    expect(list[0]!.path).toEqual(['A', 'pBerlin 3022']);
    expect(searchCatalogue(list, 'berlin 3022').map((e) => e.id)).toEqual(['oraec1']);
    expect(searchCatalogue(list, 'TM 48496').map((e) => e.id)).toEqual(['oraec1']);
    expect(searchCatalogue(list, '2').map((e) => e.id)).toEqual(['oraec2']);
  });
});

describe('comparing readings', () => {
  it('marks only the words that differ', () => {
    const d = compareWordings('Praise to you, O living Aten', 'Hail to you, O Aten');
    expect(d.a.filter((p) => p.only).map((p) => p.text)).toEqual(['Praise', 'living']);
    expect(d.b.filter((p) => p.only).map((p) => p.text)).toEqual(['Hail']);
    expect(d.shared).toBeCloseTo(8 / 11);
  });
  it('handles empty texts', () => expect(compareWordings('', '').shared).toBe(1));
});

describe('history of an interpretation', () => {
  const at = '2026-01-01T00:00:00.000Z';
  const data = project({
    publications: [pub('a', 1900), pub('b', 1950), pub('c', 1930)],
    claims: [claim('c1', 'a', 'first', { sourceRefs: [{ sourceId: 'o1' }] }), claim('c2', 'b', 'answer', { sourceRefs: [{ sourceId: 'o1' }] }), claim('c3', 'c', 'elsewhere')],
    relations: [relation('r1', 'c2', 'c1', 'contradicts', { promptedBy: { sourceId: 'o1', eventId: 'e1' } }), relation('r2', 'c3', 'c1', 'supports')],
    ancientSources: [{ id: 'o1', projectId: 'p', title: 'Papyrus', description: '', aliases: [], category: 'papyrus', evidence: ['textual'], ids: {}, events: [{ id: 'e1', kind: 'found', year: 1950, label: 'Second copy found', origin: 'researcher' }], passages: [], origin: 'researcher', createdAt: at, updatedAt: at }],
    names: [],
  });
  const subject = subjects(data).find((s) => s.kind === 'source')!;
  const line = subjectTimeline(data, subject);
  it('orders publications and puts a discovery before the work of the same year', () => expect(line.map((e) => [e.at, e.kind])).toEqual([[1900, 'publication'], [1950, 'event'], [1950, 'publication']]));
  it('shows the reply under the later work and links it to the discovery', () => {
    expect(line[0]).toMatchObject({ claims: [{ responses: [] }] });
    expect(line[2]).toMatchObject({ claims: [{ responses: [{ relation: { id: 'r1' } }] }] });
    expect(line[1]).toMatchObject({ prompted: [{ id: 'r1' }] });
  });
  it('leaves out claims about other subjects', () => expect(JSON.stringify(line)).not.toContain('elsewhere'));
});
