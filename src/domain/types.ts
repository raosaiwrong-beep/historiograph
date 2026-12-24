/**
 * Historiograph domain model.
 *
 * The unit of research is the Claim. Every other record exists to locate a claim
 * (Publication, SourceText), to connect it (Relation, Concept, Controversy) or to
 * reason about it (Gap, Note).
 *
 * Years are astronomical-style integers in which negative numbers are BCE
 * (-430 = 430 BCE). There is no year zero in display.
 */

export type ID = string;

/** Who or what produced a statement. Shown everywhere the statement is shown. */
export type Origin =
  | 'researcher' // written by the user
  | 'heuristic' // produced by a local, deterministic rule
  | 'ai' // produced by a configured language model
  | 'demo'; // editorial content of the demonstration project

export type VerificationStatus =
  | 'unverified'
  | 'located'
  | 'verified'
  | 'disputed'
  | 'insufficient';

export type Confidence = 'low' | 'moderate' | 'high';

export type ClaimType =
  | 'historical'
  | 'causal'
  | 'interpretive'
  | 'definitional'
  | 'methodological'
  | 'historiographical'
  | 'evaluative';

export type RelationType =
  | 'supports'
  | 'evidence-for'
  | 'extends'
  | 'contradicts'
  | 'criticizes'
  | 'challenges-assumption'
  | 'revises'
  | 'reinterprets'
  | 'influences'
  | 'similar';

/** Documented: a source states the connection. Inferred: a reader proposes it. */
export type RelationBasis = 'documented' | 'inferred';

export interface PersonName {
  family: string;
  given?: string;
}

export interface ResearchQuestion {
  id: ID;
  text: string;
  status: 'open' | 'partial' | 'resolved';
  note?: string;
}

/** Optional sets of tools for one field. The general platform works without any. */
export type ModuleId = 'egyptology';

export interface Project {
  id: ID;
  title: string;
  question: string;
  description: string;
  discipline: string;
  questions: ResearchQuestion[];
  /** Specialised tools switched on for this project. Absent means none. */
  modules?: ModuleId[];
  /** Chronologies entered by the researcher, beside the built-in ones. */
  chronologies?: ChronologyScheme[];
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type PublicationType =
  | 'book'
  | 'chapter'
  | 'article'
  | 'primary-source'
  | 'thesis'
  | 'report'
  | 'web'
  | 'other';

export interface Publication {
  id: ID;
  projectId: ID;
  type: PublicationType;
  title: string;
  authors: PersonName[];
  editors?: PersonName[];
  translators?: PersonName[];
  /** Year the argument was first made. Drives chronology. Negative = BCE. */
  year: number | null;
  /** Human wording where the year is approximate, e.g. "c. 430 BCE". */
  yearLabel?: string;
  /** Year of the edition actually consulted, when different. */
  editionYear?: number | null;
  edition?: string;
  containerTitle?: string;
  publisher?: string;
  place?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  doi?: string;
  isbn?: string;
  url?: string;
  language?: string;
  originalLanguage?: string;
  discipline?: string;
  tags: string[];
  abstract?: string;
  notes?: string;
  citeKey?: string;
  recordSource: 'manual' | 'bibtex' | 'ris' | 'crossref' | 'openalex' | 'file' | 'demo';
  /** True when only an identifier is known because a lookup failed or was not run. */
  incomplete?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SourcePage {
  /** Label shown to the reader, e.g. "147", "xii" or "Book II, §109". */
  label: string;
  text: string;
}

/**
 * How page labels were obtained. Only 'printed' labels may be cited as page
 * numbers; 'sequence' labels are positions in a file and are never presented as
 * page numbers of the publication.
 */
export type PageLabelKind = 'printed' | 'sequence' | 'section';

/** Light metadata; the text itself is loaded on demand. */
export interface SourceMeta {
  id: ID;
  projectId: ID;
  publicationId: ID;
  name: string;
  kind: 'pdf' | 'text' | 'markdown' | 'excerpt';
  pageCount: number;
  charCount: number;
  labelKind: PageLabelKind;
  hasFile: boolean;
  provenance?: string;
  addedAt: string;
}

export interface SourceText {
  id: ID;
  projectId: ID;
  pages: SourcePage[];
}

export interface StoredFile {
  id: ID;
  projectId: ID;
  type: string;
  data: ArrayBuffer;
}

/** Character offsets into the source's joined text (see joinPages). */
export interface SourceAnchor {
  sourceId: ID;
  start: number;
  end: number;
}

export interface Annotation {
  id: ID;
  projectId: ID;
  publicationId: ID;
  anchor: SourceAnchor;
  quotation: string;
  comment: string;
  createdAt: string;
}

export interface EvidenceItem {
  id: ID;
  stance: 'for' | 'against';
  text: string;
  /** Where the evidence is stated, if it has been traced. */
  publicationId?: ID;
  locator?: string;
  /** What sort of evidence it is. Absent in records made before 1.1. */
  kind?: EvidenceKind;
  origin: Origin;
}

/** Keeps what survives from antiquity apart from what scholars make of it. */
export type EvidenceKind = 'textual' | 'archaeological' | 'scientific' | 'interpretation';

export interface StatusEvent {
  status: VerificationStatus;
  at: string;
  /** 'system' events record an automatic text match, never a human judgement. */
  by: 'researcher' | 'system' | 'demo';
  note?: string;
}

export interface Claim {
  id: ID;
  projectId: ID;
  publicationId: ID;
  /** Verbatim wording. Empty only when the claim is recorded without a quotation. */
  quotation: string;
  anchor?: SourceAnchor;
  /** Restatement in neutral modern prose. Always an interpretation. */
  normalized: string;
  normalizedOrigin: Origin;
  /** Person who holds the claim if not the publication's author. */
  attributedTo?: string;
  page?: string;
  locator?: string;
  type: ClaimType;
  discipline?: string;
  /** Historical period under discussion - not the date of publication. */
  periodStart?: number | null;
  periodEnd?: number | null;
  periodLabel?: string;
  conceptIds: ID[];
  /** Ancient or original sources the claim is about. */
  sourceRefs?: SourceRef[];
  /** People, deities, places, titles or institutions the claim is about. */
  nameIds?: ID[];
  evidence: EvidenceItem[];
  confidence: Confidence;
  status: VerificationStatus;
  history: StatusEvent[];
  origin: Origin;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Relation {
  id: ID;
  projectId: ID;
  from: ID;
  to: ID;
  type: RelationType;
  basis: RelationBasis;
  rationale: string;
  /** Required for documented relations. */
  evidenceQuote?: string;
  evidencePublicationId?: ID;
  evidenceLocator?: string;
  /** A discovery or rereading that prompted this response, if one is recorded. */
  promptedBy?: EventRef;
  origin: Origin;
  createdAt: string;
}

export type Equivalence = 'not-assessed' | 'distinct' | 'partial' | 'equivalent';

/** One concept as attested in one tradition, language and period. */
export interface Attestation {
  id: ID;
  term: string;
  language: string;
  tradition: string;
  discipline?: string;
  periodLabel: string;
  periodStart?: number | null;
  periodEnd?: number | null;
  meaning: string;
  context?: string;
  publicationId?: ID;
  locator?: string;
  claimIds: ID[];
  origin: Origin;
}

export interface Comparison {
  id: ID;
  a: ID;
  b: ID;
  judgement: Equivalence;
  reasoning: string;
  origin: Origin;
}

export interface Concept {
  id: ID;
  projectId: ID;
  name: string;
  scopeNote: string;
  attestations: Attestation[];
  comparisons: Comparison[];
  createdAt: string;
}

export interface Position {
  id: ID;
  label: string;
  summary: string;
  claimIds: ID[];
  /** Why these claims were grouped, for machine-proposed positions. */
  grouping?: string;
}

export interface Controversy {
  id: ID;
  projectId: ID;
  title: string;
  centralQuestion: string;
  positions: Position[];
  methodological: string[];
  unresolved: string[];
  consensusNote?: string;
  origin: Origin;
  createdAt: string;
  updatedAt: string;
}

export type GapKind =
  | 'unanswered-challenge'
  | 'unsupported-assumption'
  | 'second-hand'
  | 'unconnected-concepts'
  | 'chronological-silence'
  | 'single-witness'
  | 'unconsulted'
  | 'unassessed-equivalence'
  | 'custom';

export interface Gap {
  id: ID;
  projectId: ID;
  /** Stable key so a dismissed suggestion is not proposed again. */
  key: string;
  kind: GapKind;
  title: string;
  reasoning: string;
  limitations: string;
  nextStep: string;
  claimIds: ID[];
  conceptIds: ID[];
  publicationIds: ID[];
  status: 'suggested' | 'pursuing' | 'dismissed';
  origin: Origin;
  comment?: string;
  /** Whether the literature consulted leaves room for the question. */
  state?: 'promising' | 'partly-studied' | 'well-established';
  /** What is already known, and through which works. */
  known?: string;
  createdAt: string;
}

export interface Note {
  id: ID;
  projectId: ID;
  title: string;
  body: string;
  createdAt: string;
  updatedAt: string;
}

// ---- Original sources and names ------------------------------------------

export type SourceCategory =
  | 'papyrus' | 'ostracon' | 'stela' | 'tomb' | 'temple' | 'statue' | 'tablet' | 'manuscript' | 'object' | 'site' | 'composition' | 'dataset' | 'other';

/** Points at an original source, or at one passage of it. */
export interface SourceRef { sourceId: ID; passageId?: ID }
export interface EventRef { sourceId: ID; eventId: ID }

export type TextVersionKind = 'transliteration' | 'translation' | 'edition';
export type Certainty = 'secure' | 'probable' | 'uncertain';

/** One scholar's text of a passage. Several can stand side by side. */
export interface TextVersion {
  id: ID;
  kind: TextVersionKind;
  language?: string;
  text: string;
  /** Who made it, in words fit for a citation. */
  credit: string;
  publicationId?: ID;
  locator?: string;
  /** Terms under which the text is reproduced. */
  licence?: string;
  /** Close to the wording and order of the original, or rendered for its sense in the context. */
  style?: 'literal' | 'contextual';
  origin: Origin;
}

/** One word of the original as analysed in the corpus. */
export interface SourceWord {
  /** As written, with the brackets of the edition. */
  w: string;
  /** Dictionary form and its number in the Thesaurus Linguae Aegyptiae. */
  form?: string;
  lemma?: string;
  /** Meaning, in the language of the corpus. */
  gloss?: string;
  /** Part of speech and, for verbs, the form. */
  pos?: string;
  verb?: string;
  /** Whether the word is preserved, damaged, or supplied by an editor. */
  state?: 'damaged' | 'restored' | 'added';
}

/** A remark on the language of a passage, tied to the words it concerns. */
export interface LanguageNote {
  id: ID;
  topic: 'grammar' | 'lexicon' | 'script';
  at: string;
  text: string;
  publicationId?: ID;
  locator?: string;
  origin: Origin;
}

export type CruxKind = 'reading' | 'translation' | 'restoration' | 'identification' | 'date' | 'interpretation';

export interface CruxOption {
  id: ID;
  text: string;
  /** Scholar or publication that proposes it. */
  proposedBy?: string;
  argument?: string;
  publicationId?: ID;
  locator?: string;
  claimId?: ID;
}

/** A place where scholars read, restore, translate or identify differently. */
export interface Crux {
  id: ID;
  kind: CruxKind;
  /** The words, signs or object at issue. */
  at: string;
  question: string;
  options: CruxOption[];
  certainty: Certainty;
  settled: boolean;
  note?: string;
  origin: Origin;
}

export interface Commentary {
  id: ID;
  text: string;
  kind: EvidenceKind;
  publicationId?: ID;
  locator?: string;
  origin: Origin;
}

export interface SourcePassage {
  id: ID;
  label: string;
  /** Original signs in Unicode. */
  signs?: string;
  /** Sign-by-sign encoding, such as Gardiner numbers. */
  encoding?: string;
  versions: TextVersion[];
  commentary: Commentary[];
  cruxes: Crux[];
  words?: SourceWord[];
  language?: LanguageNote[];
}

/** One proposed date, or one proposed author, owner or origin. Several stand side by side. */
export interface Proposal {
  id: ID;
  kind: 'date' | 'attribution';
  text: string;
  notBefore?: number | null;
  notAfter?: number | null;
  proposedBy?: string;
  argument?: string;
  certainty: Certainty;
  /** Followed in the date or description of this record. */
  followed?: boolean;
  refs: Reference[];
  origin: Origin;
}

/** Something that changed what could be known: a find, a publication, a rereading. */
export interface SourceEvent {
  id: ID;
  kind: 'found' | 'published' | 'reread' | 'dated' | 'lost' | 'other';
  year: number;
  label: string;
  note?: string;
  publicationId?: ID;
  locator?: string;
  origin: Origin;
}

/** The thing itself (a papyrus, a stela, a site), as opposed to modern books about it. */
export interface AncientSource {
  id: ID;
  projectId: ID;
  title: string;
  aliases: string[];
  category: SourceCategory;
  /** What it offers a historian: words, material remains, or both. */
  evidence: ('textual' | 'archaeological' | 'scientific')[];
  siglum?: string;
  language?: string;
  script?: string;
  genre?: string;
  findspot?: string;
  holding?: string;
  dynasty?: string;
  reign?: string;
  dateLabel?: string;
  dateNotBefore?: number | null;
  dateNotAfter?: number | null;
  description: string;
  /** Numbers in outside databases. */
  ids: { tm?: string; tla?: string; oraec?: string; topbib?: string; url?: string };
  events: SourceEvent[];
  passages: SourcePassage[];
  /** Rival dates and attributions. The fields above hold the one that is followed. */
  proposals?: Proposal[];
  /** Where the record itself was taken from. */
  provenance?: string;
  origin: Origin;
  createdAt: string;
  updatedAt: string;
}

export type NameKind = 'person' | 'ruler' | 'deity' | 'place' | 'title' | 'institution';

/** One role or meaning at one time, so that change can be followed. */
export interface NameRole {
  id: ID;
  periodLabel: string;
  start?: number | null;
  end?: number | null;
  role: string;
  basis: EvidenceKind;
  sourceId?: ID;
  publicationId?: ID;
  locator?: string;
  claimIds: ID[];
  origin: Origin;
}

export interface NameEntry {
  id: ID;
  projectId: ID;
  kind: NameKind;
  name: string;
  transliteration?: string;
  signs?: string;
  variants: string[];
  start?: number | null;
  end?: number | null;
  dateLabel?: string;
  description: string;
  ids: { tla?: string; tm?: string; url?: string };
  sourceIds: ID[];
  roles: NameRole[];
  /** Ties to other names: family, office, worship. */
  links: { id: ID; to: ID; label: string; publicationId?: ID; locator?: string; origin: Origin }[];
  origin: Origin;
  createdAt: string;
  updatedAt: string;
}

/** One proposed set of dates. Several are kept side by side; none is "the" chronology. */
export interface ChronologyScheme {
  id: ID;
  label: string;
  source: string;
  licence?: string;
  note?: string;
  entries: ChronologyEntry[];
}
export interface ChronologyEntry {
  /** "18" for the Eighteenth Dynasty; empty for a period that is not a dynasty. */
  dynasty?: string;
  period?: string;
  ruler?: string;
  start: number;
  end: number;
  /** "estimate": the source's own estimate. "order": years given only to keep rulers in sequence. */
  quality?: 'estimate' | 'order';
}

// ---- Research cases, graded connections, corpus findings and comparisons --

/** How a connection or a statement is known. */
export type Standing = 'attested' | 'supported' | 'inferred' | 'disputed' | 'hypothetical';

export interface Reference { publicationId?: ID; locator?: string; note?: string }

export type EndpointKind = 'name' | 'source' | 'concept' | 'claim';
export interface Endpoint { kind: EndpointKind; id: ID }

/** A tie between people, places, institutions, texts, ideas or claims, with the grounds for it. */
export interface Connection {
  id: ID;
  projectId: ID;
  from: Endpoint;
  to: Endpoint;
  label: string;
  standing: Standing;
  /** Why the tie is asserted, and on what evidence. */
  argument: string;
  /** What speaks against it, or limits it. */
  against?: string;
  periodLabel?: string;
  sourceRefs: SourceRef[];
  claimIds: ID[];
  refs: Reference[];
  origin: Origin;
  createdAt: string;
  updatedAt: string;
}

/** Texts that contain at least one word of every group. Words are lemma numbers of the corpus. */
export interface CorpusQuery {
  id: ID;
  label: string;
  all: string[][];
  /** Texts per period, in the order of the corpus index. */
  counts: number[];
  note?: string;
  /** How the words must stand together and which texts were searched. Without it: all texts that contain them. */
  scope?: QueryScope;
  /** Places found per period, where the search looks inside the texts. */
  hits?: number[];
}

/** The parameters of a search inside the texts, kept so that it can be repeated. */
export interface QueryScope {
  /** Anywhere in a text, in one sentence, or one after the other. */
  mode: 'text' | 'sentence' | 'phrase';
  /** Greatest distance in words from one word to the next in a phrase; 1 means side by side. */
  within?: number;
  /** Numbers of the periods searched; none means all. */
  periods?: number[];
  /** Words that the place or the kind of object must contain, in German as in the corpus. */
  place?: string;
  type?: string;
  /** Count sentences of exactly the same words once. */
  once?: boolean;
}

/** How a result was reached, in enough detail to repeat it. */
export interface Procedure {
  steps: string[];
  /** Values that were set and could have been set otherwise. */
  parameters: { label: string; value: string }[];
  /** What was searched or computed, and what was not. */
  coverage: string;
  /** Command or file of the repository that repeats it. */
  script?: string;
  /** What happened when the parameters were changed. */
  sensitivity?: string;
}

/** What a search of the Egyptian corpus showed, and how far that carries. */
export interface CorpusFinding {
  id: ID;
  projectId: ID;
  title: string;
  question: string;
  queries: CorpusQuery[];
  /** Counts that a search for words alone cannot give; `method` says how they were made. */
  table?: { columns: string[]; rows: { label: string; cells: string[] }[]; method: string };
  reading: string;
  limits: string;
  /** What was known before. */
  known?: string;
  /** "exploratory": noticed in the counts and not yet tested on anything else. */
  weight?: 'established' | 'supported' | 'exploratory' | 'negative';
  procedure?: Procedure;
  /** Corpus numbers of texts worth opening first. */
  examples: { oraec: string; note: string }[];
  sourceRefs: SourceRef[];
  claimIds: ID[];
  refs: Reference[];
  origin: Origin;
  createdAt: string;
  updatedAt: string;
}

export type Rating = 'favours' | 'compatible' | 'against' | 'silent';

export interface Hypothesis {
  id: ID;
  label: string;
  summary: string;
  heldBy?: string;
  claimIds: ID[];
  refs: Reference[];
  argument?: Argument;
}

/** How far a conclusion is carried by what it is drawn from. */
export type InferenceStrength = 'follows' | 'probable' | 'possible' | 'leap';

/** A premise if nothing leads to it, otherwise a conclusion from the steps named in `from`. */
export interface ArgumentStep {
  id: ID;
  text: string;
  /** Earlier steps of the same argument. */
  from: ID[];
  /** For a premise: how it is known. */
  standing?: Standing;
  /** For a conclusion: how firmly it follows. */
  strength?: InferenceStrength;
  /** Pieces of evidence of the case. */
  evidenceIds: ID[];
  restsOn: ID[];
  sourceRefs: SourceRef[];
  refs: Reference[];
  findingIds?: ID[];
  claimIds?: ID[];
}

/** The reasoning for one answer, so that it can be attacked at a definite point. */
export interface Argument {
  steps: ArgumentStep[];
  objections: { id: ID; text: string; /** Step attacked. */ against?: ID; /** What can be said in return. */ reply?: string; refs: Reference[]; sourceRefs: SourceRef[]; findingIds?: ID[]; claimIds?: ID[] }[];
  weaknesses: string[];
}

export type FoundationKind = 'source' | 'reading' | 'dating' | 'attribution' | 'assumption' | 'computation' | 'edition';

/**
 * Something that several arguments take for granted: a document, a disputed reading, a date,
 * an assumption, one edition. Recording it once shows which arguments stand and fall together.
 */
export interface Foundation {
  id: ID;
  projectId: ID;
  kind: FoundationKind;
  title: string;
  /** What exactly is taken for granted. */
  statement: string;
  standing: Standing;
  /** What else could be the case. */
  alternatives: { id: ID; text: string; refs: Reference[] }[];
  /** What would change if it were wrong. */
  ifWrong: string;
  /** Foundations on which this one rests in turn. */
  restsOn: ID[];
  findingIds: ID[];
  sourceRefs: SourceRef[];
  claimIds: ID[];
  refs: Reference[];
  origin: Origin;
  createdAt: string;
  updatedAt: string;
}

export interface CaseEvidence {
  id: ID;
  text: string;
  kind: EvidenceKind;
  sourceRefs: SourceRef[];
  findingIds: ID[];
  claimIds: ID[];
  refs: Reference[];
  /** By hypothesis. `ratings` belongs to whoever wrote the case, `own` to the reader. */
  ratings: Record<ID, Rating>;
  why?: string;
  /** Foundations without which this piece would lose its force. */
  restsOn?: ID[];
  own?: Record<ID, Rating>;
  origin: Origin;
}

export type ShiftCause = 'new-evidence' | 'new-method' | 'rereading' | 'criticism' | 'framing';

/** One step in the history of an answer. */
export interface InterpretationShift {
  id: ID;
  year: number;
  yearLabel?: string;
  view: string;
  cause: ShiftCause;
  why: string;
  claimIds: ID[];
  refs: Reference[];
}

/** An open problem with rival answers, the evidence for each, and what would decide it. */
export interface ResearchCase {
  id: ID;
  projectId: ID;
  title: string;
  question: string;
  background: string;
  hypotheses: Hypothesis[];
  evidence: CaseEvidence[];
  history: InterpretationShift[];
  /** Where the question stands, in the judgement of whoever wrote the case. */
  assessment: string;
  unresolved: string[];
  steps: { id: ID; text: string; done?: boolean }[];
  decisive: string[];
  /** Works and objects that could not be consulted. */
  inaccessible: string[];
  conclusion?: string;
  origin: Origin;
  createdAt: string;
  updatedAt: string;
}

/** Cases set side by side under the same headings. */
export interface ComparisonTable {
  id: ID;
  projectId: ID;
  title: string;
  question: string;
  units: { id: ID; label: string; note?: string }[];
  aspects: { id: ID; label: string }[];
  cells: { unitId: ID; aspectId: ID; text: string; standing?: Standing; sourceRefs: SourceRef[]; claimIds: ID[]; refs: Reference[] }[];
  reading: string;
  limits: string;
  origin: Origin;
  createdAt: string;
  updatedAt: string;
}

/** Everything belonging to one project except bulky source text and files. */
export interface ProjectData {
  project: Project;
  publications: Publication[];
  sources: SourceMeta[];
  annotations: Annotation[];
  claims: Claim[];
  relations: Relation[];
  concepts: Concept[];
  controversies: Controversy[];
  gaps: Gap[];
  notes: Note[];
  ancientSources: AncientSource[];
  names: NameEntry[];
  cases: ResearchCase[];
  findings: CorpusFinding[];
  connections: Connection[];
  tables: ComparisonTable[];
  foundations: Foundation[];
}

export type Collection = Exclude<keyof ProjectData, 'project'>;

export interface CollectionRecord {
  publications: Publication;
  sources: SourceMeta;
  annotations: Annotation;
  claims: Claim;
  relations: Relation;
  concepts: Concept;
  controversies: Controversy;
  gaps: Gap;
  notes: Note;
  ancientSources: AncientSource;
  names: NameEntry;
  cases: ResearchCase;
  findings: CorpusFinding;
  connections: Connection;
  tables: ComparisonTable;
  foundations: Foundation;
}
