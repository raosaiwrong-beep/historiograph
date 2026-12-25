// Third case of the project on Egypt and Greece: residues and wḫd.w.
const HS = 'History of science';
export default {
  claims: [
    { id: 'c23', src: 'herodotus', at: 'II.77', q: 'For three successive days in each month they purge, hunting after health with emetics and clysters, and they think that all the diseases which exist are produced in men by the food on which they live', say: 'Egyptians purge every month, because they derive all diseases from food.', t: 'historical', k: ['transmission', 'testimony'], disc: HS, conf: 'moderate', on: ['purging'], note: 'The only Greek statement of this theory read here that names the Egyptians. It says nothing of a loan.' },
  ],
  relations: [
    ['c23', 'c01', 'similar', 'In both passages Herodotus explains an Egyptian custom by a theory: measuring land by the flood, purging by the harm in food.'],
  ],
  sources: {
    ebersmedical: {
      title: 'Papyrus Ebers, medical text', aliases: ['pEbers'], cat: 'papyrus', siglum: 'pEbers', language: 'Middle Egyptian', script: 'Hieratic', genre: 'Medical handbook', findspot: 'Thebes', holding: 'University Library, Leipzig', dynasty: '18', date: [-1550, -1500, 'About the beginning of the Eighteenth Dynasty'],
      about: 'The longest Egyptian medical handbook. A treatise on the vessels of the body stands near its end.', from: 'Transliteration from the corpus. English after its German translation.',
      passages: [
        { key: 'vessels', label: 'Vessel treatise, 100,11–12', or: [69, 42, 44], has: 'jbḥ m ḥs', en: 'Four vessels open to the anus. […] The anus opens to every vessel on the right side and the left side, in (?) the arms and in (?) the legs, and they overflow with faeces.', com: [['textual', 'Faeces can get from the bowel into the vessels of the limbs.']] },
        { key: 'heart', label: 'Vessel treatise, 101,8', or: [69, 68], has: 'wḫd,w ḥr ḥꜣ,tj', en: 'As for “the heart kneels because of wekhedu”: it means that his heart is small inside his belly and that wekhedu are upon his heart.', com: [['textual', 'The treatise explains older phrases. The wḫd.w lie on the heart. It is not said that they came from the bowel.']],
          cruxes: [{ kind: 'translation', at: 'wḫd,w', q: 'What are the wḫd.w?', certainty: 'uncertain', note: 'The corpus itself has three German renderings, each chosen by the editor of one papyrus. The word is left in transcription here.', options: [
            { text: 'Something that sets off disease', by: 'The corpus, for the papyri Ebers and Berlin 3038 (Krankheitsauslöser, with a question mark)', why: 'They move in the body, settle, block it and are removed with drugs.', on: ['berlinmedical/risen'] },
            { text: 'Demons that cause pain', by: 'The corpus, for the London papyrus (Schmerzdämonen, ORAEC 7)', why: 'In spells there are male and female ones beside gods and the dead.', on: ['ebersmedical/spell'] },
            { text: 'Rotting matter from the bowel', by: 'Steuer and Saunders (1959), whose title compares Egyptian and Cnidian ideas of disease', why: 'The treatise joins bowel and vessels. This is the option on which the Greek parallel rests, and the book was not read.', src: 'dukes', at: 'title of the book reviewed' }] }] },
        { key: 'spell', label: 'Spell against swellings, 30,9', or: [54, 110], has: 's,t-ꜥ wḫd,w s,t-ꜥ wḫd,t', en: 'No rites shall be performed in Abydos to remove the working of a god, the working of a goddess, the working of a wekhedu, the working of a female wekhedu, the working of a dead man, the working of a dead woman and so on, the working of any evil thing that is in this body of mine, in this flesh of mine, in these limbs of mine.', com: [['textual', 'Here the same word has a feminine beside it and stands between gods and the dead.']] }],
    },
    purging: {
      title: 'Herodotus, Histories II.77', aliases: ['Egyptian purges'], cat: 'manuscript', language: 'Ancient Greek', script: 'Greek', genre: 'History', date: [-450, -420, '5th century BCE'],
      about: 'Herodotus describes how the Egyptians of the farmland look after their health, and gives their reason.', from: 'Read in the English translation quoted here; no Greek edition was consulted.',
      passages: [{ key: 'days', label: 'II.77', tr: [{ src: 'herodotus', at: 'II.77', q: 'they think that all the diseases which exist are produced in men by the food on which they live', credit: 'G. C. Macaulay, 1890' }], com: [['interpretation', 'The reason is given as the opinion of the Egyptians. How Herodotus learned it he does not say here.', 'herodotus', 'II.77']] }],
    },
    berlinmedical: {
      title: 'Papyrus Berlin 3038, medical text', aliases: ['Berlin Medical Papyrus', 'Papyrus Brugsch'], cat: 'papyrus', siglum: 'pBerlin P 3038', language: 'Middle Egyptian', script: 'Hieratic', genre: 'Medical handbook', findspot: 'Saqqara', holding: 'Ägyptisches Museum, Berlin', dynasty: '19', reign: 'Ramesses II', date: [-1279, -1213, 'Reign of Ramesses II'],
      about: 'It has more on the wḫd.w than any other papyrus of the corpus, and it contains a second copy of the treatise on the vessels.', from: 'Transliteration from the corpus. English after its German translation.',
      passages: [
        { key: 'risen', label: 'Column 13, line 6', or: [6, 572, 574], has: 'ḫpr.n=f m šnꜥ', en: 'One who has a nest of wekhedu in his belly and who tastes (?) his heart: […] When it has risen in him and has become an obstruction, you shall make for him remedies that treat the wekhedu and remedies that break up the wekhedu in his belly.', com: [['textual', 'The wḫd.w sit in the belly, rise and block.']] },
        { key: 'anus', label: 'Column 17, line 1', or: [6, 682], has: 'dr wḫd,w m ẖ,t', en: 'Remedy to remove wekhedu in the belly, blockages by wekhedu and obstructions of the anus.', com: [['textual', 'The closest approach of the two ideas in the corpus: wḫd.w and an obstructed anus in one title.']] }],
    },
  },
  findings: {
    wekhedu: {
      title: 'Where the wḫd.w are, and what they do', question: 'Does an Egyptian text say that the wḫd.w arise from the contents of the bowel?', weight: 'negative',
      queries: [['wḫd.w', ['wḫd.w#49410']], ['wḫd.w and the anus in one sentence', ['wḫd.w#49410', 'pḥ.wyt#61520'], undefined, { mode: 'sentence' }], ['wḫd.w and the belly in one sentence', ['wḫd.w#49410', 'ẖ.t#122080'], undefined, { mode: 'sentence' }], ['wḫd.w and faeces in one sentence', ['wḫd.w#49410', 'ḥs#109370'], undefined, { mode: 'sentence' }]],
      reading: 'No sentence says so. The word stands in {0} texts. In {1} of them it shares a sentence with the anus, in {2} with the belly, and in {3} with the word for faeces. The vessel treatise lets faeces flood the vessels, and it puts wḫd.w on the heart. The step from one to the other is made by the modern reader.',
      limits: 'The verb wḫd, “to suffer”, was left out, and so was the feminine wḫd.t. Other words for waste may exist. Papyri outside the corpus were not searched.', known: 'Steuer and Saunders made the connection in a book of 1959. Whether they name the missing step is not known here.',
      examples: [['6', 'Papyrus Berlin 3038: a nest in the belly, a blockage, the anus.'], ['69', 'The vessel treatise.'], ['54', 'A spell with male and female wḫd.w.']], on: ['ebersmedical/vessels', 'ebersmedical/heart', 'berlinmedical/anus'],
    },
  },
  cases: [{
    title: 'Did the Greek theory of residues come from Egypt?', question: 'Greek doctors explained disease from undigested remains of food. Did they take the idea from the Egyptian doctrine of the wḫd.w?',
    background: 'Egyptian medical papyri speak of wḫd.w that move through the body and cause harm. Some modern scholars understood them as rotting matter from the bowel and compared them with the residues of the doctors of Cnidus. If that is right, a theory travelled to Greece and not only a recipe.',
    answers: [
      ['Yes, a loan', 'Cnidian doctors took over the Egyptian explanation of disease.', 'The comparison in Steuer and Saunders (1959), known here from its title', { refs: [['dukes', 'title of the book reviewed']] }],
      ['Two similar answers to one experience', 'Purging and the sight of what it brings out suggest such a theory anywhere.', 'Considered here', { on: ['ebersmedical/vessels'], claims: ['c23'] }],
      ['The Egyptian doctrine is a modern construction', 'No Egyptian text says that wḫd.w come from the bowel.', 'Considered here, from the search below', { find: ['wekhedu'] }],
    ],
    evidence: [
      { t: 'Herodotus says that Egyptians purge three days a month because they think all diseases come from food.', r: '+=-', why: 'A Greek of the fifth century gives the theory and names its owners. He may have put a Greek theory into Egyptian heads.', claims: ['c23'], on: ['purging/days'] },
      { t: 'The vessel treatise says that the vessels of the limbs overflow with faeces.', r: '+==', why: 'The bowel does poison the body here. The passage does not use the word wḫd.w.', on: ['ebersmedical/vessels'] },
      { t: 'A title in the Berlin papyrus joins wḫd.w in the belly with an obstructed anus.', r: '+=-', why: 'It is the strongest link found between the two ideas. A list of ailments for one drug is not a theory of their cause.', on: ['berlinmedical/anus'], find: ['wekhedu'] },
      { t: 'No sentence of the corpus has wḫd.w together with the word for faeces.', r: '-.+', why: 'The identification has to be inferred. Silence does not refute it, because the papyri seldom explain anything.', find: ['wekhedu'] },
      { t: 'In spells the wḫd.w are male and female and stand beside gods and the dead.', r: '--=', why: 'A residue has no sex. The word covers more than matter, or it had two meanings.', on: ['ebersmedical/spell'] },
      { t: 'The Greek account of the theory of residues, the Anonymus Londinensis, is a papyrus of the Roman period.', r: '=..', why: 'It reports doctors who lived centuries before. It was not available, so the Greek side is weakly documented here.', refs: [[null, 'Anonymus Londinensis, not read']] },
    ],
    history: [
      [1959, '1959', 'Steuer and Saunders publish Ancient Egyptian and Cnidian Medicine.', 'framing', 'Two medical literatures are compared by their theory of cause.', { refs: [['dukes', 'title of the book reviewed']] }],
      [2024, '2024', 'Reggiani asks for a framework of interactions in place of single loans.', 'criticism', 'Attention turns to the documents of doctors who worked in Egypt.', { claims: ['c22'] }],
    ],
    assessment: 'Both peoples thought that what stays in the belly makes the body ill. On the Egyptian side this is certain from the vessel treatise. That the wḫd.w are this matter is a good guess and no statement of any text read here. On the Greek side only Herodotus could be read, and he describes Egyptians. A loan is therefore possible and unproved. The case is weaker than that of the garlic test, where several arbitrary details agree. Here only a general idea agrees, and general ideas can arise twice.',
    unresolved: ['Whether the wḫd.w of the recipes and those of the spells are one idea.', 'How close the wording of the Cnidian doctors comes to the Egyptian treatise.', 'Whether Herodotus had the theory from Egyptians or supplied it himself.'],
    steps: ['Read the vessel treatise and mark each cause it gives for an illness.', 'Search for wḫd.w and write down what each text lets them do.', 'Read the reports on Euryphon and Herodicus of Cnidus in the Anonymus Londinensis and look for details, not for general likeness.'],
    decisive: ['An Egyptian sentence that says from what the wḫd.w arise.', 'A Demotic medical text that uses the word beside a Greek term.'],
    inaccessible: ['Steuer and Saunders (1959) was not available, nor were its reviews. Only the record of one review was seen.', 'The Anonymus Londinensis was not read in any edition or translation.', 'Jouanna’s studies of Egyptian and Greek medicine (English edition 2012) were not read.'],
  }],
  foundations: {
    wekheduwaste: { kind: 'reading', title: 'The wḫd.w are matter from the bowel', says: 'The harmful things of the medical papyri are rotting remains that enter the vessels.', standing: 'inferred', on: ['ebersmedical/vessels', 'berlinmedical/anus'], find: ['wekhedu'], else: [['They are agents of disease without a stated origin.', []], ['They are demons.', []]], wrong: 'The Egyptian half of the parallel disappears.' },
    herodotusfood: { kind: 'assumption', title: 'Herodotus reports an Egyptian opinion', says: 'The derivation of diseases from food is what Egyptians told him.', standing: 'inferred', on: ['purging/days'], claims: ['c23'], else: ['He explains an Egyptian custom with a Greek theory of his own day.'], wrong: 'The passage proves that the theory was Greek and that a Greek projected it.' },
  },
  rests: { 3: { 1: ['herodotusfood'], 3: ['wekheduwaste'] } },
  arguments: {
    3: [
      { steps: [
        ['The wḫd.w are waste that rises from the bowel into the vessels.', 'inferred', [], { ev: [2, 3], rests: ['wekheduwaste'] }],
        ['Cnidian doctors explained diseases by residues of food.', 'supported', [], { ev: [6] }],
        ['Greeks of the fifth century knew the Egyptian opinion.', 'inferred', [], { ev: [1], rests: ['herodotusfood'] }],
        ['The Greek theory was taken from Egypt.', 'leap', [1, 2, 3]],
      ],
        against: [[1, 'No text states it.', undefined, { find: ['wekhedu'] }], [4, 'Likeness in a general idea does not show the way it took.', undefined, { claims: ['c22'] }]],
        weak: ['Each premise is an inference, and the last step adds another.', 'The Greek premise rests on works that were not read here.'] },
      { steps: [
        ['Egyptians purged regularly and saw a cause of illness in the bowel.', 'supported', [], { ev: [1, 2] }],
        ['Purging was common among Greek doctors too.', 'hypothetical', [], { refs: [[null, 'no Greek medical text on purging was read']] }],
        ['The same practice can suggest the same theory twice.', 'possible', [1, 2]],
      ],
        against: [[3, 'It explains any likeness and so cannot fail.', 'It would fail if arbitrary details agreed, as they do in the garlic test.', { find: ['passagetests'] }]],
        weak: ['It is the answer to fall back on when nothing is proved.'] },
      { steps: [
        ['No Egyptian sentence says that wḫd.w come from faeces.', 'supported', [], { ev: [4] }],
        ['Spells treat them as beings.', 'attested', [], { ev: [5] }],
        ['The doctrine of residues was read into the Egyptian texts.', 'possible', [1, 2]],
      ],
        against: [[3, 'A recipe book need not state its theory. The vessel treatise comes very near to it.', undefined, { on: ['ebersmedical/vessels'] }]],
        weak: ['It argues from silence.'] },
    ],
  },
  literal: {
    'ebersmedical/vessels': 'There (are) four vessels, opened to (the) anus. […] Now (the) anus, it opens to every vessel of (the) right side (and the) left side in (the) two arms (and) in (the) two legs, (they) being flooded with faeces.',
    'ebersmedical/heart': 'As to kneeling of (the) heart because of wekhedu: it is (that) his heart is small in the inside of his belly, and wekhedu (are) upon his heart.',
    'berlinmedical/risen': 'One under a nest of wekhedu in his belly, he tastes his heart. […] If it has risen in him and has become in him an obstruction, then you make for him cases of ⟨treating⟩ wekhedu and cases of breaking wekhedu in his belly.',
    'berlinmedical/anus': 'Remedy of removing wekhedu in (the) belly, blockages of wekhedu, obstructions of (the) anus.',
  },
  language: {
    'ebersmedical/vessels': [['lexicon', 'mt.w.pl', 'Vessels, cords or tubes. The word covers blood vessels, tendons and other channels.'], ['lexicon', 'jbḥ', 'To be flooded or soaked.']],
    'ebersmedical/heart': [['grammar', 'pw', 'Closes the explanation: “it is that …”. The treatise uses the pattern again and again.'], ['lexicon', 'jb', 'The treatise has two words for the heart, jb and ḥꜣ.tj. The editors keep them apart, and one English word hides the difference.']],
    'ebersmedical/spell': [['lexicon', 's,t-ꜥ', '“Place of the arm”, that is influence or working. It is said of gods and of the dead.']],
    'berlinmedical/risen': [['grammar', 'jri̯.ḫr', 'The form sḏm.ḫr=f: “then you must make”. Handbooks use it for instructions.']],
  },
  gaps: [{ title: 'What the wḫd.w do, text by text', why: 'The corpus renders one word in three ways. A theory of disease has been built on one of them.', limits: 'Lexica of Egyptian medicine were not available and may contain such a list.', next: 'List every verb of which wḫd.w is the subject or object, separately for recipes, treatises and spells.', claims: ['c23'], concepts: ['transmission'], state: 'partly-studied', known: 'The word was treated by Steuer and Saunders (1959, not read). The corpus records each occurrence.' }],
  connections: [['source:berlinmedical', 'may name the cause that Greeks called residue, as described by', 'source:purging', 'hypothetical', 'Both derive illness from what is in the belly.', { against: 'The papyrus speaks of wḫd.w and Herodotus of food. Neither names the other’s word.', claims: ['c23'], on: ['berlinmedical/anus'] }]],
  certainty: {
    established: ['Egyptian doctors held that faeces could enter the vessels of the body (ORAEC 69, Ebers 100,12).'],
    disputed: ['What the wḫd.w are. The corpus has three renderings.'],
    unsupported: ['That an Egyptian text derives the wḫd.w from the bowel. No such sentence was found.', 'That the Cnidian theory of residues is an Egyptian loan. The documents read here do not show a way of transmission.'],
  },
};
