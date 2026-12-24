// How the word index writes a text down: one or a few characters for each word, commonest
// words first, "!" between sentences and "#" for a word that has no lemma number. The five
// characters that JSON or HTML would have to escape are left out. src/egyptology/corpus.ts reads it.
export const ALPHABET = [...Array(94)].map((_, i) => String.fromCharCode(33 + i)).filter((c) => !'!#"\\<>&'.includes(c));
export const [ONE, TWO] = [40, 38];
const B = ALPHABET.length;

/** Rank of a word (0 is the commonest) to its code. The first character says how many follow. */
export function encode(n) {
  if (n < ONE) return ALPHABET[n];
  if ((n -= ONE) < TWO * B) return ALPHABET[ONE + Math.floor(n / B)] + ALPHABET[n % B];
  n -= TWO * B;
  return ALPHABET[ONE + TWO + Math.floor(n / B / B)] + ALPHABET[Math.floor(n / B) % B] + ALPHABET[n % B];
}
