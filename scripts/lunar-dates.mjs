// Recomputes the lunar dates of the Lahun archive against every accession year in range.
//   node scripts/lunar-dates.mjs            writes content/egyptology/lunar-tables.json
//   node scripts/lunar-dates.mjs --check    compares
// Dates as read by R. A. Parker, The Calendars of Ancient Egypt (SAOC 26, 1950), §§ 317–335:
// lunar day 1 of the month, "same day" reading for papyrus Berlin 10056.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { civil, offset, setShift, sirius } from './lib/moon.mjs';

const OUT = new URL('../content/egyptology/lunar-tables.json', import.meta.url);
/** [regnal year, month 1–12, day] */
export const DATES = {
  A: [[3, 11, 16]], // pBerlin 10090
  B: [[29, 9, 8]], // pBerlin 10062A
  C: [[32, 3, 6]], // pBerlin 10006
  D: [[30, 10, 26], [30, 12, 25], [31, 2, 20], [31, 4, 18], [31, 6, 18], [31, 8, 17]], // pBerlin 10056 verso
};
export const LABEL = { A: 'pBerlin 10090', B: 'pBerlin 10062A', C: 'pBerlin 10006', D: 'pBerlin 10056' };
const memo = new Map();
/** Days between each date of a papyrus and the nearest computed month, if year 1 is `year` BCE. */
export const offsets = (doc, year, where) => { const key = `${doc}${year}`; if (where) return DATES[doc].map(([y, m, d]) => offset(civil(year - y + 1, m, d), where)); if (!memo.has(key)) memo.set(key, DATES[doc].map(([y, m, d]) => offset(civil(year - y + 1, m, d)))); return memo.get(key); };
export const fit = (list) => ({ exact: list.filter((x) => x === 0).length, close: list.filter((x) => Math.abs(x) <= 1).length, of: list.length });
const range = (a, b) => Array.from({ length: a - b + 1 }, (_, i) => a - i);
const signed = (x) => (x > 0 ? `+${x}` : x < 0 ? `−${-x}` : '0');

/** Every way to give the papyri to two kings: accession of the first, years to the second, and who gets A, B and C. D belongs to Amenemhat III. */
export function scenarios(years, distances, get = offsets) {
  const out = [];
  for (const first of years) for (const gap of distances) for (let mask = 0; mask < 8; mask++) {
    const own = { A: !(mask & 1), B: !(mask & 2), C: !(mask & 4), D: false };
    out.push({ first, gap, own, ...fit(Object.keys(DATES).flatMap((k) => get(k, own[k] ? first : first - gap))) });
  }
  return out;
}
const best = (list) => [...list].sort((a, b) => b.close - a.close || b.exact - a.exact || b.first - a.first)[0];
const given = (s) => Object.entries(s.own).filter(([k, v]) => v && k !== 'D').map(([k]) => k).join(', ') || 'none';

if (process.argv[1]?.endsWith('lunar-dates.mjs')) {
  const EARLY = range(1882, 1870), LATE = range(1850, 1826), LENGTH = range(40, 15), text = (l) => l.map(signed).join(', ');
  const all = scenarios(range(1900, 1820), LENGTH), sothic = all.filter((x) => EARLY.includes(x.first)), later = all.filter((x) => LATE.includes(x.first));

  // How often would dates that mean nothing fit as well? Each papyrus is moved by a random number of days.
  const near = new Map(); // day number -> offset, filled as needed
  const quick = (jd) => { if (!near.has(jd)) near.set(jd, offset(jd)); return near.get(jd); };
  let seed = 20261224; const random = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const TRIALS = 300, luck = { nine: 0, parker: 0 };
  for (let t = 0; t < TRIALS; t++) {
    const move = Object.fromEntries(Object.keys(DATES).map((k) => [k, Math.floor(random() * 29.53)])), cache = new Map();
    const get = (k, y) => { const key = k + y; if (!cache.has(key)) cache.set(key, DATES[k].map(([r, m, d]) => quick(civil(y - r + 1, m, d) + move[k]))); return cache.get(key); };
    if (scenarios(EARLY, LENGTH, get).some((x) => x.close === 9)) luck.nine++;
    const p = fit(['A', 'C'].flatMap((k) => get(k, 1878)).concat(['B', 'D'].flatMap((k) => get(k, 1842))));
    if (p.close >= 8) luck.parker++;
  }

  const row = (label, first, second) => { const one = ['A', 'C'].map((k) => offsets(k, first)[0]), two = ['B', 'D'].flatMap((k) => offsets(k, second)), f = fit([...one, ...two]); return { label, cells: [text(one), text(two), `${f.exact} of 9`, `${f.close} of 9`] }; };
  const alone = (docs) => range(1910, 1760).filter((y) => fit(docs.flatMap((k) => offsets(k, y))).close === docs.flatMap((k) => DATES[k]).length);
  const lengths = [18, 19, 20, 22, 25, 30, 33, 36, 39];
  const sothis = [['Memphis', 29.9], ['Lahun', 29.2], ['Thebes', 25.7], ['Elephantine', 24.1]].map(([label, lat]) => ({ label, cells: [8.6, 9.4].map((arc) => { const ys = range(1910, 1800).filter((y) => { const d = civil(y, 8, 16); return sirius(d, lat) >= arc && sirius(d - 1, lat) < arc; }); return `${ys[0] + 6}–${ys.at(-1) + 6}`; }) }));
  const THEBES = { lat: 25.7, lon: 32.6 };
  const risen = (day, lat, arc) => range(1600, 1480).filter((y) => { const d = civil(y, 11, day); return sirius(d, lat) >= arc && sirius(d - 1, lat) < arc; });
  const together = range(1600, 1481).map((y) => Math.abs(offset(civil(y, 11, 9), THEBES)) <= 1), eights = range(together.length - 8, 0).map((i) => together.slice(i, i + 8).some(Boolean));
  const ebers = [['Memphis', 29.9], ['Thebes', 25.7], ['Elephantine', 24.1]].map(([label, lat]) => { const [a, b] = [8.6, 9.4].map((arc) => risen(9, lat, arc)), six = [8.6, 9.4].flatMap((arc) => risen(6, lat, arc)); return { label, cells: [`${a[0]}–${a.at(-1)}`, `${b[0]}–${b.at(-1)}`, `${Math.max(a[0], b[0]) + 8}–${Math.min(a.at(-1), b.at(-1)) + 8}`, `${Math.max(...six)}–${Math.min(...six)}`] }; });
  const tests = [['Rule of Schoch, Lahun', {}], ['Rule of Maunder', { rule: 'maunder' }], ['Seen from Memphis', { lat: 29.9 }], ['Seen from Elephantine', { lat: 24.1, lon: 32.9 }], ['Crescent one degree easier to see', { add: -1 }], ['Crescent one degree harder to see', { add: 1 }]];
  const again = (label, where) => ({ label, cells: [text(['A', 'C'].flatMap((k) => offsets(k, 1878, where))), text(['B', 'D'].flatMap((k) => offsets(k, 1842, where)))] });
  const clock = [-1, 1].map((h) => { setShift(h); const r = again(`Delta T ${h > 0 ? 'one hour longer' : 'one hour shorter'}`, { add: 0 }); setShift(0); return r; });

  const tables = {
    lunarfit: { columns: ['A and C, days off', 'B and D, days off', 'Exact', 'Within one day'], rows: [row('Parker: 1878 and 1842', 1878, 1842), row('Same first year, 22 years later: 1878 and 1856', 1878, 1856), row('Nineteen years: 1878 and 1859', 1878, 1859), row('Low, 36 years: 1842 and 1806', 1842, 1806)], method: `Days from each date to the nearest computed beginning of a lunar month. A is ${LABEL.A}, B ${LABEL.B}, C ${LABEL.C}, D the six dates of ${LABEL.D}. A minus sign means that the computed month began earlier. Dates as read by Parker.` },
    lunarlength: { columns: ['Best fit for an accession in 1882–1870', 'First king has', 'Best fit for an accession in 1850–1826', 'First king has'], rows: lengths.map((n) => { const [a, b] = [sothic, later].map((l) => best(l.filter((x) => x.gap === n))); return { label: `${n} years`, cells: [a, b].flatMap((x) => [`${x.first}: ${x.exact} exact, ${x.close} within a day`, given(x)]) }; }), method: `Best of all ways to give papyri A, B and C to Senwosret III or to his successor, with D fixed to the successor. All nine dates come within a day in ${all.filter((x) => x.close === 9).length} of ${all.length.toLocaleString('en')} combinations of accession (1900–1820), distance (15–40 years) and assignment. In ${TRIALS} trials with each papyrus moved by a random number of days, at least one such fit turned up for an accession in 1882–1870 in ${luck.nine} (${Math.round((100 * luck.nine) / TRIALS)}%), and a fit as good as Parker’s for his own two years in ${luck.parker} (${((100 * luck.parker) / TRIALS).toFixed(1)}%).` },
    sothisplace: { columns: ['Sun 8.6° below the horizon', 'Sun 9.4° below the horizon'], rows: sothis, method: 'First year of Senwosret III, if the rising of Sirius on IV prt 16 of his year 7 was seen at each place. Both depths of the Sun are assumptions. A clearer sky or a sharper eye needs less.' },
    wagday: { columns: ['Year 18', 'Lunar day on II šmw 17', 'Lunar day 13 (Parker)', 'Lunar day 17 (reading in the corpus)'], rows: [1878, 1861, 1856, 1850, 1842, 1839, 1836].map((y) => { const day = 17 - offset(civil(y - 17, 10, 1)); const off = (want) => (day === want ? 'fits' : `${Math.abs(day - want)} ${Math.abs(day - want) === 1 ? 'day' : 'days'} off`); return { label: `Year 1 = ${y}`, cells: [String(y - 17), String(day), off(13), off(17)] }; }), method: 'Lunar day on which the Wag feast of year 18 (pBerlin 10016) fell, for several first years of its king. Same calculation as for the other papyri.' },
    ebersplace: { columns: ['Year 9, Sun 8.6° below the horizon', 'Year 9, Sun 9.4° below', 'Year 1 of the king', 'Year 9, if the day was 6 and not 9'], rows: ebers, method: 'Years BCE in which Sirius rose for the first time on III šmw 9 of the civil calendar, as in year 9 of the Ebers calendar. The depth of the Sun is an assumption, as in the table for the Twelfth Dynasty. Year 1 joins both depths. The last column shows how much a doubtful sign for the day would matter (Sun 8.6° to 9.4°).' },
    ebersmoon: { columns: ['Nearest new month to III šmw 9', 'The twelve entries “day 9”, days from the nearest new month'], rows: [...[1542, 1537, 1531, 1523, 1517, 1506].map((y) => ({ label: `Year 9 = ${y} BCE`, cells: [`${signed(offset(civil(y, 11, 9), THEBES))} days`, text(range(11, 0).reverse().map((i) => offset(civil(i < 2 ? y : y - 1, ((10 + i) % 12) + 1, 9), THEBES)))] })), { label: 'Any eight years running, 1600–1481', cells: [`${eights.filter(Boolean).length} of ${eights.length} such spans have a year within one day`, '–'] }], method: 'The first column asks whether a lunar month began on the day of the rising. The second takes the twelve entries of the calendar one after the other. The five days at the end of the civil year fall between the second and the third entry. Seen from Thebes, by the same rule for the last crescent as the tables above.' },
    lunartests: { columns: ['A and C from 1878, days off', 'B and D from 1842, days off'], rows: [...tests.map(([l, w]) => again(l, { add: 0, ...w })), ...clock], method: 'The same dates under other assumptions about how thin a crescent can be seen, from where, and how fast the Earth turned.' },
  };
  const out = JSON.stringify(tables, null, 1) + '\n';
  console.log(`A+C within a day: ${alone(['A', 'C']).join(' ')}\nB+D: ${alone(['B', 'D']).join(' ')}\nall for one king: ${alone(['A', 'B', 'C', 'D']).join(' ') || 'never'}\nB+C+D: ${alone(['B', 'C', 'D']).join(' ') || 'never'}`);
  console.log(`nine of nine: ${all.filter((x) => x.close === 9).map((x) => `${x.first}/${x.gap}(${given(x)})`).join(' ')}`);
  if (process.argv.includes('--check')) { const same = existsSync(OUT) && readFileSync(OUT, 'utf8') === out; console.log(same ? 'ok    lunar-tables.json' : 'FAIL  lunar-tables.json differs from what the calculation gives'); process.exit(same ? 0 : 1); }
  writeFileSync(OUT, out);
  for (const [k, t] of Object.entries(tables)) { console.log(`\n${k}\n${t.method}`); for (const r of t.rows) console.log(`  ${r.label}: ${r.cells.join(' | ')}`); }
}
