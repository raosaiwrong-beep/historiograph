// Third case of the project on Egyptology itself: how the Lament of Ipuwer became history.
const E = 'Egyptology';
export default {
  claims: [
    { id: 'c17', src: 'development', q: 'The unhappy state of Egypt depicted by the sage must have existed in the obscure and little-known period', say: 'The Lament of Ipuwer describes real conditions just before the Middle Kingdom.', t: 'historical', k: ['evidence'], disc: E, conf: 'high', on: ['ipuwer'], note: 'The sentence argues from the text to the period and calls the period little known.' },
  ],
  relations: [
    ['c17', 'c03', 'similar', 'Both draw a picture of real life from texts, and neither asks at this point what kind of text it is.'],
  ],
  sources: {
    ipuwer: {
      title: 'The Lament of Ipuwer', aliases: ['Admonitions of an Egyptian Sage', 'pLeiden I 344 recto'], cat: 'papyrus', siglum: 'pLeiden I 344 recto', language: 'Middle Egyptian', script: 'Hieratic', genre: 'Literary lament', findspot: 'Saqqara (reported)', holding: 'Rijksmuseum van Oudheden, Leiden', dynasty: '19', date: [-1292, -1190, 'Nineteenth Dynasty (only copy)'],
      about: 'A sage complains before a king that the world is upside down. Beginning and end are lost. One copy survives, written long after any period to which it has been referred.', from: 'Transliteration and English translation from the corpus.',
      events: [['gardinerbook', 'published', 1909, 'Edition by Gardiner, The Admonitions of an Egyptian Sage', { src: 'admonitions', at: 'title page' }]],
      passages: [
        { key: 'sandals', label: 'Column 2, line 4', or: [21, 38, 39], has: 'm nb ꜥḥꜥ', corpusLanguage: 'English', en: 'O, yet the poor have become the owners of riches; he who could not make for himself sandals is the owner of wealth.', com: [['textual', 'The first of a long row of sentences with one plan: who had nothing now owns everything.']] },
        { key: 'king', label: 'Column 7, line 1', or: [21, 232], has: 'šdi̯(.t) nsw', corpusLanguage: 'English', en: 'For look, things have been done which have not been done before, having come ⟨to⟩ the removal of the king by wretches.', com: [['textual', 'The most concrete event in the text. No king is named.']],
          cruxes: [{ kind: 'translation', at: 'šdi̯(.t) nsw', q: 'Was a king deposed, or was a dead king taken from his tomb?', certainty: 'uncertain', note: 'The verb šdi̯ means to take away or to remove.', options: [
            { text: 'A living king was removed', by: 'The translation of the corpus leaves this open and suggests it', why: 'The lines after that speak of rebels against the royal serpent and of the fall of the Residence.' },
            { text: 'A royal burial was robbed', why: 'The next sentences say that he who was buried as a falcon is on a bier (?) and that what the pyramid hid is empty. No later study was read on this point.' }] }] },
        { key: 'boat', label: 'Columns 7,12 and 8,1', or: [21, 262, 272], has: 'jw,tj ḫ,t', corpusLanguage: 'English', en: 'Look, he who could not hew for himself a boat is the owner of ships; […] Look, he who had nothing is an owner of wealth;', com: [['textual', 'The same plan, now introduced with “look”.']] }],
    },
    neferti: {
      title: 'The Prophecy of Neferti', aliases: ['pPetersburg 1116 B'], cat: 'papyrus', siglum: 'pPetersburg 1116 B verso', language: 'Middle Egyptian', script: 'Hieratic', genre: 'Literary prophecy', findspot: 'Saqqara', holding: 'State Hermitage Museum, Saint Petersburg', dynasty: '18', reign: 'Amenhotep II (this copy)', date: [-1425, -1397, 'Reign of Amenhotep II (this copy)'],
      about: 'A wise man at the court of Snofru foretells chaos and a king Ameny who ends it. The king is usually taken as Amenemhat I.', from: 'Transliteration from the corpus. English after its German translation.',
      passages: [
        { key: 'arm', label: 'Lines 54–56', or: [106, 129, 134, 135], has: 'm nb ꜥ', en: 'The weak of arm is now lord of an arm. […] The wretched will gather wealth and the great will show respect (?) in order to exist. Only the poor will eat bread.', com: [['textual', 'The same reversal, in a text that everyone reads as composed.']] },
        { key: 'ameny', label: 'Lines 57–58', or: [106, 138, 139], has: 'Jmn,y', en: 'It is so that a king will come who belongs to the South. Ameny, true of voice, is his name.', com: [['interpretation', 'The chaos is there so that the king can end it. The epithet “true of voice” is that of a dead man, which betrays a writer who looks back.']] }],
    },
    khakheper: {
      title: 'The Words of Khakheperreseneb', aliases: ['tBM EA 5645'], cat: 'object', siglum: 'BM EA 5645', language: 'Middle Egyptian', script: 'Hieratic', genre: 'Literary lament', findspot: 'Western Thebes', holding: 'British Museum, London', dynasty: '18', date: [-1539, -1292, 'Eighteenth Dynasty (this copy)'],
      about: 'A writing board. A priest named after King Senwosret II wants to complain about the state of the land in words that no one has used before.', from: 'Transliteration from the corpus. English after its German translation.',
      passages: [
        { key: 'words', label: 'Recto, lines 2–3', or: [267, 1, 3], has: 'ḫnw.pl ḫmmj', en: 'Had I but unknown phrases, strange sayings, new words that have not passed by, free of repetition, without a saying of handed-down speech that the ancestors have spoken! […] What has been said is said.', com: [['textual', 'The writer knows a tradition of such speeches and suffers from it.']] },
        { key: 'land', label: 'Recto, lines 10–11', or: [267, 18, 23, 24], has: 'jsf,t m-ẖn(w) zḥ', en: 'I am pondering on what has happened, the state of things that has come about throughout the land. […] Right has been put outside. Wrong is inside the council hall.', com: [['interpretation', 'Gardiner knew of no trouble in the reign of Senwosret II or soon after and called this pessimism general and literary.', 'admonitions', 'pp. 110–111']] }],
    },
    hetepi: {
      title: 'Stela of Hetepi', cat: 'stela', language: 'Middle Egyptian', script: 'Hieroglyphic', genre: 'Biography', findspot: 'Elkab', holding: 'Egyptian antiquities magazine, Edfu', dynasty: '11', reign: 'Intef II', date: [-2067, -2019, 'Reign of Intef II'],
      about: 'An official of the First Intermediate Period speaks of hunger in his district.', from: 'Transliteration and English translation from the corpus.',
      passages: [{ key: 'hunger', label: 'Lines 6–7', or: [917, 13, 15], has: 'snb-jb ḫpr m spꜣ,t tn', corpusLanguage: 'English', en: 'A hunger of many years came to pass in this district, […] The threshing-floor was sere with 220 sheaves.', com: [['textual', 'A dated witness, with a place and a figure. He reports hunger and says nothing of a world turned over.']] }],
    },
  },
  findings: {
    reversal: {
      title: 'The sentence “he who had nothing is now an owner”', question: 'Are the reversals in Ipuwer a common way of speaking or a device of this text?', table: 'reversal', weight: 'supported', queries: [],
      how: { steps: ['Take the plan of the sentence and not its words.', 'Search all transcriptions of the corpus for the plan.', 'Do the same with three short phrases that the Lament repeats.', 'Compare with the text that has each phrase most often after Ipuwer.'], set: [['Plans', 'tm … n=f … m nb; jw,tj … m nb'], ['Phrases', 'jw ms; m=tn; ḫt tꜣ']], covers: 'All texts of the corpus.', run: 'scripts/corpus-tables.mjs, table “reversal”', vary: 'Neferti expresses the same thought with other words and is not counted by this search.' },
      reading: 'Thirteen sentences in Ipuwer follow one of two plans, and no other text of the corpus has either. The complaint is carried by set openings: “O, yet” stands 53 times, and at most twice elsewhere. A reporter does not write like this. The phrase “throughout the land” is no sign of the style, because another text has it nearly as often.',
      limits: 'The search finds a wording. Reversal as a thought is found in Neferti too. That a text is composed does not prove that it is untrue.', known: 'Breasted noted in 1912 that the strophes begin with the same phrase and that the content has no order.',
      examples: [['21', 'All thirteen.'], ['106', 'Neferti, with the same thought in other words.']], on: ['ipuwer/sandals', 'ipuwer/boat', 'neferti/arm'], refs: [['development', 'p. 204']],
    },
  },
  cases: [{
    title: 'Is the Lament of Ipuwer a report of events?', question: 'Histories of Egypt have used one poem as the main witness for a social revolution. What allows this?',
    background: 'The First Intermediate Period left many modest tombs and few long texts. When Gardiner published the Lament in 1909, it seemed to fill the gap: foreigners in the Delta, a king removed, the poor in the houses of the rich. The only copy was written many centuries after the period it was held to describe.',
    answers: [
      ['Yes: it describes a real collapse', 'The sage saw what he complains of, or lived close to it.', 'Breasted (1912)', { refs: [['development', 'pp. 203–204']], claims: ['c17'] }],
      ['No: it is a composed picture of a world without a king', 'The upside-down world shows by contrast what order is. No date follows from it.', 'Considered here, from the comparison with Neferti and Khakheperreseneb', { find: ['reversal'], on: ['neferti/arm', 'khakheper/words'] }],
      ['It is literature that keeps a memory', 'The text was written later and gives form to experiences of hunger and disorder.', 'Gardiner (1909), with a date in the Twelfth Dynasty. Morris (2020) with the study of trauma', { refs: [['admonitions', 'pp. 110–112'], ['morris', 'Abstract']] }],
    ],
    evidence: [
      { t: 'The text names foreigners in Egypt, broken trade with Byblos, an empty treasury and the removal of a king.', r: '+==', why: 'These are the points that sound like events. No name and no year is given with any of them.', on: ['ipuwer/king'] },
      { t: 'Thirteen sentences repeat one plan: he who had nothing is now an owner.', r: '-++', why: 'Such a series is a work of rhetoric. It could dress up a true change, and nothing in it can be checked.', find: ['reversal'], on: ['ipuwer/sandals', 'ipuwer/boat'] },
      { t: 'Neferti describes the same reversal as a prophecy that praises a king.', r: '-++', why: 'The motif served a purpose there. It was at hand for any writer who needed chaos.', on: ['neferti/arm', 'neferti/ameny'] },
      { t: 'Khakheperreseneb complains about the land in the peaceful time of Senwosret II or later.', r: '-+=', why: 'Lament could be written without a disaster. The author says himself that all such words have been used before.', on: ['khakheper/words', 'khakheper/land'], refs: [['admonitions', 'pp. 110–111']] },
      { t: 'Dated stelae of the Eleventh Dynasty speak of years of hunger.', r: '+=+', why: 'Hetepi and Djari confirm hunger in the reign of Intef II. Neither speaks of a removed king or of poor men who became rich.', on: ['hetepi/hunger'], refs: [[null, 'ORAEC 1694, stela of Djari, line 3']] },
      { t: 'The only copy dates from the Nineteenth Dynasty.', r: '-.+', why: 'Between the supposed events and the papyrus lie more than seven centuries. The date of composition has to be inferred from language and content.', refs: [['admonitions', 'pp. 17–18 and 112']] },
      { t: 'Gardiner and Sethe referred it to two different periods.', kind: 'interpretation', r: '-+=', why: 'If the First Intermediate Period and the time of the Hyksos both fit, the description is not specific.', refs: [['admonitions', 'p. 18']] },
    ],
    history: [
      [1909, '1909', 'Gardiner publishes the text and weighs two dates for its events.', 'new-evidence', 'He writes that few will dispute some historical background. Which one, the time before the Middle Kingdom or the Hyksos invasion, he leaves open at first. He thinks that the text itself was written under the Twelfth Dynasty, with no more than “a strong presumptive probability”.', { refs: [['admonitions', 'pp. 17–18 and 110–112']] }],
      [1912, '1912', 'Breasted states that the conditions “must have existed”.', 'framing', 'Of Gardiner’s two periods one is left. Breasted calls it “obscure and little-known” and fills it from the poem.', { claims: ['c17'] }],
      [2020, '2020', 'Morris reads it beside studies of famine, memory and trauma.', 'new-method', 'The text is taken seriously again, as a witness to experience and not as a chronicle.', { refs: [['morris', 'Abstract']] }],
    ],
    assessment: 'The Lament is not a report. Its complaints follow set plans, its closest relatives are fictions, and two very different periods have been found in it. Hunger in the Eleventh Dynasty is documented, but by stelae. Whether the poem keeps a memory of that time or of another cannot be shown from what was read here. The history of its use is clearer. Gardiner took some historical background for granted and weighed two periods for it. Three years later Breasted wrote that it “must have existed” in one of them. A date for the text cannot be taken from the events if the events are known only from the text.',
    unresolved: ['When the Lament was composed.', 'Whether the “removal of the king” means a deposition or the robbery of a tomb.', 'What the lost beginning said about the speaker and the occasion.'],
    steps: ['Mark in one column of the papyrus every statement that could be checked against another source.', 'Set the reversals beside those of Neferti.', 'Follow Gardiner’s two dates for the calamity through three later histories and note which of them still names both.'],
    decisive: ['An older copy with a date.', 'An independent record of one event that the text names.'],
    inaccessible: ['Enmarch’s edition and commentary (2005 and 2008) were not available. They are the starting point for any further work.', 'Morris (2020) was read in the abstract only.', 'Of Gardiner’s book the introduction and the conclusion were read, not the commentary.'],
  }],
  foundations: {
    ipuwerdate: { kind: 'dating', title: 'The Lament was composed near the events', says: 'Author and collapse belong to the same time.', standing: 'disputed', refs: [['development', 'pp. 203–204']], else: [['It was written under the Twelfth Dynasty.', [['admonitions', 'p. 112']]], ['It was written at the end of the Hyksos Period.', [['admonitions', 'pp. 18 and 112']]]], wrong: 'It is no eyewitness of anything.' },
    ipuwercircle: { kind: 'assumption', title: 'The events are known apart from the text', says: 'The collapse described in the Lament is also attested elsewhere.', standing: 'inferred', on: ['hetepi/hunger'], else: ['Only hunger is attested. The revolution is known from the poem alone.'], wrong: 'Text and period prove each other in a circle.' },
  },
  rests: { 3: { 1: ['ipuwerdate'], 5: ['ipuwercircle'] } },
  arguments: {
    3: [
      { steps: [
        ['The sage names foreigners, hunger and the removal of a king.', 'attested', [], { ev: [1] }],
        ['Hunger is attested in the Eleventh Dynasty.', 'attested', [], { ev: [5], rests: ['ipuwercircle'] }],
        ['He wrote close to the events.', 'disputed', [], { rests: ['ipuwerdate'] }],
        ['The Lament describes the collapse before the Middle Kingdom.', 'leap', [1, 2, 3]],
      ],
        against: [[4, 'The one point that is confirmed is the least special. Hunger returned often.', undefined, { on: ['hetepi/hunger'] }], [3, 'Gardiner preferred a date under the Twelfth Dynasty.', undefined, { refs: [['admonitions', 'p. 112']] }]],
        weak: ['The period was called little known, and then described from this text.'] },
      { steps: [
        ['The complaints follow plans found in no other text.', 'attested', [], { ev: [2] }],
        ['The same thought serves the praise of a king in Neferti.', 'attested', [], { ev: [3] }],
        ['Khakheperreseneb wrote such a lament without a known disaster.', 'supported', [], { ev: [4] }],
        ['The Lament is a composed picture, and no event can be dated by it.', 'probable', [1, 2, 3]],
      ],
        against: [[4, 'Poets also write about what has happened. A composed form does not exclude a true cause.', 'Agreed. The conclusion concerns the use as evidence and not the truth of every line.', { refs: [['morris', 'Abstract']] }]],
        weak: ['It explains the form and leaves the references to Byblos and Crete without a reason.'] },
      { steps: [
        ['Hunger and disorder are documented before the Middle Kingdom.', 'supported', [], { ev: [5] }],
        ['The text is later than these events.', 'inferred', [], { ev: [6] }],
        ['Societies give disasters a literary form after they have passed.', 'supported', [], { refs: [['morris', 'Abstract']] }],
        ['The Lament keeps a memory of the First Intermediate Period.', 'possible', [1, 2, 3]],
      ],
        against: [[4, 'Nothing in the text says which disaster is remembered.', undefined, { on: ['ipuwer/king'], refs: [['admonitions', 'p. 18']] }]],
        weak: ['Memory is hard to tell from invention when there is one witness.'] },
    ],
  },
  literal: {
    'neferti/arm': '(The) weak of arm (is) as owner of arm. […] […] wretched (is) to make wealth, (the) great (one) (?) … to become. It is (the) poor (who) will eat bread.',
    'neferti/ameny': 'A king it is, (who) will come […], who comes, of […], to (the) South. Ameny, true-of-voice, (is) his name.',
    'khakheper/words': 'Would that to me (were) phrases unknown, sayings strange, in words new that have not passed, empty of repetitions, without (a) saying of passing-on of mouth that (the) ancestors said. […] What has been said (is) said.',
    'khakheper/land': 'It is I, pondering on (the) things that happened, (the) states (that) happened throughout (the) land. […] One puts right outside. Wrong (is) in (the) inside of (the) hall.',
  },
  language: {
    'ipuwer/sandals': [['grammar', 'jw ms', 'An opening that contradicts: “but surely”, “O, yet”. It begins 53 sentences here.'], ['grammar', 'tm jri̯.t', 'Negative participle of tm: “he who did not make for himself”. The corpus translates “could not”.'], ['lexicon', 'ꜥḥꜥ(,w)', 'Heaps, stores, wealth. In 7,12 the similar word for ships is supplied by the editors.']],
    'ipuwer/king': [['lexicon', 'ḥwrw', 'Wretched or lowly people. The word judges and does not name a class.']],
    'neferti/ameny': [['grammar', 'nsw pw r jy.yt', '“It is a king who will come”: a sentence with pw, followed by r and the infinitive for the future.']],
    'khakheper/words': [['lexicon', 'ḫnw', 'Utterances or phrases, here the material of a writer.']],
  },
  gaps: [{ title: 'From two possible periods to one: how a poem became history', why: 'Gardiner weighed two periods for the calamity in 1909. Breasted’s account of 1912 gives one, with “must have existed”.', limits: 'Two authors do not make a history of reception. Studies of this reception exist and were not read.', next: 'Compare how general histories from 1912 to the present introduce the text, and record what else each one cites for a social revolution.', claims: ['c17'], concepts: ['evidence'], state: 'well-established', known: 'The use of Ipuwer as history has long been criticised. Only the abstract of Morris (2020) could be read here.' }],
  connections: [
    ['source:ipuwer', 'uses the same motif as', 'source:neferti', 'supported', 'Both say that the poor own and the great serve.', { against: 'The wording differs, and the direction of any borrowing is unknown.', on: ['ipuwer/sandals', 'neferti/arm'] }],
    ['source:ipuwer', 'describes the time of', 'source:hetepi', 'disputed', 'Both speak of want in the land.', { against: 'The stela is dated and reports hunger only. The poem is undated.', claims: ['c17'], on: ['hetepi/hunger'], refs: [['admonitions', 'p. 112']] }],
  ],
  certainty: {
    established: ['The only copy of the Lament of Ipuwer is of the Nineteenth Dynasty (ORAEC 21).', 'Hunger in the reign of Intef II is recorded on dated stelae (ORAEC 917, 1694).'],
    accepted: ['The Prophecy of Neferti was written after the king whom it foretells.'],
    disputed: ['When the Lament was composed (Gardiner 1909, p. 112, against Sethe).'],
    unsupported: ['A social revolution before the Middle Kingdom, as far as it rests on the Lament alone.'],
  },
};
