import type { Claim, Gap, GapKind, ID, ProjectData } from '../domain/types';
import { claimCitation, shortCitation, authorsShort } from '../domain/citation';
import { byId, fold, now, plural, truncate } from '../domain/util';
import { publicationYearLabel } from '../domain/dates';
import { opposes } from './controversies';

/**
 * Research-gap prompts.
 *
 * Each rule inspects the structure of what has been recorded. A gap therefore
 * describes the project's records, not the field: every result says why it was
 * raised, what the evidence cannot show, and what would test it.
 */

const CORPUS_LIMIT = 'This describes the records in this project only. It says nothing about scholarship that has not been added, and it is not evidence of originality.';

type Draft = Pick<Gap, 'key' | 'kind' | 'title' | 'reasoning' | 'limitations' | 'nextStep'> & Partial<Pick<Gap, 'claimIds' | 'conceptIds' | 'publicationIds'>> & { weight: number };

export function findGaps(data: ProjectData, perRule = 4): Gap[] {
  const claims = byId(data.claims);
  const pubs = byId(data.publications);
  const concepts = byId(data.concepts);
  const rel = data.relations.filter((r) => claims.has(r.from) && claims.has(r.to));
  const cite = (c: Claim) => claimCitation(c, pubs.get(c.publicationId));
  const bare = (c: Claim) => truncate(c.normalized, 110).replace(/[.]$/, '');
  const yearOf = (c: Claim) => pubs.get(c.publicationId)?.year ?? null;
  const drafts: Draft[] = [];

  // 1. Objections that nothing in the corpus answers.
  for (const c of data.claims) {
    const objections = rel.filter((r) => opposes(r) && r.to === c.id);
    if (!objections.length) continue;
    const critics = objections.map((r) => claims.get(r.from)!);
    const answered = objections.filter((r) => rel.some((o) => opposes(o) && o.to === r.from));
    if (answered.length) continue;
    const latest = Math.max(...critics.map((k) => yearOf(k) ?? -9999));
    const later = data.publications.filter((p) => p.year !== null && p.year > latest).length;
    drafts.push({
      key: `unanswered:${c.id}`, kind: 'unanswered-challenge', weight: objections.length * 2 + (later ? 1 : 0),
      title: `Has anyone defended the claim that “${bare(c)}”?`,
      reasoning: `“${truncate(c.normalized, 150)}” (${cite(c)}) is opposed by ${plural(critics.length, 'recorded claim')} (${[...new Set(critics.map((k) => cite(k)))].slice(0, 3).join('; ')}). No recorded claim opposes any of those objections.`,
      limitations: `A reply may exist in works not yet added${later ? `, or in the ${plural(later, 'later publication')} already in the library but not yet searched for one` : ''}. ${CORPUS_LIMIT}`,
      nextStep: 'Search later reviews and handbooks for a defence. If none is found, record how far the search went before calling the point neglected.',
      claimIds: [c.id, ...critics.map((k) => k.id)],
    });
  }

  // 2. Claims that carry weight in the network but have no evidence recorded.
  for (const c of data.claims) {
    if (c.evidence.some((e) => e.stance === 'for')) continue;
    const degree = rel.filter((r) => r.from === c.id || r.to === c.id).length;
    const backed = rel.some((r) => r.to === c.id && r.type === 'evidence-for');
    if (degree < 2 || backed) continue;
    drafts.push({
      key: `unsupported:${c.id}`, kind: 'unsupported-assumption', weight: degree,
      title: `What evidence supports “${bare(c)}”?`,
      reasoning: `“${truncate(c.normalized, 150)}” (${cite(c)}) takes part in ${plural(degree, 'recorded relation')}, yet no supporting evidence has been entered for it. Other claims in this project may be leaning on an assertion.`,
      limitations: `The author may give evidence elsewhere in the work that has not been extracted. An empty evidence field is a gap in the record, not proof that the argument is baseless. ${CORPUS_LIMIT}`,
      nextStep: 'Reread the surrounding pages and enter the evidence given, or note explicitly that none is offered.',
      claimIds: [c.id],
    });
  }

  // 3. Testimony known only through someone else.
  for (const c of data.claims) {
    const pub = pubs.get(c.publicationId);
    if (!pub || !c.attributedTo || fold(c.attributedTo) === fold(authorsShort(pub))) continue;
    const direct = data.publications.some((p) => p.authors.some((a) => fold(c.attributedTo!).includes(fold(a.family))));
    if (direct) continue;
    drafts.push({
      key: `secondhand:${c.id}`, kind: 'second-hand', weight: 3,
      title: `${c.attributedTo} is known here only through ${authorsShort(pub)}`,
      reasoning: `The claim is attributed to ${c.attributedTo} but is taken from ${cite(c)}. No publication by ${c.attributedTo} is in the library, so neither the wording nor the context can be checked.`,
      limitations: `The attribution may be entirely accurate; it simply cannot be confirmed from what is here. ${CORPUS_LIMIT}`,
      nextStep: `Locate the original by ${c.attributedTo}, attach the text, and compare the quotation.`,
      claimIds: [c.id], publicationIds: [pub.id],
    });
  }

  // 4. Two concepts that share neighbours but are never discussed together.
  const withConcept = new Map<ID, Set<ID>>();
  for (const c of data.claims) for (const k of c.conceptIds) (withConcept.get(k) ?? withConcept.set(k, new Set()).get(k)!).add(c.id);
  const near = (a: ID): Set<ID> => {
    const out = new Set<ID>();
    for (const id of withConcept.get(a) ?? []) for (const k of claims.get(id)!.conceptIds) if (k !== a) out.add(k);
    return out;
  };
  const used = [...withConcept.keys()].filter((k) => concepts.has(k) && withConcept.get(k)!.size >= 2);
  for (let i = 0; i < used.length; i++) for (let j = i + 1; j < used.length; j++) {
    const a = used[i]!, b = used[j]!;
    if ([...withConcept.get(a)!].some((id) => withConcept.get(b)!.has(id))) continue;
    const nb = near(b);
    const bridges = [...near(a)].filter((k) => nb.has(k) && concepts.has(k));
    if (!bridges.length) continue;
    const an = concepts.get(a)!.name, bn = concepts.get(b)!.name;
    drafts.push({
      key: `pair:${[a, b].sort().join(':')}`, kind: 'unconnected-concepts', weight: bridges.length + 1,
      title: `Is there a connection between “${an}” and “${bn}”?`,
      reasoning: `No recorded claim discusses both. Each is discussed together with ${bridges.slice(0, 3).map((k) => `“${concepts.get(k)!.name}”`).join(', ')}, so a link between them is conceivable but unexamined here.`,
      limitations: `Shared neighbours show only that the topics are adjacent. The two may be unconnected for good reasons, or the link may be a commonplace the project has not recorded. ${CORPUS_LIMIT}`,
      nextStep: 'Read the bridging claims side by side and ask whether any source would accept the connection.',
      conceptIds: [a, b, ...bridges.slice(0, 2)],
      claimIds: [...withConcept.get(a)!].slice(0, 3).concat([...withConcept.get(b)!].slice(0, 3)),
    });
  }

  // 5. Long silences in the discussion of a concept.
  for (const [k, ids] of withConcept) {
    const concept = concepts.get(k);
    if (!concept) continue;
    const dated = [...new Set([...ids].map((id) => claims.get(id)!.publicationId))].map((id) => pubs.get(id)!).filter((p) => p?.year !== null && p !== undefined).sort((a, b) => a.year! - b.year!);
    let widest = 0, at = 0;
    for (let i = 1; i < dated.length; i++) if (dated[i]!.year! - dated[i - 1]!.year! > widest) { widest = dated[i]!.year! - dated[i - 1]!.year!; at = i; }
    if (dated.length < 3 || widest < 150) continue;
    const from = dated[at - 1]!, to = dated[at]!;
    drafts.push({
      key: `silence:${k}:${from.id}:${to.id}`, kind: 'chronological-silence', weight: Math.min(4, widest / 400) + ids.size * 0.1,
      title: `“${concept.name}” between ${publicationYearLabel(from)} and ${publicationYearLabel(to)}`,
      reasoning: `The sources that discuss this concept jump about ${Math.round(widest / 10) * 10} years, from ${shortCitation(from)} to ${shortCitation(to)}. Any account of continuity across that interval currently rests on nothing.`,
      limitations: `The silence almost certainly reflects how sources were selected rather than a real pause in discussion. ${CORPUS_LIMIT}`,
      nextStep: 'Identify at least one intermediate witness, or state the interval as a limit of the study.',
      conceptIds: [k], publicationIds: [from.id, to.id],
    });
  }

  // 6. Positions that rest on one publication.
  for (const v of data.controversies) for (const p of v.positions) {
    const from = new Set(p.claimIds.map((id) => claims.get(id)?.publicationId).filter(Boolean));
    if (from.size !== 1) continue;
    const pub = pubs.get([...from][0]!);
    if (!pub) continue;
    drafts.push({
      key: `single:${v.id}:${p.id}`, kind: 'single-witness', weight: 1.5,
      title: `One witness for “${truncate(p.label, 70)}”`,
      reasoning: `In the controversy “${v.title}”, this position rests entirely on ${shortCitation(pub)}. The map may be presenting one author’s view as a school.`,
      limitations: `A lone view is not a weak view, and the number of adherents does not measure correctness. ${CORPUS_LIMIT}`,
      nextStep: 'Look for a second, independent proponent, or relabel the position as this author’s own.',
      claimIds: p.claimIds, publicationIds: [pub.id],
    });
  }

  // 7. Publications nobody has read into the project.
  const idle = data.publications.filter((p) => !data.claims.some((c) => c.publicationId === p.id));
  if (idle.length && data.claims.length) drafts.push({
    key: `unconsulted:${idle.map((p) => p.id).sort().join(':')}`, kind: 'unconsulted', weight: 2.5,
    title: `${plural(idle.length, 'publication')} in the library without a recorded claim`,
    reasoning: `${idle.slice(0, 5).map(shortCitation).join('; ')}${idle.length > 5 ? '; and others' : ''} ${idle.length === 1 ? 'is' : 'are'} listed but ${idle.length === 1 ? 'contributes' : 'contribute'} nothing to the argument map. Conclusions drawn from the map leave ${idle.length === 1 ? 'it' : 'them'} out.`,
    limitations: `Listing a work does not mean that it bears on the question. ${CORPUS_LIMIT}`,
    nextStep: 'Read each one and either extract its claims or record why it was set aside.',
    publicationIds: idle.map((p) => p.id),
  });

  // 8. Concepts attested in several traditions but never compared.
  for (const k of data.concepts) {
    const traditions = [...new Set(k.attestations.map((a) => a.tradition).filter(Boolean))];
    if (traditions.length < 2) continue;
    const judged = k.comparisons.filter((c) => c.judgement !== 'not-assessed').length;
    const possible = (k.attestations.length * (k.attestations.length - 1)) / 2;
    if (judged >= possible) continue;
    drafts.push({
      key: `equivalence:${k.id}`, kind: 'unassessed-equivalence', weight: 2,
      title: `Are the uses of “${k.name}” comparable?`,
      reasoning: `The concept is attested in ${traditions.join(', ')}. ${judged ? `Only ${judged} of ${possible} pairs of attestations have` : 'No pair of attestations has'} been assessed. Until then, grouping them under one name assumes the equivalence it ought to establish.`,
      limitations: `The descriptions entered here may be translations or summaries; judging equivalence needs the texts in their own languages. ${CORPUS_LIMIT}`,
      nextStep: 'Compare each pair in the concept view and record the reasoning, including where the comparison fails.',
      conceptIds: [k.id],
    });
  }

  const perKind = new Map<GapKind, number>();
  const at = now();
  return drafts.sort((a, b) => b.weight - a.weight).filter((d) => {
    const n = perKind.get(d.kind) ?? 0;
    perKind.set(d.kind, n + 1);
    return n < perRule;
  }).map(({ weight: _w, ...d }) => ({
    claimIds: [], conceptIds: [], publicationIds: [], ...d,
    id: `gap-${d.key}`, projectId: data.project.id, status: 'suggested', origin: 'heuristic', createdAt: at,
  }));
}
