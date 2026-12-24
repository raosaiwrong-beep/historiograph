import type {
  Certainty, ClaimType, Confidence, CorpusFinding, CruxKind, Equivalence, EvidenceKind, FoundationKind, Gap, GapKind, InferenceStrength, LanguageNote, ModuleId, NameKind, Origin, Proposal, PublicationType, Rating, RelationType, ShiftCause, SourceCategory, Standing, SourceEvent, TextVersionKind, VerificationStatus,
  ResearchQuestion,
} from './types';

export interface Term<T extends string> { value: T; label: string; description: string }

export const STATUSES: Term<VerificationStatus>[] = [
  { value: 'unverified', label: 'Unverified', description: 'Recorded, but not yet checked against a source text.' },
  { value: 'located', label: 'Source located', description: 'The quotation was matched in the attached source text. No one has judged the reading yet.' },
  { value: 'verified', label: 'Manually verified', description: 'A person compared the quotation and the restatement with the source and accepts both.' },
  { value: 'disputed', label: 'Disputed', description: 'The wording, the attribution or the reading is contested.' },
  { value: 'insufficient', label: 'Insufficient evidence', description: 'The available sources cannot settle whether the claim is reported correctly.' },
];

/** Relation families carry the only hues used in the application. */
export type RelationFamily = 'support' | 'opposition' | 'revision' | 'influence' | 'similarity';

export const FAMILY_LABEL: Record<RelationFamily, string> = {
  support: 'Support',
  opposition: 'Opposition',
  revision: 'Revision',
  influence: 'Influence',
  similarity: 'Similarity only',
};

export interface RelationTerm extends Term<RelationType> { family: RelationFamily; inverse: string }

export const RELATIONS: RelationTerm[] = [
  { value: 'supports', label: 'Supports', inverse: 'Supported by', family: 'support', description: 'Argues for the same conclusion.' },
  { value: 'evidence-for', label: 'Provides evidence for', inverse: 'Draws evidence from', family: 'support', description: 'Supplies testimony or data that the other claim relies on.' },
  { value: 'extends', label: 'Extends', inverse: 'Extended by', family: 'support', description: 'Carries the argument to new cases or consequences.' },
  { value: 'contradicts', label: 'Contradicts', inverse: 'Contradicted by', family: 'opposition', description: 'Both cannot be true as stated.' },
  { value: 'criticizes', label: 'Criticizes', inverse: 'Criticized by', family: 'opposition', description: 'Objects to the argument, evidence or method.' },
  { value: 'challenges-assumption', label: 'Challenges an assumption of', inverse: 'Has an assumption challenged by', family: 'opposition', description: 'Disputes something the other claim takes for granted.' },
  { value: 'revises', label: 'Revises', inverse: 'Revised by', family: 'revision', description: 'Keeps part of the claim and alters the rest.' },
  { value: 'reinterprets', label: 'Reinterprets', inverse: 'Reinterpreted by', family: 'revision', description: 'Reads the same evidence to a different end.' },
  { value: 'influences', label: 'Influences', inverse: 'Influenced by', family: 'influence', description: 'The later author demonstrably knew and used the earlier claim. Requires documentary evidence.' },
  { value: 'similar', label: 'Conceptually similar to', inverse: 'Conceptually similar to', family: 'similarity', description: 'Resemblance noticed by a reader. Asserts no historical connection.' },
];

export const relationTerm = (t: RelationType): RelationTerm => RELATIONS.find((r) => r.value === t)!;

export const CLAIM_TYPES: Term<ClaimType>[] = [
  { value: 'historical', label: 'Historical', description: 'States that something happened or was the case.' },
  { value: 'causal', label: 'Causal', description: 'Explains why something happened or where it came from.' },
  { value: 'interpretive', label: 'Interpretive', description: 'Says what a text, practice or idea meant.' },
  { value: 'definitional', label: 'Definitional', description: 'Fixes the meaning or limits of a term.' },
  { value: 'methodological', label: 'Methodological', description: 'Says how the question ought to be studied.' },
  { value: 'historiographical', label: 'Historiographical', description: 'Concerns earlier scholarship.' },
  { value: 'evaluative', label: 'Evaluative', description: 'Assesses worth, rank or significance.' },
];

export const CONFIDENCES: Term<Confidence>[] = [
  { value: 'low', label: 'Low', description: 'The reading is tentative.' },
  { value: 'moderate', label: 'Moderate', description: 'The reading is reasonable, though alternatives remain.' },
  { value: 'high', label: 'High', description: 'The passage states the claim plainly.' },
];

export const PUBLICATION_TYPES: Term<PublicationType>[] = [
  { value: 'book', label: 'Book', description: '' },
  { value: 'chapter', label: 'Chapter or essay', description: '' },
  { value: 'article', label: 'Journal article', description: '' },
  { value: 'primary-source', label: 'Primary source', description: '' },
  { value: 'thesis', label: 'Thesis', description: '' },
  { value: 'report', label: 'Report', description: '' },
  { value: 'web', label: 'Web page', description: '' },
  { value: 'other', label: 'Other', description: '' },
];

export const EQUIVALENCES: Term<Equivalence>[] = [
  { value: 'not-assessed', label: 'Not assessed', description: 'No one has compared these uses yet.' },
  { value: 'distinct', label: 'Distinct', description: 'The resemblance is superficial.' },
  { value: 'partial', label: 'Partial overlap', description: 'Some features are shared; others are not.' },
  { value: 'equivalent', label: 'Arguably equivalent', description: 'The uses can be treated as one concept for this question.' },
];

export const GAP_KINDS: Record<GapKind, string> = {
  'unanswered-challenge': 'Unanswered challenge',
  'unsupported-assumption': 'Claim without recorded evidence',
  'second-hand': 'Second-hand testimony',
  'unconnected-concepts': 'Unconnected concepts',
  'chronological-silence': 'Chronological silence',
  'single-witness': 'Single witness',
  unconsulted: 'Unconsulted publication',
  'unassessed-equivalence': 'Unassessed equivalence',
  custom: 'Recorded by researcher',
};

export const ORIGIN_LABEL: Record<Origin, string> = {
  researcher: 'Researcher',
  heuristic: 'Rule-based suggestion',
  ai: 'AI-generated',
  demo: 'Demonstration editor',
};

export const isMachine = (o: Origin): boolean => o === 'ai' || o === 'heuristic';

export const EVIDENCE_KINDS: Term<EvidenceKind>[] = [
  { value: 'textual', label: 'Textual evidence', description: 'Words written at the time or transmitted from it.' },
  { value: 'archaeological', label: 'Archaeological evidence', description: 'Objects, buildings, images and the contexts in which they were found.' },
  { value: 'scientific', label: 'Scientific measurement', description: 'Radiocarbon, astronomy, material analysis and similar measurements.' },
  { value: 'interpretation', label: 'Modern interpretation', description: 'What a scholar infers. Not itself evidence from the past.' },
];

export const SOURCE_CATEGORIES: Term<SourceCategory>[] = [
  { value: 'papyrus', label: 'Papyrus', description: '' },
  { value: 'ostracon', label: 'Ostracon', description: '' },
  { value: 'stela', label: 'Stela', description: '' },
  { value: 'tomb', label: 'Tomb inscription or scene', description: '' },
  { value: 'temple', label: 'Temple or rock inscription', description: '' },
  { value: 'statue', label: 'Statue', description: '' },
  { value: 'tablet', label: 'Tablet', description: '' },
  { value: 'manuscript', label: 'Manuscript', description: '' },
  { value: 'object', label: 'Archaeological object', description: '' },
  { value: 'site', label: 'Site or findspot', description: '' },
  { value: 'composition', label: 'Composition known from several copies', description: '' },
  { value: 'dataset', label: 'Scientific dataset', description: '' },
  { value: 'other', label: 'Other', description: '' },
];

export const NAME_KINDS: Term<NameKind>[] = [
  { value: 'person', label: 'Person', description: '' },
  { value: 'ruler', label: 'Ruler', description: '' },
  { value: 'deity', label: 'Deity', description: '' },
  { value: 'place', label: 'Place', description: '' },
  { value: 'title', label: 'Title or office', description: '' },
  { value: 'institution', label: 'Institution', description: '' },
];

export const VERSION_KINDS: Term<TextVersionKind>[] = [
  { value: 'transliteration', label: 'Transliteration', description: '' },
  { value: 'translation', label: 'Translation', description: '' },
  { value: 'edition', label: 'Edited text', description: '' },
];

export const CRUX_KINDS: Term<CruxKind>[] = [
  { value: 'reading', label: 'Disputed reading', description: 'Which signs or words are there.' },
  { value: 'translation', label: 'Alternative translation', description: 'What the words mean.' },
  { value: 'restoration', label: 'Uncertain restoration', description: 'What stood in a gap.' },
  { value: 'identification', label: 'Disputed identification', description: 'Who or what is meant or shown.' },
  { value: 'date', label: 'Disputed date', description: 'When it was made.' },
  { value: 'interpretation', label: 'Disputed interpretation', description: 'What the passage shows, or what kind of statement it is.' },
];

export const LANGUAGE_TOPICS: Term<LanguageNote['topic']>[] = [
  { value: 'grammar', label: 'Grammar', description: '' },
  { value: 'lexicon', label: 'Word meaning', description: '' },
  { value: 'script', label: 'Script', description: '' },
];

export const PROPOSAL_KINDS: Term<Proposal['kind']>[] = [
  { value: 'date', label: 'Date', description: 'When it was made.' },
  { value: 'attribution', label: 'Attribution', description: 'Who made or owned it, or where it comes from.' },
];

export const CERTAINTIES: Term<Certainty>[] = [
  { value: 'secure', label: 'Secure', description: '' },
  { value: 'probable', label: 'Probable', description: '' },
  { value: 'uncertain', label: 'Uncertain', description: '' },
];

export const EVENT_KINDS: Term<SourceEvent['kind']>[] = [
  { value: 'found', label: 'Found', description: '' },
  { value: 'published', label: 'Published', description: '' },
  { value: 'reread', label: 'Reread', description: '' },
  { value: 'dated', label: 'Dated', description: '' },
  { value: 'lost', label: 'Lost or damaged', description: '' },
  { value: 'other', label: 'Other', description: '' },
];

export const STANDINGS: Term<Standing>[] = [
  { value: 'attested', label: 'Directly attested', description: 'A source of the time, or the author concerned, says so.' },
  { value: 'supported', label: 'Indirectly supported', description: 'Several observations point to it. None of them states it.' },
  { value: 'inferred', label: 'Inferred', description: 'A conclusion from one observation or from analogy.' },
  { value: 'disputed', label: 'Disputed', description: 'Specialists disagree, and each side has evidence.' },
  { value: 'hypothetical', label: 'Hypothetical', description: 'Proposed as possible. Nothing yet supports it, or the support has fallen away.' },
];

/** For conclusions: how far the step carries, whatever the premises are worth. */
export const STRENGTHS: Term<InferenceStrength>[] = [
  { value: 'follows', label: 'Follows', description: 'If the steps before it are right, this is right.' },
  { value: 'probable', label: 'Probable', description: 'The steps before it make this the best explanation.' },
  { value: 'possible', label: 'Possible', description: 'The steps before it allow this, and allow other conclusions too.' },
  { value: 'leap', label: 'Goes beyond', description: 'The steps before it do not carry this. Something is added.' },
];

export const FOUNDATION_KINDS: Term<FoundationKind>[] = [
  { value: 'source', label: 'One source', description: 'A single document or monument.' },
  { value: 'reading', label: 'A reading', description: 'How certain words are read, restored or translated.' },
  { value: 'dating', label: 'A date', description: 'When something was made or happened.' },
  { value: 'attribution', label: 'An attribution', description: 'Who wrote, owned or is meant by it.' },
  { value: 'assumption', label: 'An assumption', description: 'Something believed about the past that no source states.' },
  { value: 'computation', label: 'A calculation', description: 'A result that depends on values put in.' },
  { value: 'edition', label: 'One edition', description: 'One modern publication on which everyone draws.' },
];

export const WEIGHTS: Term<NonNullable<CorpusFinding['weight']>>[] = [
  { value: 'established', label: 'Established', description: 'A plain count, or in agreement with what specialists had shown by other means.' },
  { value: 'supported', label: 'Supported', description: 'The counts bear it out within the limits stated.' },
  { value: 'exploratory', label: 'Exploratory', description: 'Noticed here and not yet tested on other material.' },
  { value: 'negative', label: 'Negative result', description: 'Looked for and not found, or found not to hold.' },
];

export const QUESTION_STATES: Term<ResearchQuestion['status']>[] = [
  { value: 'open', label: 'Open', description: 'Nothing recorded here settles it.' },
  { value: 'partial', label: 'Partly answered', description: 'Some of it can be answered; the rest is open.' },
  { value: 'resolved', label: 'Resolved', description: 'Answered to your satisfaction.' },
];

export const RATINGS: Term<Rating>[] = [
  { value: 'favours', label: 'Favours', description: 'Easier to explain if this answer is right.' },
  { value: 'compatible', label: 'Fits', description: 'Consistent with this answer, but does not single it out.' },
  { value: 'against', label: 'Against', description: 'Hard to explain if this answer is right.' },
  { value: 'silent', label: 'Silent', description: 'Does not bear on this answer.' },
];

export const SHIFT_CAUSES: Term<ShiftCause>[] = [
  { value: 'new-evidence', label: 'New evidence', description: '' },
  { value: 'new-method', label: 'New method', description: '' },
  { value: 'rereading', label: 'Rereading', description: '' },
  { value: 'criticism', label: 'Criticism', description: '' },
  { value: 'framing', label: 'Different question', description: '' },
];

export const GAP_STATES: Term<NonNullable<Gap['state']>>[] = [
  { value: 'promising', label: 'Promising', description: 'No study of this point was found in the literature consulted. That does not prove there is none.' },
  { value: 'partly-studied', label: 'Partly studied', description: 'Specialists have worked on it, and a definite part is open.' },
  { value: 'well-established', label: 'Already established', description: 'Worth checking as an exercise. Not a new result.' },
];

export const MODULES: (Term<ModuleId> & { discipline: RegExp })[] = [
  { value: 'egyptology', label: 'Egyptology', description: 'Reigns and competing chronologies, sign list, hieroglyphs and transliteration, and import of texts from ORAEC.', discipline: /egyptolog/i },
];

export const find = <T extends string>(list: Term<T>[], v: T): string => list.find((t) => t.value === v)?.label ?? v;
export const statusLabel = (v: VerificationStatus): string => find(STATUSES, v);
export const claimTypeLabel = (v: ClaimType): string => find(CLAIM_TYPES, v);
export const confidenceLabel = (v: Confidence): string => find(CONFIDENCES, v);
export const equivalenceLabel = (v: Equivalence): string => find(EQUIVALENCES, v);
export const publicationTypeLabel = (v: PublicationType): string => find(PUBLICATION_TYPES, v);
export const evidenceKindLabel = (v: EvidenceKind): string => find(EVIDENCE_KINDS, v);
export const categoryLabel = (v: SourceCategory): string => find(SOURCE_CATEGORIES, v);
export const nameKindLabel = (v: NameKind): string => find(NAME_KINDS, v);
export const versionKindLabel = (v: TextVersionKind): string => find(VERSION_KINDS, v);
export const cruxKindLabel = (v: CruxKind): string => find(CRUX_KINDS, v);
export const standingLabel = (v: Standing): string => find(STANDINGS, v);
export const ratingLabel = (v: Rating): string => find(RATINGS, v);
export const causeLabel = (v: ShiftCause): string => find(SHIFT_CAUSES, v);
export const strengthLabel = (v: InferenceStrength): string => find(STRENGTHS, v);
export const foundationKindLabel = (v: FoundationKind): string => find(FOUNDATION_KINDS, v);
export const weightLabel = (v: NonNullable<CorpusFinding['weight']>): string => find(WEIGHTS, v);
export const gapStateLabel = (v: NonNullable<Gap['state']>): string => find(GAP_STATES, v);
export const eventKindLabel = (v: SourceEvent['kind']): string => find(EVENT_KINDS, v);
