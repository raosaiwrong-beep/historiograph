import type {
  ClaimType, Confidence, Equivalence, GapKind, Origin, PublicationType, RelationType, VerificationStatus,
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

const find = <T extends string>(list: Term<T>[], v: T): string => list.find((t) => t.value === v)?.label ?? v;
export const statusLabel = (v: VerificationStatus): string => find(STATUSES, v);
export const claimTypeLabel = (v: ClaimType): string => find(CLAIM_TYPES, v);
export const confidenceLabel = (v: Confidence): string => find(CONFIDENCES, v);
export const equivalenceLabel = (v: Equivalence): string => find(EQUIVALENCES, v);
export const publicationTypeLabel = (v: PublicationType): string => find(PUBLICATION_TYPES, v);
