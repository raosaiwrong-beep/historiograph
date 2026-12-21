import type { Claim, PersonName, Publication } from './types';
import { formatYear, publicationYearLabel } from './dates';
import { fold } from './util';

export const personFull = (p: PersonName): string => (p.given ? `${p.given} ${p.family}` : p.family);
const personInverted = (p: PersonName): string => (p.given ? `${p.family}, ${p.given}` : p.family);

/** "Family, Given; Family, Given" or "Given Family; …" */
export function parsePeople(input: string): PersonName[] {
  return input
    .split(/\s*;\s*|\s+and\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map(parsePerson);
}

export function parsePerson(raw: string): PersonName {
  const s = raw.replace(/\s+/g, ' ').trim();
  const comma = s.indexOf(',');
  if (comma > 0) return { family: s.slice(0, comma).trim(), given: s.slice(comma + 1).trim() || undefined };
  const parts = s.split(' ');
  if (parts.length === 1) return { family: s };
  // Keep nobiliary particles with the family name: "Ulrich von Wilamowitz".
  let i = parts.length - 1;
  while (i > 1 && /^(von|van|de|der|den|du|la|le|di|da|del|ibn|al|zu|ten|ter)$/i.test(parts[i - 1]!)) i--;
  return { family: parts.slice(i).join(' '), given: parts.slice(0, i).join(' ') };
}

export const formatPeople = (people: PersonName[]): string => people.map(personInverted).join('; ');

export function authorsShort(pub: Pick<Publication, 'authors' | 'editors'>): string {
  const people = pub.authors.length ? pub.authors : (pub.editors ?? []);
  if (!people.length) return 'Anonymous';
  if (people.length === 1) return people[0]!.family;
  if (people.length === 2) return `${people[0]!.family} and ${people[1]!.family}`;
  return `${people[0]!.family} et al.`;
}

/** The person who holds the claim; may differ from the publication's author. */
export const claimHolder = (claim: Claim, pub?: Publication): string =>
  claim.attributedTo || (pub ? authorsShort(pub) : 'Unknown author');

export const shortCitation = (pub: Publication): string => `${authorsShort(pub)}, ${publicationYearLabel(pub)}`;

/** Page if a printed page is known; otherwise the locator, otherwise an explicit gap. */
export function claimLocation(claim: Pick<Claim, 'page' | 'locator'>): string {
  if (claim.page) return /[-–,]/.test(claim.page) ? `pp. ${claim.page}` : `p. ${claim.page}`;
  return claim.locator || '';
}

export function claimCitation(claim: Claim, pub?: Publication): string {
  if (!pub) return 'Source publication missing';
  const loc = claimLocation(claim);
  const base = loc ? `${shortCitation(pub)}, ${loc}` : `${shortCitation(pub)} [no page or locator recorded]`;
  return claim.attributedTo && fold(claim.attributedTo) !== fold(authorsShort(pub)) ? `${claim.attributedTo}, in ${base}` : base;
}

/** Author-date reference in the manner of the Chicago Manual of Style. */
export function fullReference(p: Publication): string {
  const names = (list: PersonName[]): string =>
    list.map((a, i) => (i === 0 ? personInverted(a) : personFull(a))).join(list.length > 2 ? ', ' : ' and ');
  const plain = (list: PersonName[]): string => list.map(personFull).join(' and ');
  const lead = p.authors.length ? names(p.authors) : p.editors?.length ? `${names(p.editors)}, ed.` : 'Anonymous';
  const inContainer = p.type === 'chapter' || p.type === 'article';
  const parts: string[] = [`${lead.replace(/\.$/, '')}. ${publicationYearLabel(p).replace(/\.$/, '')}.`];
  parts.push(inContainer ? `“${p.title}.”` : `*${p.title}*.`);
  if (p.type === 'article' && p.containerTitle) {
    const vol = [p.volume, p.issue ? `(${p.issue})` : ''].filter(Boolean).join(' ');
    parts.push(`*${p.containerTitle}*${vol ? ` ${vol}` : ''}${p.pages ? `: ${p.pages}` : ''}.`);
  } else if (p.type === 'chapter' && p.containerTitle) {
    parts.push(`In *${p.containerTitle}*${p.editors?.length ? `, edited by ${plain(p.editors)}` : ''}${p.pages ? `, ${p.pages}` : ''}.`);
  } else if (p.volume) parts.push(`Vol. ${p.volume}.`);
  if (p.translators?.length) parts.push(`Translated by ${plain(p.translators)}.`);
  if (p.edition) parts.push(`${p.edition.replace(/\.$/, '')}.`);
  const imprint = [p.place, p.publisher].filter(Boolean).join(': ');
  if (p.type !== 'article' && (imprint || p.editionYear))
    parts.push(`${[imprint, p.editionYear && p.editionYear !== p.year ? formatYear(p.editionYear) : ''].filter(Boolean).join(', ')}.`);
  if (p.doi) parts.push(`https://doi.org/${p.doi}.`);
  else if (p.url) parts.push(`${p.url}.`);
  return parts.join(' ');
}

export function makeCiteKey(p: Pick<Publication, 'authors' | 'editors' | 'year' | 'title'>): string {
  const word = fold(p.title).replace(/[^a-z0-9 ]/g, '').split(' ').find((w) => w.length > 3) ?? 'untitled';
  const who = fold((p.authors[0] ?? p.editors?.[0])?.family ?? 'anon').replace(/[^a-z0-9]/g, '');
  const yr = p.year === null ? 'nd' : p.year < 0 ? `${-p.year}bce` : String(p.year);
  return `${who}${yr}${word}`;
}
