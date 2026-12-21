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

export interface Project {
  id: ID;
  title: string;
  question: string;
  description: string;
  discipline: string;
  questions: ResearchQuestion[];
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
  origin: Origin;
}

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
}
