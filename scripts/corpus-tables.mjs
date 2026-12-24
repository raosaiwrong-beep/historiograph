// Counts that the word index of the application cannot give, because they need the running text.
//   CORPUS=<folder with oraec*.json> node scripts/corpus-tables.mjs           writes content/egyptology/corpus-tables.json
//   CORPUS=<folder with oraec*.json> node scripts/corpus-tables.mjs --check   compares
// Every table says in words how it was made; the code below is the exact rule.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { PERIODS, periodOf } from './corpus-periods.mjs';

const DIR = process.env.CORPUS, OUT = new URL('../content/egyptology/corpus-tables.json', import.meta.url);
if (!DIR || !existsSync(DIR)) { console.error('Set CORPUS to a folder with the JSON files of oraec/corpus_raw_data.'); process.exit(1); }

const texts = new Map();
for (const f of readdirSync(DIR)) {
  const m = /^oraec(\d+)\.json$/.exec(f);
  if (!m) continue;
  let j;
  try { j = JSON.parse(readFileSync(`${DIR}/${f}`, 'utf8')); } catch { continue; }
  j = Array.isArray(j) ? j[0] : j.sentences ? j : Object.values(j)[0];
  if (!j) continue;
  const join = (list, key) => (list ?? []).map((x) => x[key]).filter(Boolean).join('; ');
  const date = join(j.date, 'date');
  texts.set(m[1], { title: (j.title ?? '').replace(/\s+/g, ' ').trim(), date, place: join(j.origplace, 'origplace'), period: periodOf(date), bib: j.bibliography ?? '', author: [j.credits?.author ?? []].flat().map((a) => (typeof a === 'string' ? a : a.author ?? '')).join('; '), s: [j.sentences ?? []].flat().map((s) => ({ de: s.sentence_translation ?? s.translation ?? '', t: [s.token ?? []].flat() })) });
}
const all = [...texts], problems = [];
const percent = (a, b) => (b ? `${((100 * a) / b).toFixed(1)}%` : '–');
const said = (no, i) => texts.get(String(no))?.s[i]?.t.map((t) => t.written_form ?? '').join(' ') ?? '';
const tables = {};

// ---- Fractions ----
{
  const clean = (w) => w.replace(/[[\]⸢⸣⸮?〈〉{}()]/g, '');
  const medical = (x) => /Eb \d|medizin|Papyrus Berlin P 10456|Papyrus Carlsberg 8|Kahun VI\.1|Geburtsprognosen|Ebers|pRam III/i.test(x.title);
  const OTHERS = 'Others: 2/3, 1/3, 1/6, 1/12, 1/160, and counts in quarters (2/4, 3/4, 4/4)';
  const rows = new Map(), seen = [new Set(), new Set()];
  const kind = (w) => {
    let m = /^rʾ-(\d+)$/.exec(w);
    if (m) return [8, 16, 32, 64].includes(+m[1]) ? 'rꜣ-8, rꜣ-16, rꜣ-32, rꜣ-64 (parts of the measure dja)' : 'Other parts written with rꜣ';
    m = /(?:^|[+\-_])(\d)\/(\d+)$/.exec(w);
    if (!m) return null;
    if (+m[1] === 1 && [2, 4, 8, 16, 32, 64].includes(+m[2])) return ['1/2', '1/4', '1/8'].includes(`1/${m[2]}`) ? '1/2, 1/4, 1/8' : '1/16, 1/32, 1/64';
    return OTHERS;
  };
  for (const [no, x] of all) for (const s of x.s) for (const t of s.t) {
    const k = kind(clean(t.written_form ?? ''));
    if (!k) continue;
    const c = medical(x) ? 0 : 1;
    if (!rows.has(k)) rows.set(k, [0, 0]);
    rows.get(k)[c]++; seen[c].add(no);
  }
  const order = ['1/2, 1/4, 1/8', '1/16, 1/32, 1/64', 'rꜣ-8, rꜣ-16, rꜣ-32, rꜣ-64 (parts of the measure dja)', 'Other parts written with rꜣ', OTHERS];
  tables.fractions = { columns: [`Medical texts (${seen[0].size})`, `Letters, accounts, monuments and other texts (${seen[1].size})`], rows: order.map((k) => ({ label: k, cells: (rows.get(k) ?? [0, 0]).map(String) })), method: 'Occurrences of written fractions, whole or partly damaged. The corpus holds no mathematical papyrus. The signs for 1/2 to 1/64 of the grain measure and ordinary fractions share these numbers in the transcription, so the table shows which parts were named, not which sign was used.' };
}

// ---- Sums ----
{
  const num = (w) => { const m = w.replace(/[[\]⸢⸣⸮?〈〉{}()]/g, ''); if (!/^\d+(\+\d+)*(\+?\d\/\d)?$/.test(m)) return null; return m.split('+').reduce((a, p) => a + (p.includes('/') ? +p.split('/')[0] / +p.split('/')[1] : +p), 0); };
  const sums = [
    ['Letter II of Heqanakht, list of rations', '150', [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24], [8, 8, 8, 8, 8, 7, 4, 4, 4, 5, 3.5, 2], 79.5, 'Ten less than the total written'],
    ['Letter III of Heqanakht, emmer outstanding', '916', null, [15, 20, 3], 38, 'Agrees'],
    ['pAnastasi I, troops of the expedition', '9', [308, 309], [1900, 520, 1600, 880], 5000, 'The figure for the Meshwesh is missing; 100 makes the total right'],
    ['pBerlin 9784, year 3, price of two days’ service', '216', [3], [2, 1], 4, 'Agrees, with the two halves written gs: 2½ + 1 + ½'],
    ['pChester Beatty I verso, price of an ox', '1316', [0], [60, 20, 30], 120, 'Agrees if the grain, which has no price of its own, is worth 10'],
    ['The same, second payment', '1316', [0, 1], [120, 10], 130, 'Agrees with the first total'],
    ['pAnastasi VI, linen taken away', '190', [13], [87, 64, 27], 178, 'Agrees'],
    ['pAnastasi IV, people of a vineyard', '612', [3], [7, 4, 4, 6], 21, 'Agrees, although a word is lost between the entries'],
    ['pAnastasi IV, dogs and wolfhounds(?)', '278', [12], [200, 300], 500, 'Agrees; a literary complaint'],
    ['pBologna 1086, men on a field', '207', [20], [3, 1], 4, 'Agrees'],
    ['The same, their grain', '207', [25], [200], 500, 'Agrees if a man owes 200 and a boy 100: two men and a boy give 500, three men and a boy 700 as written before'],
    ['pBologna 1094, plants', '12830', [1, 2], [50, 40], 90, 'Agrees'],
    ['pSallier IV verso, grain of a second threshing floor', '2265', [6, 7], [155, 177], 332, 'Agrees'],
    ['Offering list of Akhenaten, loaves', '350', [2, 3, 4, 5, 6, 7, 10, 11], [240, 87, 12, 12, 12, 14, 4], 379, 'Two less than the entries'],
    ['The same, jars of beer', '350', [8, 9, 11], [12, 23], 34, 'One less than the entries'],
    ['Stela of Akhenaten at Buhen, captives', '570', [12], [145, 225], 361, 'Nine less than the entries; the passage has gaps'],
  ];
  const f = (x) => (x % 1 ? `${Math.floor(x) || ''}½` : String(x));
  tables.sums = { columns: ['Entries', 'Sum', 'Total written', 'Result'], rows: sums.map(([label, no, where, parts, total, note]) => {
    const words = (where ?? texts.get(no).s.map((_, i) => i)).flatMap((i) => said(no, i).split(' ')).map(num).filter((x) => x !== null);
    for (const x of [...parts, total]) if (!words.includes(x)) problems.push(`sums: ${label}: no ${x} in ORAEC ${no}`);
    if (label.endsWith('their grain')) parts.push(200, 100);
    return { label, cells: [parts.map(f).join(' + '), f(parts.reduce((a, b) => a + b, 0)), f(total), note] };
  }), method: 'Figures as transcribed in the corpus (ORAEC 150, 916, 9, 216, 1316, 190, 612, 278, 207, 12830, 2265, 350, 570), added up anew. The word “total” (dmḏ) stands before a number in 64 places of the corpus. Listed are those where the entries could be read completely, and one with gaps. Accounts whose entries are lost were left out. Halves written with the word gs are not marked as numbers there and are named in the last column.' };
}

// ---- For whom maat is done ----
{
  const rows = new Map(), put = (k, p, no) => { if (!rows.has(k)) rows.set(k, PERIODS.map(() => new Set())); rows.get(k)[p]?.add(no); };
  for (const [no, x] of all) for (const s of x.s) s.t.forEach((w, i) => {
    if (w.lemmaID !== '66620') return;
    if (![i - 1, i - 2].some((k) => s.t[k]?.lemma_form === 'jri̯')) return;
    const f = s.t.slice(i + 1, i + 5).map((v) => v.lemma_form ?? ''), later = f.slice(1).join(' ');
    let k = null;
    if (f[0] === 'n' && f[1] === 'nb') k = f[2] === '=s' ? 'for her lord (n nb=s)' : 'for the lord of maat (n nb mꜣꜥ.t)';
    else if (f[0] === 'n' && /nsw/.test(f[1])) k = 'for the king';
    else if (f[0] === 'n' && /nṯr|Rꜥ/.test(s.t[i + 2]?.written_form ?? '')) k = 'for Re or “the god”';
    else if (f[0] === 'n' && f[1] === 'mri̯') k = 'for him who loves it';
    else if (f[0] === 'mri̯' && /nṯr/.test(later)) k = 'which the god loves';
    else if (f[0] === 'mri̯' && /nsw/.test(later)) k = 'which the king loved';
    if (k) put(k, x.period, no);
  });
  const order = ['for her lord (n nb=s)', 'which the god loves', 'for him who loves it', 'for the lord of maat (n nb mꜣꜥ.t)', 'for the king', 'which the king loved', 'for Re or “the god”'];
  tables.maatfor = { columns: ['Old Kingdom and First Intermediate Period', 'Middle Kingdom', 'New Kingdom and later', 'Texts (ORAEC)'], rows: order.map((k) => { const r = rows.get(k) ?? PERIODS.map(() => new Set()), n = (...p) => String(p.reduce((a, q) => a + r[q].size, 0)); return { label: k, cells: [n(0, 1), n(2, 3), n(4, 5, 6, 7), r.flatMap((v) => [...v]).sort((a, b) => a - b).join(', ')] }; }), method: 'Texts in which “do” (jri̯) stands one or two words before the noun mꜣꜥ.t (lemma 66620) and the next words name a receiver. Phrases with other words between, and those with the verb “say”, are not counted.' };
}

// ---- Verbs in Old Kingdom tombs, by place ----
{
  const dyn = (d) => (/Userkaf|Sahure|Neferirkare|Niuserre|Djedkare|Unas|^5\. Dyn/.test(d) && !/6\./.test(d) ? 0 : /Teti|Pepi|Merenre|^6\. Dyn/.test(d) && !/5\./.test(d) ? 1 : null);
  const PLACE = [['False doors', /Scheintür/i], ['Architraves, lintels, drums', /Architrav|Türsturz|Türrolle|Trommel/i], ['Door jambs and entrances', /laibung|Türpfosten|Eingang|Durchgang|Fassade|Pfosten/i], ['Pillars', /Pfeiler|Säule/i], ['Walls', /wand/i], ['Coffins and burial chambers', /Sarg|Sarkophag|Grabkammer|Schacht/i], ['Statues', /Statue|Skulptur/i]];
  const new_ = () => [{ n: 0, v: 0, j: 0 }, { n: 0, v: 0, j: 0 }], rows = PLACE.map(([label]) => [label, new_()]);
  const sub = [['Door jambs and entrances, Saqqara', 2, /Saqqara|Nekropolen/], ['Door jambs and entrances, Giza', 2, /Gisa/], ['Architraves, Giza', 1, /Gisa/]].map(([label, k, rx]) => [label, new_(), k, rx]);
  for (const [, x] of all) {
    if (x.period !== 0 || /PT |Pyramid/i.test(x.title) || /Pyramid/.test(x.bib.slice(0, 100))) continue;
    const d = dyn(x.date), k = PLACE.findIndex(([, rx]) => rx.test(`${x.title} ${x.type}`));
    if (d === null || k < 0) continue;
    const w = x.s.flatMap((s) => s.t), v = w.some((t) => t.pos === 'verb' && t.inflection === 'suffixConjugation'), j = w.some((t) => t.lemmaID === '10030');
    for (const c of [rows[k][1][d], ...sub.filter((s) => s[2] === k && s[3].test(x.place)).map((s) => s[1][d])]) { c.n++; if (v) c.v++; if (j) c.j++; }
  }
  tables.tombverbs = { columns: ['Fifth Dynasty, texts', 'With a finite verb', 'With “I” or “my”', 'Sixth Dynasty, texts', 'With a finite verb', 'With “I” or “my”'], rows: [...rows, ...sub].map(([label, c]) => ({ label, cells: c.flatMap((a) => [a.n.toLocaleString('en'), percent(a.v, a.n), percent(a.j, a.n)]) })), method: 'Private texts without the Pyramid Texts, if the corpus dates them to one of the two dynasties and names the part of the tomb in the title or the kind of object. A finite verb is a form that the corpus marks as suffix conjugation. This includes the verbs of the offering formula.' };
}

// ---- How many editions stand behind a text ----
{
  const SITES = [['Giza', 'Gisa'], ['Saqqara', 'Saqqara'], ['Akhmim', 'Achmim'], ['Abusir', 'Abusir'], ['Qubbet el-Hawa', 'Qubbet el Hawa'], ['Deir el-Gebrawi', 'Deir el-Gebrawi'], ['Tell el-Amarna', 'Tell el-Amarna'], ['Meir', 'Meir'], ['Deir el-Medina', 'Deir el-Medineh'], ['Lahun', 'el-Lahun']];
  const NAMES = ['Hassan', 'Junker', 'Brovarski', 'Berger', 'Sethe', 'Kanawati', 'Posener-Kriéger', 'Edel', 'Davies', 'Posener', 'Collier', 'Griffith', 'Luft'];
  const years = (x) => new Set([...x.bib.matchAll(/\b(1[89]\d\d|20[012]\d)\b/g)].map((m) => m[1])).size;
  const row = (label, l) => { const top = NAMES.map((n) => [n, l.filter((x) => new RegExp(`${n}(?!-)`).test(x.bib)).length]).sort((a, b) => b[1] - a[1])[0], one = l.filter((x) => years(x) === 1).length; return { label, cells: [l.length.toLocaleString('en'), one.toLocaleString('en'), percent(one, l.length), l === whole ? '–' : `${top[0]}, ${percent(top[1], l.length)}`] }; };
  const whole = all.map(([, x]) => x);
  tables.dependence = { columns: ['Texts', 'With one year of publication', 'Share', 'Name cited most, share of texts'], rows: [...SITES.map(([label, p]) => row(label, whole.filter((x) => x.place.split('; ').some((q) => q.startsWith(p))))), row('Whole corpus', whole)], method: 'A bibliography that names one single year usually names one single edition. Two years need not mean two independent editions, because plates and text of one work can have different years: at Akhmim nearly all texts rest on Kanawati alone, whose volumes appeared over several years. The last column was looked up for thirteen names of editors only.' };
}

// ---- “No other except” ----
{
  const NEG = new Set(['851961', '850806']), EXCEPT = new Set(['600315', '851443']), KY = new Set(['163760', '400645']), rows = [];
  for (const [no, x] of all) for (const [i, s] of x.s.entries()) {
    const e = s.t.findIndex((t) => EXCEPT.has(t.lemmaID)); if (e < 0) continue;
    const k = s.t.findIndex((t, q) => q < e && q >= e - 6 && KY.has(t.lemmaID)); if (k < 0) continue;
    if (!s.t.slice(Math.max(0, k - 3), k).some((t) => NEG.has(t.lemmaID))) continue;
    rows.push({ no, i, date: x.date, words: s.t.slice(Math.max(0, k - 3), e + 3).map((t) => t.written_form ?? '').join(' ') });
  }
  console.log('\nno other except:'); for (const r of rows) console.log(`  ${r.no}/${r.i} ${r.date}: ${r.words}`);
}

// ---- Maat ----
{
  const MAAT = '66620', groups = [['Do (jri̯)', ['851809']], ['Say (ḏd)', ['185810']], ['Live on, live by (ꜥnḫ m)', ['38530']], ['Give, raise up (rḏi̯, sjꜥr, sꜥr, ḥnk)', ['851711', '128000', '128980', '107110']]];
  const cols = [0, 2, 4, 5, 6], n = groups.map(() => cols.map(() => 0));
  for (const [, x] of all) { const c = cols.indexOf(x.period); if (c < 0) continue; for (const s of x.s) s.t.forEach((t, k) => {
    if (t.lemmaID !== MAAT) return;
    for (let b = k - 1; b >= Math.max(0, k - 3); b--) { const u = s.t[b]; if ((u.pos ?? '').startsWith('verb')) { const g = groups.findIndex((y) => y[1].includes(u.lemmaID)); if (g >= 0) n[g][c]++; break; } if ((u.pos ?? '').startsWith('subst')) break; }
  }); }
  const total = cols.map((p) => all.filter(([, x]) => x.period === p).reduce((a, [, x]) => a + x.s.reduce((b, s) => b + s.t.filter((t) => t.lemmaID === MAAT).length, 0), 0));
  tables.maat = { columns: cols.map((p) => PERIODS[p]), rows: [...groups.map(([label], i) => ({ label, cells: n[i].map(String) })), { label: 'All occurrences of the noun', cells: total.map(String) }], method: 'How often the noun mꜣꜥ.t (lemma 66620) follows one of these verbs within three words, with no other noun between. The two Intermediate Periods before the New Kingdom are left out because their texts are few.' };
}

// ---- Highest dates ----
{
  const KINGS = [['Pepi I', /Pepi I\.$|Pepi I\.;/], ['Pepi II', /Pepi II\./], ['Mentuhotep II', /Mentuhotep II\./], ['Senwosret I', /^Sesostris I\.$/], ['Amenemhat II', /^Amenemhet II\.$/], ['Senwosret II', /^Sesostris II\.$/], ['Senwosret III', /^Sesostris III\.$/], ['Amenemhat III', /^Amenemhet III\.$/], ['Amenhotep II', /^Amenophis II\.$/], ['Ramesses II', /^Ramses II\.$/], ['Ramesses III', /^Ramses III\.$/], ['Ramesses XI', /^Ramses XI\.$/]];
  const rows = KINGS.map(([label, rx]) => {
    let best = [0, ''], years = new Set(), count = 0;
    for (const [no, x] of all) { if (!rx.test(x.date.trim())) continue; for (const s of x.s) s.t.forEach((t, k) => { if (t.lemmaID !== '850581') return; const w = s.t[k + 1]?.written_form ?? '', v = w.replace(/[[\]⸢⸣⸮?〈〉{}()]/g, ''); if (!/^\d+(\+\d+)*$/.test(v)) return; const y = v.split('+').reduce((a, b) => a + +b, 0); count++; years.add(y); if (y > best[0]) best = [y, no]; }); }
    return { label, cells: [String(count), String(best[0] || '–'), best[1] ? `ORAEC ${best[1]}` : '–'] };
  });
  tables.years = { columns: ['Dates found', 'Highest year', 'Text'], rows, method: 'Year dates (rnp.t-zp, lemma 850581, followed by a number) in texts that the corpus dates to one king alone. The number may belong to an event told in the text and not to its writing. For the Old Kingdom it counts the cattle census, not single years.' };
}

// ---- Prose of the Old Kingdom ----
{
  const groups = [['Third and Fourth Dynasties', /^(3\.|4\.) Dyn|Djoser|Sechemchet|Sanacht|Snofru|Cheops|Djedefre|Chefren|Mykerinos|Schepseskaf/], ['Fifth Dynasty', /^5\. Dyn|Userkaf|Sahure|Neferirkare|Niuserre|Menkauhor|Djedkare|Unas/], ['Sixth Dynasty', /^6\. Dyn|Teti|Userkare|Merenre|Pepi/]];
  const st = groups.map(() => ({ n: 0, w: 0, s: 0, long: 0, v: 0, some: 0 }));
  for (const [, x] of all) {
    if (x.period !== 0 || /PT \d|Pyramidentext|\bPT\b/.test(x.title)) continue;
    const g = groups.map(([, rx], i) => (x.date.split(';').every((d) => rx.test(d.trim())) ? i : -1)).filter((i) => i >= 0);
    if (g.length !== 1) continue;
    const a = st[g[0]]; a.n++;
    let verbs = 0;
    for (const s of x.s) { if (!s.t.length) continue; a.s++; a.w += s.t.length; if (s.t.length >= 20) a.long++; verbs += s.t.filter((t) => (t.pos ?? '').startsWith('verb')).length; }
    a.v += verbs; if (verbs) a.some++;
  }
  tables.prose = { columns: ['Texts', 'Words', 'Words per sentence', 'Sentences of 20 words or more', 'Share of verbs', 'Texts with a verb'], rows: groups.map(([label], i) => { const a = st[i]; return { label, cells: [a.n.toLocaleString('en'), a.w.toLocaleString('en'), (a.w / a.s).toFixed(1), String(a.long), percent(a.v, a.w), percent(a.some, a.n)] }; }), method: 'Old Kingdom texts without the Pyramid Texts, if the corpus dates them within one of the three groups. A “sentence” is a unit as divided by the editors, and lists of titles are divided into many short ones.' };
}

// ---- Who edited the texts ----
{
  const E = [['Sethe', /\bSethe\b/], ['Kanawati', /Kanawati/], ['Selim Hassan', /(\bS\.|Selim|Sélim) ?Hassan|Hassan, ?S/], ['Junker', /Junker/], ['Allen', /\bAllen\b/], ['Posener-Kriéger', /Pos[eé]ner-Kri[eé]ger/], ['Edel', /\bEdel\b/], ['Reisner', /Reisner/], ['Hawass', /Hawass/], ['Fakhry', /Fakhry/], ['Abu-Bakr', /Abu[- ]?Bakr/], ['Ahmed Kamal', /(\bA\.|Ahmed) ?(Bey )?Kamal/]];
  const giza = all.filter(([, x]) => /Gi[sz]a/.test(x.place));
  tables.editors = { columns: ['Texts, all sites', 'Texts from Giza'], rows: [...E.map(([label, rx]) => ({ label, cells: [all.filter(([, x]) => rx.test(x.bib)).length, giza.filter(([, x]) => rx.test(x.bib)).length].map((x) => x.toLocaleString('en')) })), { label: 'All texts', cells: [all.length, giza.length].map((x) => x.toLocaleString('en')) }, { label: 'Without any reference', cells: [all, giza].map((l) => l.filter(([, x]) => !x.bib.trim()).length.toLocaleString('en')) }], method: 'Texts whose bibliography in the corpus contains the name. One text can name several editors. A name shows that an edition is cited, not that the editor found the monument.' };
}

// ---- When the texts were first published, and who entered them ----
{
  const giza = (x) => /Gi[sz]a/.test(x.place), year = (x) => { const y = [...x.bib.matchAll(/\b(1[89]\d\d|20[012]\d)\b/g)].map((m) => +m[1]); return y.length ? Math.min(...y) : null; };
  const spans = [[1800, 1879], [1880, 1899], [1900, 1919], [1920, 1939], [1940, 1959], [1960, 1979], [1980, 1999], [2000, 2029]];
  const cell = (keep) => [all.filter(([, x]) => keep(x)).length, all.filter(([, x]) => keep(x) && giza(x)).length].map((n) => n.toLocaleString('en'));
  tables.decades = { columns: ['Texts, all sites', 'Texts from Giza'], rows: [...spans.map(([a, b]) => ({ label: b === 2029 ? '2000 and later' : a === 1800 ? 'Before 1880' : `${a}–${b}`, cells: cell((x) => { const y = year(x); return y && y >= a && y <= b; }) })), { label: 'No year in the bibliography', cells: cell((x) => !year(x)) }], method: 'The earliest year named in the bibliography of each text. It stands for the first publication cited, which need not be the first ever.' };
  const by = new Map();
  for (const [, x] of all) { const n = x.author.replace(/&amp;/g, '&').trim() || 'Not named'; by.set(n, (by.get(n) ?? 0) + 1); }
  const top = [...by].sort((a, b) => b[1] - a[1]).slice(0, 8);
  tables.encoders = { columns: ['Texts', 'Share of the corpus'], rows: [...top.map(([label, n]) => ({ label, cells: [n.toLocaleString('en'), percent(n, all.length)] })), { label: 'All others', cells: [all.length - top.reduce((a, [, n]) => a + n, 0)].flatMap((n) => [n.toLocaleString('en'), percent(n, all.length)]) }], method: 'The name given in the corpus as author of the entry: transliteration, analysis and usually translation.' };
}

// ---- Gods in texts of Akhenaten ----
{
  const G = [['Aten (jtn)', ['850317']], ['Re-Horakhty, ruler of the horizon (later name)', ['859389']], ['Re', ['400015']], ['Maat, the goddess or the norm', ['66620', '66630', '66640']], ['Amun-Re', ['500004', '853481']], ['Amun', ['26060']], ['Osiris', ['49460']], ['Ptah', ['62980']], ['The word “gods” or “god”', ['90260']]];
  const his = all.filter(([, x]) => /^Amenophis IV\. \/ Echnaton$/.test(x.date.trim())), amarna = his.filter(([, x]) => /Amarna/.test(x.place));
  const has = (l, ids) => l.filter(([, x]) => x.s.some((s) => s.t.some((t) => ids.includes(t.lemmaID)))).length;
  const plural = (l) => l.filter(([, x]) => x.s.some((s) => s.t.some((t) => t.lemmaID === '90260' && /pl|\.w/.test(t.written_form ?? '')))).length;
  tables.akhenaten = { columns: [`Tell el-Amarna (${amarna.length} texts)`, `Elsewhere (${his.length - amarna.length} texts)`], rows: [...G.slice(0, 8).map(([label, ids]) => ({ label, cells: [has(amarna, ids), has(his, ids) - has(amarna, ids)].map(String) })), { label: 'The plural “gods”', cells: [plural(amarna), plural(his) - plural(amarna)].map(String) }], method: 'Texts dated by the corpus to Amenhotep IV / Akhenaten alone. They include his first years, before the change of name and residence, and Thebes and Memphis. A name counts once for each text.' };
}

// ---- “Wretched” ----
{
  const LOW = new Set(['400267', '124600', '400950']), N = [['Kush', /^Kꜣš$/], ['Asiatics', /^ꜥꜣm(\.t)?$/], ['Retjenu', /^Rṯn\.w/], ['Naharina', /^Nhrn|^Nhrjn/], ['Kadesh', /^Qdšw?/], ['Wawat', /^Wꜣwꜣ\.?t/], ['Punt', /^Pwn\.?t/], ['Byblos', /^Kbn/]];
  tables.wretched = { columns: ['Texts with the name', 'Of these, with “wretched”', 'Where'], rows: N.map(([label, rx]) => {
    const with_ = [], low = [];
    for (const [no, x] of all) { let a = false, b = false; for (const s of x.s) s.t.forEach((t, k) => { if (!rx.test(t.lemma_form ?? '')) return; a = true; if (s.t.slice(k + 1, k + 3).some((u) => LOW.has(u.lemmaID))) b = true; }); if (a) with_.push(no); if (b) low.push(no); }
    return { label, cells: [String(with_.length), String(low.length), low.length ? low.sort((a, b) => a - b).map((n) => `ORAEC ${n}`).join(', ') : '–'] };
  }), method: 'The word ẖz or ẖzj, “wretched” or “weak”, within two words after the name.' };
}

// ---- Three verdicts ----
{
  const V = [['An ailment that I will treat', /mḥ?r jri̯\.?y? =j/], ['An ailment with which I will contend', /mḥ?r ꜥḥꜣ =j ḥnꜥ/], ['An ailment that cannot be treated', /mḥ?r n jri̯\.w nj/]];
  const count = (nos, rx) => nos.reduce((a, no) => a + texts.get(no).s.filter((_, i) => rx.test(said(no, i))).length, 0);
  const ebers = all.filter(([, x]) => /= Eb \d/.test(x.title)).map(([no]) => no);
  tables.verdicts = { columns: ['Edwin Smith, cases 1–27', 'Edwin Smith, cases 28–48', 'Papyrus Ebers', 'pBerlin 3038'], rows: V.map(([label, rx]) => ({ label, cells: [['13'], ['18'], ebers, ['6', '231']].map((l) => String(count(l, rx))) })), method: 'Sentences with the formula, in the transcription of the corpus. One verdict of the Edwin Smith papyrus is too damaged to be counted: Breasted has 52 in all, this table 51.' };
}

const text = `${JSON.stringify(tables, null, 1)}\n`;
for (const [k, t] of Object.entries(tables)) { console.log(`\n${k}: ${t.columns.join(' | ')}`); for (const r of t.rows) console.log(`  ${r.label}: ${r.cells.join(' | ')}`); }
for (const p of problems) console.error(`FAIL  ${p}`);
if (process.argv.includes('--check')) { const same = existsSync(OUT) && readFileSync(OUT, 'utf8') === text; console.log(same ? '\nok    corpus-tables.json' : '\nFAIL  corpus-tables.json differs from what the corpus gives'); process.exit(same && !problems.length ? 0 : 1); }
if (problems.length) process.exit(1);
writeFileSync(OUT, text);
