import type {
  Attestation, Claim, ClaimType, Concept, Confidence, Controversy, Equivalence, EvidenceItem, Gap, Note, ProjectData, Relation, RelationType, SourceMeta, SourceText, StatusEvent, VerificationStatus,
} from '../domain/types';
import { joinPages, matchQuotation, pageAt } from '../analysis/quoteMatch';
import passages from './passages.json';
import { DEMO_ID, demoPublications } from './publications';

/**
 * Demonstration project.
 *
 * Quotations are cut from public-domain transcriptions and re-matched against them
 * every time the project is built (and by tests and scripts/verify-demo.mjs).
 * Restatements, relations, comparisons and assessments are illustrative editorial
 * work and carry the origin "demo".
 */
const AT = '2026-12-01T09:00:00.000Z';

const texts: SourceText[] = passages.map((s) => ({ id: s.source, projectId: DEMO_ID, pages: s.pages }));
const sources: SourceMeta[] = passages.map((s) => ({
  id: s.source, projectId: DEMO_ID, publicationId: s.pub, name: `Excerpts (Project Gutenberg ebook ${s.ebook})`, kind: 'excerpt',
  pageCount: s.pages.length, charCount: s.pages.reduce((k, p) => k + p.text.length, 0), labelKind: 'section', hasFile: false,
  provenance: `Selected passages from the Project Gutenberg transcription, ebook ${s.ebook}. Lines were reflowed; italic marks and note numbers were removed. The transcription does not give the printed page numbers, so none are recorded.`, addedAt: AT,
}));

interface Spec {
  id: string; src: string; quote: string; says: string; type: ClaimType; concepts: string[]; discipline: string;
  confidence?: Confidence; status?: VerificationStatus; by?: string; period?: [number | null, number | null, string]; for?: string[]; against?: string[]; note?: string; statusNote?: string;
}

const VERIFIED_NOTE = 'Set by the editor of this demonstration to show how a completed check is recorded. Repeat the comparison yourself before relying on it.';

function claim(s: Spec): Claim {
  const text = texts.find((t) => t.id === s.src)!;
  const publicationId = passages.find((p) => p.source === s.src)!.pub;
  const m = matchQuotation(s.quote, joinPages(text.pages));
  const found = m.kind !== 'none';
  const status = s.status ?? 'located';
  const history: StatusEvent[] = [];
  if (m.kind === 'exact') history.push({ status: 'located', at: AT, by: 'system', note: 'The quotation was matched word for word in the attached excerpt.' });
  if (status !== 'located') history.push({ status, at: AT, by: 'demo', note: s.statusNote ?? VERIFIED_NOTE });
  const evidence = (list: string[] | undefined, stance: EvidenceItem['stance']): EvidenceItem[] =>
    (list ?? []).map((t, i) => ({ id: `${s.id}${stance === 'for' ? 'f' : 'a'}${i}`, stance, text: t, publicationId: stance === 'for' ? publicationId : undefined, origin: 'demo' }));
  return {
    id: s.id, projectId: DEMO_ID, publicationId, quotation: s.quote, anchor: found ? { sourceId: s.src, start: m.start, end: m.end } : undefined,
    normalized: s.says, normalizedOrigin: 'demo', attributedTo: s.by,
    locator: found ? pageAt(text.pages, m.start)!.label.replace(/ \([ivx]+\)$/, '') : undefined,
    type: s.type, discipline: s.discipline, periodStart: s.period?.[0], periodEnd: s.period?.[1], periodLabel: s.period?.[2],
    conceptIds: s.concepts, evidence: [...evidence(s.for, 'for'), ...evidence(s.against, 'against')],
    confidence: s.confidence ?? 'high', status, history, origin: 'demo', notes: s.note, createdAt: AT, updatedAt: AT,
  };
}

const EARLY: Spec['period'] = [-624, -480, 'Early Greek period'];
const THALES: Spec['period'] = [-624, -547, 'Lifetime of Thales'];
const [PHIL, SCI, HIST, CLASS, REL] = ['Philosophy', 'History of science', 'Ancient history', 'Classics', 'Religious studies'];
const K = { origin: 'dkorigin', geometry: 'dkgeometry', records: 'dkrecords', water: 'dkwater', borrowing: 'dkborrowing', pure: 'dkpure', priests: 'dkpriests', character: 'dkcharacter' };

const claims: Claim[] = ([
  { id: 'dc01', src: 'dsherodotus', quote: 'I think that thus the art of geometry was found out and afterwards came into Hellas also.', says: 'Geometry began in Egypt with the remeasurement of flooded land for taxation, and reached Greece later.', type: 'causal', concepts: [K.geometry, K.borrowing], discipline: HIST, status: 'verified', period: [-1900, -600, 'Egypt before Greek contact'], for: ['The king is said to have sent men to measure how much land each holder had lost to the river, so that the rent could be reduced in proportion.'], note: 'Herodotus marks this as his own opinion (“I think”), not as something the priests told him.' },
  { id: 'dc02', src: 'dsherodotus', quote: 'as touching the sun-dial and the gnomon and the twelve divisions of the day, they were learnt by the Hellenes from the Babylonians.', says: 'The Greeks learned the sundial, the gnomon and the twelvefold division of the day from the Babylonians.', type: 'historical', concepts: [K.records, K.borrowing], discipline: HIST, status: 'verified', period: [-700, -430, 'Archaic and early Classical Greece'] },
  { id: 'dc03', src: 'dsplato', quote: 'the love of knowledge, which is the special characteristic of our part of the world, or of the love of money, which may, with equal truth, be attributed to the Phoenicians and Egyptians.', says: 'Love of knowledge marks the Greeks as a people, while love of money marks the Phoenicians and Egyptians.', type: 'evaluative', concepts: [K.character], discipline: PHIL, confidence: 'moderate', period: [-430, -375, 'Plato’s own time'], note: 'The remark illustrates an argument about the soul and the city. It is not offered as history.' },
  { id: 'dc04', src: 'dsdiogenes', quote: 'Some say that the study of philosophy originated with the barbarians.', says: 'Philosophy began among non-Greek peoples.', type: 'causal', concepts: [K.origin, K.priests], discipline: PHIL, by: 'Unnamed authorities', status: 'insufficient', statusNote: 'Diogenes reports the view without saying who first held it. The excerpt cannot show how the original authors argued.', period: [null, -600, 'Before Greek philosophy'], for: ['The Magi, Chaldaeans, Gymnosophists and Druids are named as philosophers among other peoples, on the authority of Aristotle and Sotion.'] },
  { id: 'dc05', src: 'dsdiogenes', quote: 'those who say this, ignorantly impute to the barbarians the merits of the Greeks, from whom not only all philosophy, but even the whole human race in reality originated.', says: 'Those who trace philosophy to foreign peoples credit them with a Greek achievement.', type: 'historiographical', concepts: [K.origin], discipline: PHIL, status: 'verified', period: [null, -600, 'Before Greek philosophy'], for: ['Musaeus and Linus, both placed in Greece, are said to have taught about the origin of the gods and of all things.'] },
  { id: 'dc06', src: 'dsdiogenes', quote: 'thus did philosophy arise among the Greeks, and indeed its very name shows that it has no connection with the barbarians.', says: 'The Greek name of philosophy proves that it arose in Greece.', type: 'causal', concepts: [K.origin], discipline: PHIL, period: [null, -600, 'Before Greek philosophy'], for: ['The word itself is Greek.'], against: ['A Greek name shows who coined the term, not who first practised what it names.'] },
  { id: 'dc07', src: 'dsgrote', quote: 'the hypothesis of an ancient and highly instructed body of priests, having their origin either in Egypt or in the East, and communicating to the rude and barbarous Greeks religious, physical, and historical knowledge under the veil of symbols', says: 'Learned priests from Egypt or the East taught the early Greeks religion, physics and history in symbolic form.', type: 'causal', concepts: [K.priests, K.borrowing], discipline: CLASS, by: 'Friedrich Creuzer', confidence: 'moderate', period: [-1500, -700, 'Greek prehistory'], note: 'Creuzer’s view as summarized by an opponent. His own work is not in this library.' },
  { id: 'dc08', src: 'dsgrote', quote: 'this theory, though advocated by several learned men, has been shown to be unsupported and erroneous.', says: 'The theory that Eastern priests instructed the early Greeks has no evidence behind it and is wrong.', type: 'historiographical', concepts: [K.priests, K.borrowing], discipline: CLASS, status: 'verified', period: [-1500, -700, 'Greek prehistory'], for: ['The mysteries cannot safely be dated even as early as Hesiod, and they contained no secret teaching.'] },
  { id: 'dc09', src: 'dsgrote', quote: 'was in reality first intruded into them by the unconscious fancies of later interpreters.', says: 'The hidden doctrine found in Greek myths was read into them by later interpreters.', type: 'methodological', concepts: [K.priests], discipline: CLASS, period: [-700, 300, 'Greek and Roman antiquity'], for: ['Allegory let educated readers avoid taking the old myths literally.'] },
  { id: 'dc10', src: 'dsschwegler', quote: 'The Oriental--Chinese and Hindoo--so named philosophies,--but which are rather theologies or mythologies,--and the mythic cosmogonies of Greece, in its earliest periods, are, therefore, excluded from our more definite problem.', says: 'Chinese and Indian thought is theology or mythology, so it lies outside the history of philosophy.', type: 'definitional', concepts: [K.origin], discipline: PHIL, period: [null, -600, 'Before Greek philosophy'], against: ['The conclusion follows from the definition adopted at the outset. No Chinese or Indian text is examined in the passage.'] },
  { id: 'dc11', src: 'dsschwegler', quote: 'he made the first attempt to establish his physical principle, without resorting to a mythical representation, and, therefore, brought into philosophy a scientific procedure.', says: 'Thales began philosophy because he explained nature without myth, not because he chose water.', type: 'interpretive', concepts: [K.water, K.origin], discipline: PHIL, status: 'verified', period: THALES, for: ['Aristotle connects Thales with earlier “theologians” who also made water the origin of things, so the choice of water was not new.'] },
  { id: 'dc12', src: 'dscocker', quote: 'The travels of Pythagoras are altogether mythical, the mere invention of Alexandrian writers, who believed that all wisdom flowed from the East.', says: 'The Eastern travels of Pythagoras were invented by Alexandrian writers.', type: 'historical', concepts: [K.borrowing], discipline: REL, period: [-570, -495, 'Lifetime of Pythagoras'] },
  { id: 'dc13', src: 'dscocker', quote: 'Greek philosophy was unquestionably a development of Reason alone.', says: 'Greek philosophy developed from reason alone and owed nothing to foreign teaching.', type: 'causal', concepts: [K.origin], discipline: REL, confidence: 'moderate', period: [-600, -322, 'Thales to Aristotle'], note: '“Owed nothing to foreign teaching” is inferred from the surrounding argument, which is mainly against a Jewish source.' },
  { id: 'dc14', src: 'dsrawlinson', quote: 'To Babylonia, far more than to Egypt, we owe the art and learning of the Greeks. It was from the East, not from Egypt, that Greece derived her architecture, her sculpture, her science, her philosophy, her mathematical knowledge--in a word, her intellectual life.', says: 'Greece took its whole intellectual life, philosophy included, from the East, and chiefly from Babylonia.', type: 'causal', concepts: [K.borrowing, K.origin], discipline: HIST, status: 'verified', period: [-1000, -500, 'Babylonia and archaic Greece'], against: ['The passage lists Babylonian achievements but gives no route by which philosophy could have travelled.'] },
  { id: 'dc25', src: 'dsrawlinson', quote: 'It is scarcely too much to say that, but for Babylon, real civilization might not yet have dawned upon the earth.', says: 'Without Babylon, real civilization might still not exist.', type: 'evaluative', concepts: [K.borrowing], discipline: HIST, status: 'disputed', statusNote: 'Wording taken from the quotation in Williams (1904). The attached text of Rawlinson reads “might not even yet have dawned”. Which edition Williams used has not been checked.', period: [-2000, -500, 'Babylonia'], note: 'Recorded in the wording that Williams transmits, to show how a misquotation appears during verification. Williams also omits, with points of ellipsis, the sentence “To Babylonia, far more than to Egypt, we owe the art and learning of the Greeks.”' },
  { id: 'dc15', src: 'dsnietzsche', quote: 'Nothing is more foolish than to swear by the fact that the Greeks had an aboriginal culture; no, they rather absorbed all the culture flourishing among other nations, and they advanced so far, just because they understood how to hurl the spear further from the very spot where another nation had let it rest.', says: 'The Greeks excelled because they absorbed foreign culture and carried it further.', type: 'interpretive', concepts: [K.borrowing, K.origin], discipline: PHIL, status: 'verified', period: EARLY },
  { id: 'dc16', src: 'dsnietzsche', quote: 'The questions as to the beginning of philosophy are quite negligible, for everywhere in the beginning there is the crude, the unformed, the empty and the ugly; and in all things only the higher stages come into consideration.', says: 'Where philosophy began does not matter, because only its developed stages deserve study.', type: 'methodological', concepts: [K.origin], discipline: PHIL, period: EARLY },
  { id: 'dc17', src: 'dsbenn', quote: 'the rival explanations are based on nothing stronger than superficial analogies and accidental coincidences.', says: 'Theories of Eastern origin rest on superficial resemblances.', type: 'methodological', concepts: [K.borrowing], discipline: PHIL, status: 'verified', period: EARLY, for: ['The critics disagree with one another about which Eastern source was used.', 'Zeller is credited with having shown that the hypotheses lack internal and external evidence.'] },
  { id: 'dc18', src: 'dsbenn', quote: 'The oldest and best authorities, Plato and Aristotle, knew nothing about such a derivation of Greek thought from Eastern sources.', says: 'Plato and Aristotle did not know of any Eastern origin for Greek thought.', type: 'historical', concepts: [K.origin, K.borrowing], discipline: PHIL, period: [-430, -322, 'Plato and Aristotle'], against: ['Diogenes Laertius cites a book on Magic by Aristotle among the authorities for foreign philosophers. Whether that lost book was Aristotle’s would have to be established first.'] },
  { id: 'dc19', src: 'dsbenn', quote: 'Greek philosophy in its historical evolution exhibits a perfectly natural and spontaneous progress from simpler to more complex forms, and that system grew out of system by a strictly logical process of extension, analysis, and combination.', says: 'Greek philosophy shows an internal, logical development that needs no outside source.', type: 'causal', concepts: [K.origin], discipline: PHIL, period: [-600, -322, 'Thales to Aristotle'], for: ['The rest of the work is offered as the demonstration, “chiefly under the guidance of Zeller”.'] },
  { id: 'dc20', src: 'dsbenn', quote: 'on the whole he classes them among the races exclusively devoted to money-making, and in aptitude for philosophy he places them far below the Greeks.', says: 'Plato admired Egyptian institutions but thought the Egyptians unfit for philosophy.', type: 'interpretive', concepts: [K.character], discipline: PHIL, period: [-430, -347, 'Lifetime of Plato'] },
  { id: 'dc36', src: 'dsbenn', quote: 'No Greek of the early period except those regularly domiciled in Susa seems to have been acquainted with any language but his own.', says: 'Early Greeks did not learn foreign languages.', type: 'historical', concepts: [K.borrowing], discipline: PHIL, confidence: 'moderate', period: EARLY },
  { id: 'dc21', src: 'dssayce', quote: 'Nu was the exact equivalent of the Babylonian Mummu. Both denote that watery chaos out of which, it was believed, all things have come.', says: 'Egyptian Nu and Babylonian Mummu are the same idea: a watery chaos from which everything came.', type: 'interpretive', concepts: [K.water], discipline: REL, period: [-2500, -600, 'Pharaonic Egypt and Babylonia'] },
  { id: 'dc22', src: 'dssayce', quote: 'I do not see how we can avoid the conclusion that between the Ennead of Heliopolis with its theory of cosmology, and the cosmological doctrines of Babylonia, a connection of some sort must have existed.', says: 'The cosmologies of Heliopolis and Babylonia must be historically connected.', type: 'causal', concepts: [K.water, K.borrowing], discipline: REL, period: [-2500, -600, 'Pharaonic Egypt and Babylonia'], for: ['A watery chaos suits Babylonia, which lies by the sea, but not Egypt, where the river was regular and beneficent.'] },
  { id: 'dc37', src: 'dswilliams', quote: 'The science of geometry, Herodotus assures us, was invented in Egypt.', says: 'Geometry was invented in Egypt, as Herodotus reports.', type: 'historiographical', concepts: [K.geometry, K.borrowing], discipline: SCI, status: 'verified', period: [-1900, -600, 'Egypt before Greek contact'] },
  { id: 'dc23', src: 'dswilliams', quote: 'the magical prevision of the father of Greek thought was but a reflex of Oriental wisdom.', says: 'Thales’ eclipse prediction depended on Babylonian or Egyptian records.', type: 'causal', concepts: [K.records, K.borrowing], discipline: SCI, period: THALES, for: ['Foretelling an eclipse required a long series of observations, which existed in Egypt and above all in Babylonia.'], against: ['The author himself doubts whether Thales predicted the eclipse in any precise sense.'] },
  { id: 'dc24', src: 'dswilliams', quote: 'Even his famous cosmogonic guess, according to which water is the essence of all things and the primordial element out of which the earth was developed, is but an elaboration of the Babylonian conception.', says: 'Thales’ doctrine of water elaborates a Babylonian idea.', type: 'causal', concepts: [K.water, K.borrowing], discipline: SCI, confidence: 'high', period: THALES },
  { id: 'dc26', src: 'dswilliams', quote: 'when we consider the baleful influence of these superstitions, we may almost question whether we might not reverse Canon Rawlinson\'s estimate and say that perhaps but for Babylonia real civilization, based on the application of true science, might have dawned upon the earth a score of centuries before it did.', says: 'Babylonian superstition may have delayed science rather than founded it.', type: 'evaluative', concepts: [K.borrowing, K.priests], discipline: SCI, confidence: 'low', period: [-2000, -500, 'Babylonia'], note: 'Heavily hedged. The next sentence concedes: “perhaps this estimate is unjust.”' },
  { id: 'dc27', src: 'dswilliams', quote: 'Receptivity is the first prerequisite to progressive thinking, and that Thales reached out after and imbibed portions of Oriental wisdom argues in itself for the creative character of his genius.', says: 'Borrowing from the East is a sign of Thales’ originality, not evidence against it.', type: 'interpretive', concepts: [K.borrowing, K.geometry], discipline: SCI, status: 'verified', period: THALES },
  { id: 'dc28', src: 'dslibby', quote: 'This abstract and general view (though perhaps suggested by the Babylonian belief that the world originated in a watery chaos, or by the teaching of Egyptian priests) was preëminently Greek', says: 'Thales may have taken the idea of water from the East, but its abstract form was Greek.', type: 'interpretive', concepts: [K.water, K.borrowing, K.pure], discipline: SCI, period: THALES },
  { id: 'dc29', src: 'dslibby', quote: 'For the Egyptians, geometry was concerned with surfaces and dimensions, with areas and cubical contents; for the Greek, with his powers of abstraction, it became a study of line and angle.', says: 'Egyptian geometry measured things, whereas Greek geometry studied abstract lines and angles.', type: 'interpretive', concepts: [K.geometry, K.pure], discipline: SCI, period: [-1700, -300, 'Middle Kingdom Egypt to Euclid'] },
  { id: 'dc30', src: 'dsburnet', quote: 'Unless we are to use the term in so wide a sense as to empty it of all special meaning, there is no evidence that philosophy has ever come into existence anywhere except under Greek influences.', says: 'In any strict sense of the word, philosophy has arisen only under Greek influence.', type: 'historical', concepts: [K.origin], discipline: PHIL, status: 'verified', period: [-600, 300, 'Antiquity'], for: ['Pantheism of the Upanishads is classed as mystical speculation, not philosophy.', 'Indian philosophical systems are dated after the conquest of Alexander.'], against: ['The result depends on the strict sense chosen for “philosophy”, which the sentence itself concedes.'] },
  { id: 'dc31', src: 'dsburnet', quote: 'The barrier of language was sufficient to prevent any intercourse on important subjects, for neither the Greeks nor the Indians cared to learn any language but their own.', says: 'Greeks and Indians could not exchange ideas because neither learned the other’s language.', type: 'causal', concepts: [K.borrowing], discipline: PHIL, confidence: 'moderate', period: [-326, 100, 'After Alexander'] },
  { id: 'dc32', src: 'dsheath', quote: 'The Greeks of course took what they could in the shape of elementary facts in geometry and astronomy from the Egyptians and Babylonians.', says: 'The Greeks borrowed elementary facts of geometry and astronomy from Egypt and Babylonia.', type: 'historical', concepts: [K.geometry, K.records, K.borrowing], discipline: SCI, status: 'verified', period: EARLY },
  { id: 'dc33', src: 'dsheath', quote: 'Fortunately for the Greeks, they had no organized priesthood; untrammelled by prescription, traditional dogmas or superstition, they could give their reasoning faculties free play.', says: 'Greek science could grow because no priesthood controlled learning.', type: 'causal', concepts: [K.priests, K.character], discipline: SCI, period: EARLY, for: ['In Egypt and Babylonia science is said to have been the monopoly of priests, whose results hardened into ritual.'] },
  { id: 'dc34', src: 'dsheath', quote: 'there is no sign that they knew the general property of a right-angled triangle (= Eucl. I. 47), of which this is a particular case, or that they proved any general theorem in geometry.', says: 'Egyptian sources contain no general theorem and no proof.', type: 'historical', concepts: [K.geometry, K.pure], discipline: SCI, period: [-1700, -600, 'Egypt from the Rhind Papyrus'], for: ['The Papyrus Rhind and other documents consist mainly of practical rules for areas and volumes.'] },
  { id: 'dc35', src: 'dsheath', quote: 'It is most likely therefore that Thales had heard of this period, and that his prediction was based upon it.', says: 'Thales probably used the Babylonian eclipse cycle of 223 lunations.', type: 'historical', concepts: [K.records, K.borrowing], discipline: SCI, confidence: 'moderate', status: 'unverified', statusNote: 'The wording was matched automatically. The reading of “this period” depends on the preceding sentence and has not been reviewed.', period: [-600, -585, 'Before the eclipse of 585 BCE'], for: ['Babylonian observers had found that eclipses recur after 223 lunations.'] },
] as Spec[]).map(claim);

const rel = (id: string, from: string, type: RelationType, to: string, rationale: string, evidence?: [quote: string, pub: string, locator: string]): Relation => ({
  id, projectId: DEMO_ID, from, to, type, rationale, basis: evidence ? 'documented' : 'inferred',
  evidenceQuote: evidence?.[0], evidencePublicationId: evidence?.[1], evidenceLocator: evidence?.[2], origin: 'demo', createdAt: AT,
});

const relations: Relation[] = [
  rel('dr01', 'dc05', 'contradicts', 'dc04', 'Diogenes sets out the foreign-origin view and then rejects it by name.', ['But those who say this, ignorantly impute to the barbarians the merits of the Greeks', 'dbdiogenes', 'Book I, Introduction, § III']),
  rel('dr02', 'dc06', 'supports', 'dc05', 'The argument from the word is offered as the conclusion of the same case.', ['And thus did philosophy arise among the Greeks', 'dbdiogenes', 'Book I, Introduction, § IV']),
  rel('dr03', 'dc08', 'criticizes', 'dc07', 'Grote names Creuzer’s hypothesis and rejects it.', ['But this theory, though advocated by several learned men, has been shown to be unsupported and erroneous.', 'dbgrote', 'Part I, ch. XVI']),
  rel('dr04', 'dc09', 'challenges-assumption', 'dc07', 'Creuzer’s theory assumes that the myths once carried a doctrine. Grote says that the doctrine was added later.', ['The doctrine, supposed to have been originally symbolized and subsequently overclouded, in the Greek mythes, was in reality first intruded into them', 'dbgrote', 'Part I, ch. XVI']),
  rel('dr05', 'dc26', 'criticizes', 'dc25', 'Williams quotes Rawlinson’s estimate and proposes its reverse.', ['we may almost question whether we might not reverse Canon Rawlinson\'s estimate', 'dbwilliams', 'Book I, ch. III']),
  rel('dr06', 'dc01', 'influences', 'dc37', 'Williams cites Herodotus as his authority. The dependence is stated, so this is influence and not resemblance.', ['The science of geometry, Herodotus assures us, was invented in Egypt.', 'dbwilliams', 'Book I, ch. V']),
  rel('dr07', 'dc20', 'reinterprets', 'dc03', 'Benn reports that Plato ranked the Egyptians low in aptitude for philosophy. Republic 436a is the likely source, but the excerpt names no passage, so the link is recorded as inferred. Plato’s remark is an illustration; Benn makes it a considered judgement.'),
  rel('dr08', 'dc12', 'supports', 'dc13', 'Removing Pythagoras’ travels removes one supposed channel of Eastern teaching.'),
  rel('dr09', 'dc13', 'contradicts', 'dc04', 'If philosophy is a product of reason among the Greeks alone, it did not begin elsewhere.'),
  rel('dr10', 'dc15', 'challenges-assumption', 'dc14', 'Rawlinson treats derivation as an explanation. Nietzsche grants the borrowing and denies that it explains the achievement. There is no sign that he had Rawlinson in mind.'),
  rel('dr11', 'dc15', 'revises', 'dc13', 'Foreign material is accepted, while the achievement is still credited to the Greeks.'),
  rel('dr12', 'dc16', 'challenges-assumption', 'dc04', 'The dispute over priority assumes that beginnings are important. Nietzsche denies it.'),
  rel('dr13', 'dc17', 'criticizes', 'dc14', 'Benn’s objection to arguments from resemblance applies to Rawlinson’s claim about philosophy. He does not name Rawlinson here.'),
  rel('dr14', 'dc18', 'supports', 'dc19', 'The silence of the earliest witnesses is used to clear the ground for an internal account.'),
  rel('dr15', 'dc19', 'extends', 'dc13', 'Cocker asserts that reason alone was at work. Benn adds how: each system grew logically out of the last.'),
  rel('dr16', 'dc01', 'challenges-assumption', 'dc18', 'Herodotus is earlier than Plato and does report a foreign origin, but for geometry and not for philosophy. The conflict is therefore only partial.'),
  rel('dr17', 'dc36', 'supports', 'dc17', 'Without a shared language there was no obvious channel for doctrine.'),
  rel('dr18', 'dc31', 'similar', 'dc36', 'Both argue from a language barrier, for different regions and centuries. Nothing in the excerpts shows that Burnet had Benn in mind.'),
  rel('dr19', 'dc24', 'contradicts', 'dc11', 'For Schwegler the step beyond myth is what makes Thales a philosopher. For Williams the doctrine remains an elaboration of a myth.'),
  rel('dr20', 'dc21', 'evidence-for', 'dc24', 'Sayce describes the Babylonian watery chaos that Williams’ argument needs. He shows what the idea was, not that it reached Miletus.'),
  rel('dr21', 'dc28', 'revises', 'dc24', 'Libby allows an Eastern suggestion but places the abstraction on the Greek side.'),
  rel('dr22', 'dc28', 'supports', 'dc11', 'Both locate Thales’ importance in the form of his explanation and not in the choice of water.'),
  rel('dr23', 'dc34', 'supports', 'dc29', 'The absence of general theorems in the Egyptian documents is the evidence that Libby’s contrast requires.'),
  rel('dr24', 'dc34', 'revises', 'dc37', 'Heath accepts practical measurement in Egypt, but finds no sign there of geometry as demonstrated knowledge.'),
  rel('dr25', 'dc32', 'supports', 'dc37', 'Heath accepts that elementary facts of geometry came from Egypt.'),
  rel('dr26', 'dc02', 'evidence-for', 'dc32', 'Herodotus is an ancient witness for the transfer of astronomical instruments from Babylonia.'),
  rel('dr27', 'dc35', 'supports', 'dc23', 'Heath names the specific period, 223 lunations, that would make Williams’ inference work.'),
  rel('dr28', 'dc33', 'challenges-assumption', 'dc07', 'Creuzer makes priests the teachers of Greece. Heath makes the absence of priests the reason for Greek success.'),
  rel('dr29', 'dc30', 'contradicts', 'dc14', 'Rawlinson lists philosophy among the things Greece took from the East. Burnet finds no evidence of philosophy without Greek influence.'),
  rel('dr30', 'dc30', 'supports', 'dc10', 'Both exclude Indian speculation by definition. Burnet, unlike Schwegler, allows that a genuine Indian philosophy came later.'),
  rel('dr31', 'dc27', 'similar', 'dc15', 'Both treat productive borrowing as the mark of Greek originality. Nietzsche’s essay was unpublished when he wrote it, and Williams does not mention it, so resemblance is all that can be recorded.'),
  rel('dr32', 'dc23', 'supports', 'dc14', 'A Babylonian source for Greek astronomy fits Rawlinson’s general thesis, although Williams criticizes him elsewhere.'),
];

const att = (id: string, term: string, language: string, tradition: string, period: [number, number, string], meaning: string, context: string, publicationId: string, locator: string, claimIds: string[]): Attestation => ({
  id, term, language, tradition, periodStart: period[0], periodEnd: period[1], periodLabel: period[2], meaning, context, publicationId, locator, claimIds, origin: 'demo',
});
const cmp = (id: string, a: string, b: string, judgement: Equivalence, reasoning: string) => ({ id, a, b, judgement, reasoning, origin: 'demo' as const });
const concept = (id: string, name: string, scopeNote: string, attestations: Attestation[] = [], comparisons: Concept['comparisons'] = []): Concept => ({ id, projectId: DEMO_ID, name, scopeNote, attestations, comparisons, createdAt: AT });

const concepts: Concept[] = [
  concept(K.origin, 'Origin of philosophy', 'Where, when and in what sense philosophy began. Much of the disagreement turns on what the word is allowed to cover.', [
    att('daphil1', 'philosopheōn', 'Ancient Greek', 'Ionian Greek', [-430, -430, '5th century BCE'], 'Travelling “as a philosopher”: love of travel for the sake of the wonders to be seen abroad.', 'Said of Solon by Croesus in Herodotus 1.30, as explained by Burnet.', 'dbburnet', 'Philosophy', []),
    att('daphil2', 'philosophy (of the barbarians)', 'Ancient Greek, in translation', 'Greek biography of the Roman period', [200, 250, '3rd century CE'], 'The learning of priestly and wise men among any people: Magi, Chaldaeans, Gymnosophists, Druids.', 'The view that Diogenes reports in order to reject it.', 'dbdiogenes', 'Book I, Introduction, § I', ['dc04']),
    att('daphil3', 'philosophy', 'German, in translation', 'German histories of philosophy', [1848, 1848, 'Mid-19th century'], 'The search for a final ground of being, pursued in a philosophical and not a religious way.', 'Used to begin the history with Thales and to leave out China and India.', 'dbschwegler', 'Section II', ['dc10']),
  ], [
    cmp('dxphil1', 'daphil1', 'daphil2', 'distinct', 'Curiosity about foreign lands is an attitude; the learning of the Magi is a body of doctrine held by a class of experts. The shared word hides the difference.'),
    cmp('dxphil2', 'daphil2', 'daphil3', 'partial', 'Both concern doctrines about first principles. Schwegler’s requirement that they be independent of religion removes most of the examples Diogenes lists.'),
  ]),
  concept(K.water, 'Primeval water', 'Water, or a watery chaos, as that from which the world came. The sources disagree on whether the Egyptian, Babylonian and Greek versions are one idea.', [
    att('dawat1', 'Nu', 'Egyptian', 'Egyptian, Heliopolis', [-2500, -600, 'Pharaonic period'], 'The watery chaos that precedes the creator god Tum.', 'A deity in a genealogy of gods. Sayce finds the idea unexpected in a land with so regular a river.', 'dbsayce', 'Part I, lecture IV', ['dc21', 'dc22']),
    att('dawat2', 'Mummu', 'Akkadian', 'Babylonian', [-2000, -500, 'Babylonian period'], 'The watery chaos from which the first divine pairs came.', 'As described by Sayce, who connects it with the waters of the Persian Gulf.', 'dbsayce', 'Part I, lecture IV', ['dc21', 'dc24']),
    att('dawat3', 'water, as principle', 'Ancient Greek, in translation', 'Milesian Greek', [-600, -547, 'Early 6th century BCE'], 'The “original ground” of all things, from which everything arises and to which it returns.', 'Not a god and not only a beginning: water is what things are. No writing by Thales survives in this library, so the wording is Schwegler’s.', 'dbschwegler', 'Section IV, 1', ['dc11', 'dc24', 'dc28']),
  ], [
    cmp('dxwat1', 'dawat1', 'dawat2', 'partial', 'Sayce calls them exact equivalents. He also notes that in Egypt a creator god stands between the chaos and the first elements, which the Babylonian scheme lacks.'),
    cmp('dxwat2', 'dawat2', 'dawat3', 'not-assessed', 'Williams treats the Greek doctrine as an elaboration of the Babylonian one, and Libby as different in kind. The comparison needs the cuneiform text and Aristotle’s testimony, neither of which is attached.'),
  ]),
  concept(K.geometry, 'Geometry', 'From measuring land to proving theorems. The sources use one word for both.', [
    att('dageo1', 'geometry, as land measurement', 'Ancient Greek, on Egyptian practice', 'Egyptian, seen from Greece', [-1900, -600, 'Before Greek contact'], 'Finding out by measurement how much land a holder has lost, so that the rent can be adjusted.', 'Herodotus’ explanation of how the art was discovered.', 'dbherodotus', '2.109', ['dc01', 'dc37']),
    att('dageo2', 'geometry, as study of line and angle', 'English, on Greek practice', 'Greek mathematics', [-600, -300, 'Thales to Euclid'], 'General truths about lines and angles, formulated apart from any particular field or vessel.', 'Libby’s contrast with Egyptian practice; Heath adds that no general theorem is found in the Egyptian documents.', 'dblibby', 'ch. II', ['dc29', 'dc34']),
  ], [
    cmp('dxgeo1', 'dageo1', 'dageo2', 'partial', 'The two share problems and results, such as the area of a field or a right angle from sides of 3, 4 and 5. They differ in aim: a sufficient measurement in one case, a general proof in the other.'),
  ]),
  concept(K.borrowing, 'Cultural borrowing', 'Transfer of knowledge between peoples, and what it does or does not imply about originality.'),
  concept(K.records, 'Astronomical records', 'Observations, instruments and cycles that could be handed on.'),
  concept(K.pure, 'Pure and practical knowledge', 'The contrast between general or abstract knowledge and rules for use.'),
  concept(K.priests, 'Priesthood and learning', 'Priests as keepers, teachers or obstacles of knowledge.'),
  concept(K.character, 'National character', 'Explanations that appeal to the supposed nature of a people. Common in these sources; recorded here as an object of study, not as an accepted explanation.'),
];

const controversies: Controversy[] = [
  {
    id: 'dvphilosophy', projectId: DEMO_ID, title: 'Was Greek philosophy imported?', centralQuestion: 'Did philosophy reach the Greeks from Egypt or the Near East, arise among them independently, or arise from their use of borrowed material?',
    positions: [
      { id: 'dp11', label: 'Foreign origin', summary: 'Philosophy, or the learning from which it grew, came to Greece from older civilizations.', claimIds: ['dc04', 'dc07', 'dc14'] },
      { id: 'dp12', label: 'Independent origin', summary: 'Philosophy arose among the Greeks, and arguments for a foreign source fail.', claimIds: ['dc05', 'dc06', 'dc08', 'dc13', 'dc17', 'dc18', 'dc19', 'dc30'] },
      { id: 'dp13', label: 'Transformation of borrowed material', summary: 'The Greeks borrowed freely, and what they did with the material is what matters.', claimIds: ['dc15', 'dc27'] },
    ],
    methodological: [
      'Definition or discovery: Schwegler and Burnet exclude Eastern thought partly by how they define philosophy, whereas Diogenes’ unnamed authorities count any body of priestly learning.',
      'Resemblance or transmission: Rawlinson argues from what Babylonia possessed, while Benn asks for evidence of a channel.',
      'Whether origins matter at all: Nietzsche rejects the question that the others are trying to answer.',
    ],
    unresolved: [
      'Which channel, if any, could have carried doctrine and not only techniques?',
      'How much weight can the silence of Plato and Aristotle bear?',
      'None of the sources here quotes an Egyptian or Babylonian text on the point at issue.',
    ],
    consensusNote: 'More claims in this sample support an independent origin. That reflects which public-domain books were chosen, most of them by British, German and American writers between 1846 and 1921. It is not evidence that the position is correct.',
    origin: 'demo', createdAt: AT, updatedAt: AT,
  },
  {
    id: 'dvwater', projectId: DEMO_ID, title: 'Thales and the primeval water', centralQuestion: 'Is Thales’ doctrine that all things are water a version of an older Near Eastern myth, or a new kind of explanation?',
    positions: [
      { id: 'dp21', label: 'Continuation of a myth', summary: 'The doctrine elaborates the Babylonian idea of a watery chaos.', claimIds: ['dc21', 'dc24'] },
      { id: 'dp22', label: 'A new kind of explanation', summary: 'Whatever suggested water, explaining nature without myth was new.', claimIds: ['dc11', 'dc28'] },
    ],
    methodological: ['Content or form: Williams compares what is said about water, whereas Schwegler and Libby compare the way it is argued for.'],
    unresolved: ['No text by Thales is available, so every reading depends on later reports.', 'No source in this project shows how a Babylonian cosmology would have been known at Miletus.'],
    origin: 'demo', createdAt: AT, updatedAt: AT,
  },
  {
    id: 'dvgeometry', projectId: DEMO_ID, title: 'What did Greek geometry owe to Egypt?', centralQuestion: 'Did the Greeks take over a science of geometry, or practical rules from which they made one?',
    positions: [
      { id: 'dp31', label: 'Geometry came from Egypt', summary: 'Geometry was discovered in Egypt and passed to Greece.', claimIds: ['dc01', 'dc37'] },
      { id: 'dp32', label: 'Only practical rules came from Egypt', summary: 'Egypt supplied facts and rules; general theorems and proof were Greek.', claimIds: ['dc29', 'dc32', 'dc34'] },
    ],
    methodological: ['Kinds of evidence: Herodotus offers an ancient opinion, whereas Heath relies on Egyptian documents such as the Papyrus Rhind.'],
    unresolved: ['The two sides may not disagree about facts, only about what deserves to be called geometry.'],
    consensusNote: 'Heath’s statement that there is “no sign” of general theorems describes the documents known to him in 1921.',
    origin: 'demo', createdAt: AT, updatedAt: AT,
  },
];

const gaps: Gap[] = [
  {
    id: 'dg01', projectId: DEMO_ID, key: 'demo:channel', kind: 'custom', title: 'What would count as evidence of a channel to Miletus?',
    reasoning: 'Williams and Libby both suggest that Babylonian or Egyptian ideas about water reached Thales. Neither excerpt says how. Benn and Burnet use the language barrier to argue against transmission, but Burnet’s point concerns India and Benn’s concerns the Greeks generally.',
    limitations: 'Based on short excerpts from six books. Later scholarship, including the three works on the reading list, was not consulted and may already deal with this at length. This is a question for further reading, not a claim to have found something new.',
    nextStep: 'Read West (1971) and Burkert (1992) for proposed routes of contact, and record the evidence they give before going further.',
    claimIds: ['dc24', 'dc28', 'dc31', 'dc36'], conceptIds: [K.water, K.borrowing], publicationIds: ['dbwest', 'dbburkert'], status: 'pursuing', origin: 'demo', comment: 'Begin with the period around 585 BCE.', createdAt: AT,
  },
];

const notes: Note[] = [
  {
    id: 'dn01', projectId: DEMO_ID, title: 'How to read this demonstration', createdAt: AT, updatedAt: AT,
    body: `This project follows one argument across some 2,300 years: did Greek philosophy and science come from Egypt and Babylonia?

## What is genuine

- Every quotation comes from a public-domain book and is matched against the attached excerpt.
- Every publication exists. The last three are a reading list; they were not consulted.

## What is illustrative

- Restatements, relations, comparisons and verification statuses were written for this sample. Read them critically.
- No printed page numbers are given, because the transcriptions do not record them. Section and chapter references are used instead.

## Things to try

1. Open the claim that Williams misquotes [[claim:dc25]] and look at the verification panel.
2. In the genealogy, compare the documented line from Herodotus to Williams with the broken line between Nietzsche and Williams.
3. In the timeline, look for claims argued in the nineteenth century about the sixth century BCE.

Several of these authors explain ideas by the character of nations or “races”. The sample keeps their words because that habit of explanation is part of the history being studied.`,
  },
  {
    id: 'dn02', projectId: DEMO_ID, title: 'Borrowing as a compliment', createdAt: AT, updatedAt: AT,
    body: `Two writers turn the borrowing argument round. For Nietzsche, the Greeks were great *because* they learned from others [[claim:dc15]]. Thirty years later Williams says much the same of Thales [[claim:dc27]].

It is tempting to draw a line of influence. I have not: Nietzsche left the essay unpublished, and Williams does not mention it. The two are recorded as **conceptually similar**, nothing more.

**To check:** when was the essay first printed, and could Williams have read it?`,
  },
];

export function buildDemo(): { data: ProjectData; texts: SourceText[] } {
  return structuredClone({
    data: {
      project: {
        id: DEMO_ID, title: 'Were Greek philosophy and science imported?', isDemo: true, discipline: 'Intellectual history',
        question: 'How have writers from Herodotus to Burnet explained the origin of Greek philosophy and science, and on what evidence?',
        description: 'Demonstration project. The quotations are real and come from public-domain texts. The restatements, relations and assessments are illustrative editorial work, not established scholarship.',
        questions: [
          { id: 'dq1', text: 'Which claims about foreign origins rest on ancient testimony, and which on resemblance?', status: 'partial', note: 'Geometry has a named ancient witness. For philosophy the witnesses are unnamed.' },
          { id: 'dq2', text: 'When authors disagree about where philosophy began, are they using the word in the same sense?', status: 'open' },
          { id: 'dq3', text: 'Does anyone in this debate quote an Egyptian or Babylonian source directly?', status: 'open' },
        ],
        createdAt: AT, updatedAt: AT,
      },
      publications: demoPublications, sources, annotations: [], claims, relations, concepts, controversies, gaps, notes, ancientSources: [], names: [], cases: [], findings: [], connections: [], tables: [], foundations: [],
    },
    texts,
  });
}
