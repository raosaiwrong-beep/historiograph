// Arguments, what they rest on, and the philological notes of the project on the making of Egyptology.
export default {
  findings: {
    dependence: {
      title: 'Many texts rest on one edition', weight: 'supported', table: 'dependence', question: 'For how many texts could a reading be checked against a second edition?',
      how: { steps: ['Collect all years between 1800 and 2029 in the bibliography of each text.', 'Count the texts with one year only, by site.', 'Look up which editor is cited most at each site.', 'Read a sample of entries at sites with an unexpected share.'], covers: 'The bibliographies of all 13,026 texts, 333 of which name no year.', run: 'scripts/corpus-tables.mjs, section “How many editions stand behind a text”' },
      reading: 'More than a third of all texts name a single year of publication. At Abusir, Deir el-Gebrawi and Meir nearly every text does. There the editor of one book decided the reading, and the corpus repeats it. At Akhmim and Qubbet el-Hawa the share is close to zero, and yet one editor stands behind almost everything, because the volumes appeared over several years. Any statement about these places in this program is at the same time a statement about Kanawati, Posener-Kriéger or Edel.',
      limits: 'The bibliographies are not complete. Older editions may exist that the corpus does not name: Blackman worked at Meir and Newberry at Akhmim before Kanawati. The makers of the corpus often checked photographs, which the count does not show.',
      known: 'Every editor of a corpus knows this problem. No count by site was found in the works read.',
    },
  },
  foundations: {
    concessions: { kind: 'source', title: 'Two excavations at Giza', says: 'What the corpus has from Giza comes mainly from the reports of Selim Hassan and Junker.', standing: 'attested', find: ['editors'], wrong: 'The shares within Giza would describe the cemetery and not the reports.' },
    firstyear: { kind: 'computation', title: 'The earliest year stands for the first publication', says: 'The first year in a bibliography is taken as the year of first publication.', standing: 'inferred', find: ['decades', 'dependence'], else: ['Older publications are missing in many entries.'], wrong: 'The waves of publication would lie earlier or be flatter.' },
    oneencoder: { kind: 'edition', title: 'One scholar entered half of the texts', says: 'Stefan Grunert is named as author of 6,677 entries, mostly of the Old Kingdom.', standing: 'attested', find: ['encoders'], wrong: 'Agreement among these entries is one opinion repeated and not many opinions that agree.' },
    onestela: { kind: 'source', title: 'One stela tells the story', says: 'Only the stela from Rawer’s own tomb reports the event.', standing: 'attested', on: ['rawer/incident', 'rawer/writing'], wrong: 'With a second witness the motives of Rawer could be told apart from the event.' },
    blowread: { kind: 'reading', title: 'What the word ḫsf says', says: 'The sceptre came against the foot of Rawer.', standing: 'disputed', on: ['rawer/incident'], else: ['The sceptre barred the way, and nobody was touched.'], wrong: 'If nobody was touched, there was no contact that could be dangerous.' },
  },
  rests: { 1: { 1: ['concessions'], 2: ['firstyear', 'concessions'], 3: ['concessions'], 4: ['oneencoder'] }, 2: { 1: ['onestela', 'blowread'], 2: ['onestela', 'blowread'], 4: ['onestela'], 5: ['onestela'], 6: ['onestela'] } },
  arguments: {
    1: [
      { steps: [
        ['Tombs of the Old Kingdom carry hundreds of short captions and titles.', 'attested', [], { ev: [5] }],
        ['This habit belongs to the period and not to its excavators.', 'inferred', [], { ev: [5] }],
        ['Part of the great number is ancient.', 'probable', [1, 2]],
      ],
        against: [[3, 'The number of texts is not the amount of writing. The Old Kingdom has three quarters of the texts and less than a third of the words.', undefined, { on: ['dataset'] }]],
        weak: ['No estimate of what was lost is possible, and so no share can be given.'] },
      { steps: [
        ['At Giza the texts follow the borders of two concessions.', 'attested', [], { ev: [1] }],
        ['They were published in the decades of the great excavations.', 'supported', [], { ev: [2] }],
        ['An excavator who is not cited leaves no trace.', 'attested', [], { ev: [3] }],
        ['The picture of Giza is a picture of its publications.', 'follows', [1, 2, 3]],
        ['The same holds for the Old Kingdom as a whole.', 'possible', [4], { find: ['dependence'] }],
      ],
        against: [[4, 'The first two premises are not independent. Both count the same reports of Hassan and Junker.', undefined, { find: ['editors', 'decades'] }], [5, 'Saqqara has 2,004 texts and a much broader bibliography, because of the Pyramid Texts.', undefined, { find: ['dependence'] }]],
        weak: ['The names of editors come from bibliographies made for another purpose.'] },
      { steps: [
        ['One scholar entered half of the corpus and worked on tombs of the Old Kingdom.', 'attested', [], { ev: [4] }],
        ['A corpus begins where its makers have plans, money and editions.', 'inferred', [], { find: ['encoders'] }],
        ['The share of the Old Kingdom reflects the plan of the work.', 'probable', [1, 2]],
      ],
        against: [[3, 'The plan could follow the evidence: a scholar enters what there is.', 'Then Reisner’s finds from Giza should be there as well.', { find: ['editors'] }]],
        weak: ['The plan of the corpus was inferred from the result. No statement of its makers was read.'] },
    ],
    2: [
      { steps: [
        ['The sceptre came against the foot of a priest.', 'disputed', [], { ev: [2], rests: ['blowread'] }],
        ['The king at once says “Be unharmed!”.', 'attested', [], { ev: [1] }],
        ['A wish of this kind is needed only where there is harm.', 'hypothetical', [], { on: ['rawer/incident'] }],
        ['Touching the king’s things was dangerous.', 'leap', [1, 2, 3]],
      ],
        against: [[3, 'The same verb is part of an everyday greeting.', 'The greeting is attested much later than the stela.', { find: ['wedja'] }], [4, 'The text names no danger.', undefined, { on: ['rawer/incident'] }]],
        weak: ['The key premise is what has to be shown.', 'If the sceptre only barred the way, there was no touch at all.'] },
      { steps: [
        ['A ceremony was disturbed by a contact or an obstacle.', 'supported', [], { ev: [2] }],
        ['The king wishes that there be no blow for Rawer.', 'attested', [], { on: ['rawer/incident'], ev: [2] }],
        ['The wish frees him of blame or punishment.', 'possible', [1, 2]],
        ['The king put a man at ease.', 'probable', [3]],
      ],
        against: [[3, 'The blow may be the one that had just been given by the sceptre.', undefined, { on: ['rawer/incident'] }]],
        weak: ['It explains the words and says little about why they were worth a monument.'] },
      { steps: [
        ['The king had the event written down beside him, for the tomb.', 'attested', [], { ev: [5] }],
        ['The text closes the report with the esteem in which Rawer was held.', 'attested', [], { ev: [6] }],
        ['For Rawer the point of the story was the king’s favour.', 'probable', [1, 2]],
      ],
        against: [[3, 'This explains the monument. It leaves open what the king meant.', undefined, { on: ['rawer/writing'] }]],
        weak: ['All statements come from the man who gained by them.'] },
    ],
  },
  literal: { 'rawer/writing': 'He (was) indeed noble with his majesty more than any man. His majesty commanded to put (it) as writing on his tomb which is in the god’s-under-place. His majesty caused a document to be made for him of it, written beside the king himself upon the ground(?) of the great house, to write according to what was said, in his tomb which is in the god’s-under-place.' },
  language: {
    'rawer/incident': [
      ['grammar', 'wḏꜣ.tj', 'The ending .tj marks the old perfective, the second person here. It names a state, “be (and stay) unharmed”, and can be a wish. The same form stands in greetings.'],
      ['lexicon', 'ḫsf', 'The verb means “to turn back, to oppose, to punish”. The first sense gives a sceptre that bars the way, and the others give a blow.'],
    ],
    'rawer/writing': [['lexicon', 'ꜥ', '“Document”. The text knows two steps: a document made beside the king, and its copy on the stone of the tomb.']],
  },
  weights: { editors: 'established', decades: 'supported', wedja: 'supported', encoders: 'established' },
};
