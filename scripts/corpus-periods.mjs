// Puts a text of the corpus into one period, from the German date label the corpus gives it.
export const PERIODS = ['Old Kingdom', 'First Intermediate Period', 'Middle Kingdom', 'Second Intermediate Period', 'New Kingdom', 'Third Intermediate Period', 'Late Period and after', 'Not dated to one period'];
const [OK, FIP, MK, SIP, NK, TIP, LATE, NONE] = PERIODS.keys();

// Dynasties 1–12 of this finer scale only serve to read labels; they are merged at the end.
const RULERS = {
  [OK]: 'Djoser Netjeri Nebka Sanacht Sechemchet Snofru Cheops Djedefre Chefren Mykerinos Schepseskaf Tamphthis Userkaf Sahure Neferirkare Niuserre Menkauhor Djedkare Unas Teti Userkare Merenre',
  [MK]: 'Amenemhet Sesostris', [SIP]: 'Sebekhotep',
  [NK]: 'Ahmose Amenophis Echnaton Hatschepsut Thutmosis Tutanchamun Haremhab Ramses Sethos Merenptah Siptah Tausret Amenmesse',
  [TIP]: 'Scheschonq Tanutamon Siamun Pije Taharqa', [LATE]: 'Psammetich Apries Ptolem',
};
const DYNASTY = (n) => (n >= 3 && n <= 6 ? OK : n >= 7 && n <= 10 ? FIP : n <= 12 && n >= 11 ? MK : n >= 13 && n <= 17 ? SIP : n >= 18 && n <= 20 ? NK : n >= 21 && n <= 25 ? TIP : n >= 26 && n <= 30 ? LATE : undefined);
const WORDS = [['Altes Reich', OK], ['Erste Zwischenzeit', FIP], ['Herakleo', FIP], ['Mittleres Reich', MK], ['Zweite Zwischenzeit', SIP], ['Neues Reich', NK], ['Dritte Zwischenzeit', TIP], ['Spätzeit', LATE], ['Makedonen', LATE], ['römische', LATE], ['3. Jhdt. v', LATE], ['2. Jhdt. v', LATE], ['4. Viertel 4. Jhdt', LATE], ['6. Jhdt. v', LATE], ['4. Jhdt. v', LATE]];
const rulers = Object.entries(RULERS).flatMap(([p, names]) => names.split(' ').map((n) => [new RegExp(`(?<![\\p{L}\\p{N}_])${n}`, 'u'), Number(p)]));

function read(part) {
  const found = new Set();
  if (part.includes('Pepi') || part.includes('6. Dyn. nach')) found.add(OK);
  if (part.includes('9./10. Dyn')) return found.add(FIP);
  if (part.includes('vor der Reichseinigung') || part.includes('Intef')) found.add(FIP);
  if (part.includes('Mentuhotep')) found.add(MK);
  for (const [rx, p] of rulers) if (rx.test(part)) found.add(p);
  if (!found.size) {
    for (const m of part.matchAll(/(\d+)\.(?: ?\/ ?\d+\.)* ?(?:\/ ?(\d+)\. )?Dyn/g)) found.add(DYNASTY(Number(m[1])));
    for (const m of part.matchAll(/(\d+)\. \/ (\d+)\.(?: \/ (\d+)\.)? Dyn/g)) for (const x of m.slice(1)) if (x) found.add(DYNASTY(Number(x)));
  }
  if (!found.size) for (const [w, p] of WORDS) if (part.includes(w)) { found.add(p); break; }
  found.delete(undefined);
  return found;
}

export function periodOf(label) {
  const all = new Set(label.split(';').flatMap((part) => [...read(part)]));
  return all.size === 1 ? [...all][0] : NONE;
}
