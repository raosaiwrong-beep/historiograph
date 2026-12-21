// Which passages of which public-domain texts the demonstration project uses.
// `from` and `to` are the first and last words of each passage in the transcription.
export const SOURCE_BASE = 'https://www.gutenberg.org/cache/epub/';
export const PASSAGES = [
  { source: 'dsherodotus', pub: 'dbherodotus', id: 2707, pages: [
    { label: '2.109', from: '109. For this reason Egypt was cut up;', to: 'were learnt by the Hellenes from the Babylonians.' } ] },
  { source: 'dsplato', pub: 'dbplato', id: 1497, pages: [
    { label: '435e–436a', from: 'Must we not acknowledge, I said, that in each of us', to: 'be attributed to the Phoenicians and Egyptians.' } ] },
  { source: 'dsdiogenes', pub: 'dbdiogenes', id: 57342, pages: [
    { label: 'Book I, Introduction, § I', from: 'I. Some say that the study of philosophy', to: 'were called his priests and prophets.' },
    { label: 'Book I, Introduction, § III', from: 'III. But those who say this, ignorantly impute', to: 'returned to that same thing;' },
    { label: 'Book I, Introduction, § IV', from: 'IV. And thus did philosophy arise among the Greeks', to: 'he was murdered by women;[7]' } ] },
  { source: 'dsgrote', pub: 'dbgrote', id: 56342, pages: [
    { label: 'Part I, ch. XVI (i)', from: 'The allegorical interpretation of the mythes has been by several learned', to: 'the earliest mythes were turned.' },
    { label: 'Part I, ch. XVI (ii)', from: 'But this theory, though advocated by several learned men', to: 'included no recondite or esoteric teaching.[988]' },
    { label: 'Part I, ch. XVI (iii)', from: 'The doctrine, supposed to have been originally symbolized', to: 'character of the gods ought to be.' } ] },
  { source: 'dsschwegler', pub: 'dbschwegler', id: 41412, pages: [
    { label: 'Section II', from: 'A few words will suffice to define our problem', to: 'the science of the history of Christian doctrines.' },
    { label: 'Section IV, 1', from: '1. THALES.—At the head of the Ionic natural philosophers', to: 'explanation of nature.' } ] },
  { source: 'dscocker', pub: 'dbcocker', id: 27571, pages: [
    { label: 'ch. XV', from: 'The various attempts which have been made to trace the elevated theism', to: 'a development of Reason alone.[872]' } ] },
  { source: 'dsrawlinson', pub: 'dbrawlinson', id: 16164, pages: [
    { label: 'Fourth Monarchy, ch. VIII', from: 'Hers was apparently the genius which excogitated an alphabet', to: 'contented the aspirations of the species.' } ] },
  { source: 'dsnietzsche', pub: 'dbnietzsche', id: 51548, pages: [
    { label: '§ 1', from: 'True, it has been eagerly pointed out how much the Greeks could', to: 'The road towards the beginning always leads into barbarism' } ] },
  { source: 'dsbenn', pub: 'dbbenn', id: 57126, pages: [
    { label: 'ch. I', from: 'When the power and value of these primitive speculations', to: 'we shall now attempt to do.' },
    { label: 'ch. IV', from: 'Mr. Emerson, in one of the most penetrating criticisms', to: 'he places them far below the Greeks.' } ] },
  { source: 'dssayce', pub: 'dbsayce', id: 35856, pages: [
    { label: 'Part I, lecture IV', from: 'Between the Babylonian and the Egyptian schemes the differences are slight.', to: 'a connection of some sort must have existed.(57)' } ] },
  { source: 'dswilliams', pub: 'dbwilliams', id: 1705, pages: [
    { label: 'Book I, ch. III (i)', from: 'Let us now supplement this estimate of Babylonian influence', to: 'might not yet have dawned upon the earth."' },
    { label: 'Book I, ch. III (ii)', from: 'Babylonia impressed her superstitions on the Western world', to: 'perhaps this estimate is unjust.' },
    { label: 'Book I, ch. V (i)', from: 'That Thales was universally credited with having predicted the famous eclipse', to: 'an elaboration of the Babylonian conception.' },
    { label: 'Book I, ch. V (ii)', from: 'When we turn to the other field of thought with which the name of Thales is associated', to: 'the creative character of his genius.' } ] },
  { source: 'dslibby', pub: 'dblibby', id: 40706, pages: [
    { label: 'ch. II (i)', from: 'No sooner did the Greeks turn their attention to the sciences', to: 'it became a study of line and angle.' },
    { label: 'ch. II (ii)', from: 'We know very little of his purely speculative thought.', to: 'the basis or origin of all things.' } ] },
  { source: 'dsburnet', pub: 'dbburnet', id: 22259, pages: [
    { label: 'Philosophy (opening)', from: "The word 'philosophy' is Greek and so is the thing it denotes.", to: 'but it begins with science and not with religion.' },
    { label: 'Philosophy (the term)', from: 'By philosophy the Greeks meant a serious endeavour', to: 'which was so characteristic of the Ionian Greeks in the fifth century B. C.' } ] },
  { source: 'dsheath', pub: 'dbheath', id: 22259, pages: [
    { label: 'Mathematics and Astronomy (i)', from: 'The Greeks of course took what they could in the shape of elementary', to: 'science as a living thing susceptible of development without limit.' },
    { label: 'Mathematics and Astronomy (ii)', from: 'Greek geometry, as also Greek astronomy, begins with Thales', to: 'measures of corn, &c., of different shapes.' },
    { label: 'Mathematics and Astronomy (iii)', from: 'The Egyptians knew, too, that a triangle with its sides', to: 'or that they proved any general theorem in geometry.' },
    { label: 'Mathematics and Astronomy (iv)', from: 'In astronomy Thales predicted a solar eclipse', to: 'his prediction was based upon it.' } ] },
];

/**
 * The only alterations made to the transcriptions: lines are reflowed, the
 * underscores that mark italics are removed, and note markers are removed.
 */
export const clean = (s) => s
  .replace(/_([^_]+)_/g, '$1')
  .replace(/\[\d{1,3}\]/g, '')
  .replace(/\(\d{2}\)/g, '')
  .replace(/(sun-dial|gnomon) \d{2}\b/g, '$1')
  .replace(/\s+/g, ' ')
  .trim();

const flexible = (s) => new RegExp(s.trim().split(/\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+'));

export function cut(text, from, to) {
  const a = flexible(from).exec(text);
  if (!a) throw new Error(`Opening words not found: ${from}`);
  const rest = text.slice(a.index);
  const b = flexible(to).exec(rest);
  if (!b) throw new Error(`Closing words not found: ${to}`);
  return clean(rest.slice(0, b.index + b[0].length));
}

export async function loadSource(id, dir) {
  if (dir) return (await import('node:fs')).readFileSync(`${dir}/${id}.txt`, 'utf8');
  const res = await fetch(`${SOURCE_BASE}${id}/pg${id}.txt`);
  if (!res.ok) throw new Error(`Source text ${id} could not be downloaded (${res.status}).`);
  return res.text();
}
