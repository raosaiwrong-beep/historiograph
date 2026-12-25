// Third case of the project on mathematics: the fractions of the grain measure and the eye of Horus.
const HM = 'History of mathematics';
export default {
  claims: [
    { id: 'c26', src: 'peet', at: 'p. 26', q: 'it may have been an ingenious discovery of some scribe that they could be arranged in such a way as to form the sacred eye', say: 'The signs for parts of the hekat need not come from the eye. A scribe may have noticed later that they can be fitted together to form it.', t: 'historical', k: ['measure', 'fractions'], disc: HM, conf: 'moderate', on: ['rhind'] },
    { id: 'c27', src: 'pommerening', q: 'the hieratic Horus eye fractions in the medical papyri of the New Kingdom and the Late Period refer to the quadruple and not to the single Heqat', say: 'In the later medical papyri the parts are parts of a measure four times as large.', t: 'historical', k: ['measure'], disc: HM, conf: 'moderate', note: 'From the abstract. The author takes the name “Horus eye fractions” as given, and links 64 parts to the complete eye.' },
  ],
  relations: [
    ['c27', 'c26', 'similar', 'Both connect the signs with medicine. Peet thinks of the healing power of the eye, Pommerening of the measure in the recipes.'],
  ],
  sources: {
    nueye: {
      title: 'Book of the Dead of Nu, spells 71 and 125', aliases: ['pNu, the sound eye'], cat: 'papyrus', siglum: 'pLondon BM EA 10477', language: 'Middle Egyptian', script: 'Cursive hieroglyphs', genre: 'Funerary texts', findspot: 'Thebes', holding: 'British Museum, London', dynasty: '18', reign: 'Amenhotep II', date: [-1425, -1397, 'Reign of Amenhotep II'],
      about: 'Two places where the sound eye is filled or counted.', from: 'Transliteration from the corpus. English after its German translation.',
      passages: [
        { key: 'filling', label: 'Spell 125, line 18', or: [76, 47], has: 'mḥ wḏꜣ,t m Jwn,w', en: 'For I am that nose of the lord of the winds who gives life to all people, on that day of filling the sound eye in Heliopolis, on the last day of the second month of Peret.', com: [['textual', 'The filling has a day in the calendar and a place. It is a feast.']],
          cruxes: [{ kind: 'interpretation', at: 'mḥ wḏꜣ,t', q: 'What is filled when the eye is filled?', certainty: 'uncertain', options: [
            { text: 'The moon', why: 'A later ritual says that when the eye is in the fifteenth day, “it is the filling of the month” (ORAEC 16, sentence 73). The feast here falls at the end of a civil month, which does not settle the matter.' },
            { text: 'The measure, by adding up its parts', by: 'Gardiner (Grammar), for the signs of the corn measure', why: 'The verb mḥ, “fill” or “complete”, suits both an eye and a measure.', src: 'gardiner', at: '§ 266, 1' }] }] },
        { key: 'counting', label: 'Spell 71, line 11', or: [1451, 36], has: 'grḥ pwy n jp wḏꜣ,t', en: 'O you seven wise ones who carry the balance on that night of counting the sound eye, who cut off heads and sever necks, who rob hearts and take hearts away, who make a slaughter on the Island of Flames, I know you!', com: [['textual', 'The eye is counted, and a balance stands beside it. No number is given.']] }],
    },
    turineyes: {
      title: 'Book of the Dead of Iufankh, spell 163', aliases: ['pTurin 1791, spell 163'], cat: 'papyrus', siglum: 'pTurin Museo Egizio 1791', language: 'Middle Egyptian', script: 'Hieroglyphic', genre: 'Funerary texts', findspot: 'Thebes', holding: 'Museo Egizio, Turin', dynasty: 'Ptolemaic', date: [-332, -30, 'Ptolemaic Period'],
      about: 'The only sentence of the corpus in which the sound eye stands beside the word tj.t, “part” or “sign”.', from: 'Transliteration from the corpus. English after its German translation.',
      passages: [{ key: 'parts', label: 'Lines 10–11', or: [265, 20, 21], has: 'tj,t.pl n wḏꜣ,t.j', en: 'The parts (?) of your two sound eyes: “Shereshere” is the name of the one, “Shap, the god who makes the ka (?)” is the name of the other.', com: [['textual', 'The names belong to the two eyes and not to six fragments.']],
        cruxes: [{ kind: 'translation', at: 'tj,t.pl', q: 'Are the tj.t fractions, or images?', certainty: 'uncertain', options: [
          { text: 'Fractions or parts', by: 'The corpus (Bruchteile)', why: 'The word can mean a part.' },
          { text: 'Images or signs', why: 'What follows are two names for two eyes. A list of parts would need more than two. This is the reading preferred here.' }] }] }],
    },
    chestereight: {
      title: 'Papyrus Chester Beatty VIII', aliases: ['pBM EA 10688'], cat: 'papyrus', siglum: 'pBM EA 10688', language: 'Middle Egyptian', script: 'Hieratic', genre: 'Magical texts', findspot: 'Deir el-Medina', holding: 'British Museum, London', dynasty: '19–20', date: [-1292, -1077, 'Ramesside Period'],
      about: 'Spells for protection. The healer speaks as Thoth.', from: 'Transliteration from the corpus. English after its German translation.',
      passages: [{ key: 'thoth', label: 'Recto 9,1', or: [280, 81], has: 'mḥ.tj sjp.tj', en: 'For ⟨I⟩ have purified you. I am Thoth, who has brought the ⟨sound eye⟩, full and checked.', com: [['textual', 'Thoth brings the eye complete. “Checked” is a word from the storehouse.'], ['interpretation', 'This comes nearest to the story told in Gardiner’s Grammar. It speaks of completeness and names no parts.', 'gardiner', '§ 266, 1']] }],
    },
  },
  findings: {
    wedjat: {
      title: 'What stands beside the sound eye', question: 'Does an Egyptian text connect the eye with the fractions of the grain measure?', table: 'wedjat', weight: 'negative', queries: [['the sound eye (wḏꜣ.t)', ['wḏꜣ.t#52140']]],
      how: { steps: ['Collect every sentence with the word for the sound eye.', 'Look three words to each side for the verbs “fill”, “count” and “check”.', 'Look in the whole sentence for one of the fractions from 1/2 to 1/64 and for a grain measure.', 'Read every hit.'], set: [['Word', 'wḏꜣ.t, lemma 52140'], ['Window', 'three words'], ['Fractions', '1/2, 1/4, 1/8, 1/16, 1/32, 1/64']], covers: '111 sentences in 51 texts.', run: 'scripts/corpus-tables.mjs, table “wedjat”', vary: 'With a wider window the verbs are found more often. The two zeros remain, because they count whole sentences.' },
      reading: 'No. The eye is filled, counted and checked, and never divided into fractions or set beside a measure. The one sentence with the word for “part” gives names to the two eyes.', limits: 'The corpus has few temple inscriptions of the Greek and Roman periods, where such a play would be most likely. A drawing that puts the signs together would not be found by a search for words.',
      known: 'Peet doubted in 1923 that the signs come from the eye. Later criticism exists and could not be read.', examples: [['265', 'Spell 163.'], ['280', 'Thoth brings the eye full and checked.'], ['1451', 'The night of counting the eye.'], ['16', 'The eye on the fifteenth day of the month.']], on: ['nueye/filling', 'nueye/counting', 'turineyes/parts', 'chestereight/thoth'],
    },
  },
  cases: [{
    title: 'Are the grain fractions parts of the eye of Horus?', question: 'Many handbooks say that the signs for 1/2 to 1/64 of a hekat were taken from the parts of the sacred eye. What supports this?',
    background: 'Scribes wrote parts of the hekat with six special signs, each half of the one before. In 1911 Georg Möller noticed that their hieroglyphic forms can be put together to make the eye that Set tore out and Thoth healed. The name “Horus eye fractions” comes from this. Whether Egyptians thought so is another matter.',
    answers: [
      ['The signs were taken from the myth', 'Each fraction is a fragment of the torn eye. Thoth supplied the missing 1/64.', 'Gardiner, after Möller', { refs: [['gardiner', '§ 266, 1']] }],
      ['The signs are older and were fitted to the eye later', 'They were cursive marks. A scribe discovered that they could be read as an eye.', 'Peet (1923), as a possibility', { claims: ['c26'] }],
      ['The link is modern', 'It rests on Möller’s drawing alone.', 'Considered here, from the search in the corpus', { find: ['wedjat'] }],
    ],
    evidence: [
      { t: 'Put side by side, the six hieroglyphic signs make up the picture of the eye.', kind: 'interpretation', r: '++=', why: 'The fit is good for the hieroglyphs. It shows that they can be joined and not that this is where they come from.', refs: [['peet', 'p. 25'], ['gardiner', '§ 266, 1']] },
      { t: 'The hieratic signs are older and hardly look like parts of an eye.', r: '-++', why: 'Peet knew no hieroglyphic form before the Eighteenth Dynasty, and some only from the Twentieth. He wrote in 1923, and older examples may have been found since.', refs: [['peet', 'p. 26, note 1']] },
      { t: 'In the texts the eye is “filled”, “counted” and “checked”.', r: '+=-', why: 'These words are at home in the granary too. They suit the idea without stating it.', on: ['nueye/filling', 'nueye/counting', 'chestereight/thoth'], find: ['wedjat'] },
      { t: 'No sentence with the eye has a fraction or a measure.', r: '-=+', why: 'If the link was common knowledge, a hundred sentences might be expected to show it once. Scribes may not have written it down.', find: ['wedjat'] },
      { t: 'The six fractions add up to 63/64. No text read here says who supplied the rest.', r: '-=+', why: 'Gardiner writes “presumably” when he lets Thoth do it. The story is often told without the word.', refs: [['gardiner', '§ 266, 1']] },
      { t: 'In the later medical papyri 1/64 of the large hekat is one dja, a dose for a patient.', r: '==.', why: 'Sixty-four doses make the full measure, and doctors healed with it. Pommerening sees sense in this. Peet had pointed to medicine in 1923 as the place where the play could arise.', claims: ['c26', 'c27'], refs: [['pommerening', 'Abstract']] },
    ],
    history: [
      [1911, '1911', 'Möller arranges the signs as an eye.', 'rereading', 'He compares hieroglyphic and hieratic forms for his palaeography.', { refs: [['peet', 'p. 25'], ['chace', 'p. 31']] }],
      [1923, '1923', 'Peet warns that this need not be their origin.', 'criticism', 'The hieratic forms are older and look different.', { claims: ['c26'], refs: [['peet', 'pp. 25–26']] }],
      [1927, '1927', 'Gardiner’s Grammar teaches the myth as the source of the signs.', 'framing', 'The most used textbook tells the story as a fact, with “presumably” only for the last 1/64.', { refs: [['gardiner', '§ 266, 1']] }],
      [2003, '2003', 'Pommerening shows to which measure the signs in medical papyri refer.', 'new-method', 'Recipes are compared with vessels that have marks of volume.', { claims: ['c27'] }],
    ],
    assessment: 'Peet’s caution of 1923 has more support than the story that replaced it. The cursive signs are older than the pictures and do not look like an eye, and none of 111 sentences about the eye mentions a fraction. That Egyptians came to see the eye in the signs is possible, since the hieroglyphic forms fit so well and the verbs “fill” and “check” invite the play. That the signs come from it is unproved. The name “Horus eye fractions” should be used as a modern label.',
    unresolved: ['Why the hieroglyphic forms fit the eye, if the likeness was not intended.', 'Whether a Ptolemaic temple text states the link.', 'When the hieroglyphic forms are first found. Peet’s dates are a hundred years old.'],
    steps: ['Set the hieratic and the hieroglyphic signs side by side and cover the numbers.', 'Read the passages with “filling the eye” and ask each time what is filled.', 'Follow the sentence about Thoth and 1/64 through three textbooks and note where “presumably” is lost.'],
    decisive: ['An Egyptian drawing or text that names a part of the eye and gives its fraction.', 'Dated hieratic examples of the signs from the Old Kingdom, compared with drawings of the eye of that time.'],
    inaccessible: ['Möller’s article of 1911 is known through Peet and Chace.', 'The article of Pommerening was read in the abstract only.', 'Jim Ritter is said to have rejected the link in an article of 2002. No record of it was found in the databases that could be reached, so it is not used as evidence.'],
  }],
  foundations: {
    eyeforms: { kind: 'dating', title: 'The hieratic signs are older than the hieroglyphic ones', says: 'No hieroglyphic form of the signs for parts of the hekat is older than the Eighteenth Dynasty.', standing: 'supported', refs: [['peet', 'p. 26, note 1']], else: [['Older hieroglyphic examples exist and were unknown to Peet.', []]], wrong: 'The likeness to the eye could be original.' },
    eyesilence: { kind: 'assumption', title: 'A known link would show in the texts', says: 'If scribes derived the fractions from the eye, some text would mention both.', standing: 'inferred', find: ['wedjat'], else: ['It was a schoolroom joke that nobody wrote down.'], wrong: 'The silence of the corpus proves nothing.' },
  },
  rests: { 3: { 2: ['eyeforms'], 4: ['eyesilence'] } },
  arguments: {
    3: [
      { steps: [
        ['The hieroglyphic signs can be joined to form the eye.', 'supported', [], { ev: [1] }],
        ['The eye was torn and made complete by Thoth.', 'attested', [], { ev: [3] }],
        ['Such a fit is unlikely to be chance.', 'inferred', [], { refs: [['peet', 'p. 25']] }],
        ['The signs were made from the parts of the eye.', 'possible', [1, 2, 3]],
      ],
        against: [[4, 'The older hieratic signs do not look like parts of an eye.', undefined, { ev: [2], refs: [['peet', 'p. 26, note 1']] }], [3, 'If the pictures were drawn after the cursive signs with the eye in mind, the fit is intended and still late.', undefined, { claims: ['c26'] }]],
        weak: ['It explains the pictures and leaves out the cursive forms, which were in use first.'] },
      { steps: [
        ['The cursive signs came first.', 'supported', [], { ev: [2], rests: ['eyeforms'] }],
        ['The hieroglyphic signs fit the eye.', 'supported', [], { ev: [1] }],
        ['The likeness was brought in when the hieroglyphs were drawn.', 'probable', [1, 2]],
      ],
        against: [[3, 'No Egyptian source says that anyone did this.', undefined, { find: ['wedjat'] }]],
        weak: ['The dates of the first forms were not checked against newer finds.'] },
      { steps: [
        ['None of 111 sentences joins the eye with a fraction or measure.', 'attested', [], { ev: [4] }],
        ['A known link would have left a trace.', 'inferred', [], { rests: ['eyesilence'] }],
        ['The link was first made in 1911.', 'possible', [1, 2]],
      ],
        against: [[2, 'The corpus is thin exactly where priestly word play is thickest.', undefined, { find: ['wedjat'] }], [3, 'It does not explain why the pictures fit.', undefined, { ev: [1], refs: [['peet', 'p. 25']] }]],
        weak: ['It argues from silence and leaves the good fit to chance.'] },
    ],
  },
  literal: {
    'nueye/filling': 'Because I (am) indeed that nose of (the) lord of winds, (who) makes live all (the) people, (on) that day of filling (the) sound-eye in Heliopolis, in month 2 of Peret, last day.',
    'turineyes/parts': '(The) parts (or: images) of your two sound-eyes: Shereshere (is the) name of the one; Shap-god-making-ka (?) (is the) name of the other.',
    'chestereight/thoth': 'Because ⟨I⟩ have purified you, I (am) Thoth, (who) brings ⟨the sound eye⟩, (it) being filled, (it) being checked.',
  },
  language: {
    'nueye/filling': [['lexicon', 'mḥ', 'To fill, to be full, to complete. The same verb is used for a granary, for a measure and for the moon.'], ['grammar', 'hrw pwy n mḥ', '“That day of filling”: an infinitive after n. It names an event and has no subject.']],
    'nueye/counting': [['lexicon', 'jp', 'To count, to reckon, to assess. The Turin copy of spell 125 (ORAEC 617) has ḥsb, “to count”, where that of Nu has “fill”.']],
    'chestereight/thoth': [['grammar', 'mḥ.tj sjp.tj', 'Two statives with a feminine ending. They describe the eye.'], ['lexicon', 'sjp', 'To check or inspect, said of property and of temple stores.']],
  },
  gaps: [{ title: 'From “presumably” to fact', why: 'Gardiner marked the part of Thoth in the missing 1/64 as a guess. The story now circulates without the mark.', limits: 'The spread was not measured here. It is an impression from general reading.', next: 'Follow the sentence through histories of mathematics from 1927 to the present and record what each one cites.', claims: ['c26'], concepts: ['measure', 'origin'], state: 'partly-studied', known: 'Peet objected in 1923. A critical article of 2002 is said to exist and was not found.' }],
  certainty: {
    established: ['The corpus has no sentence that joins the sound eye with a fraction or a measure (111 sentences read by search).'],
    accepted: ['The six signs name halves, quarters and so on down to 1/64 of a hekat (Peet 1923, p. 25; Chace 1927, p. 31).'],
    disputed: ['Whether the signs come from the eye (Gardiner, Grammar § 266) or were fitted to it later (Peet 1923, p. 26).'],
    unsupported: ['That an Egyptian text lets Thoth supply the missing 1/64. Gardiner writes “presumably”.'],
  },
};
