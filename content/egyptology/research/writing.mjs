// Research part of the project on writing: what the first inscriptions were for, and when texts begin.
export default {
  questions: [
    ['Why are there no continuous texts for more than five centuries after the first writing?', 'investigating', 'The corpus shows how rare they still are in the Fourth Dynasty.'],
    ['Do the decoration and the making of the labels from tomb U-j speak against an administrative purpose?', 'open', 'Stauder argues that they do. See the first case.'],
  ],
  concepts: {
    text: {
      name: 'Continuous text', note: 'A text in which clauses are joined into a discourse that can be understood without the object or picture beside it. Stauder and Woods both distinguish it from the writing of names, lists and captions.',
      terms: [
        { key: 'list', term: 'List', lang: 'English', tradition: 'Study of early writing', period: [2010, 2010, 'Stauder, 2010'], means: 'Names and things set directly beside each other: titles, offerings, goods.', context: 'He places lists before clauses. In the corpus the longest texts of the Fourth Dynasty are offering lists.', src: 'stauder', at: 'p. 145' },
        { key: 'clause', term: 'Clause', lang: 'English', tradition: 'Study of early writing', period: [2010, 2010, 'Stauder, 2010'], means: 'A complete statement with a predicate, first found in the late Second Dynasty.', context: 'The first examples say what the king does for the gods, or they for him.', src: 'stauder', at: 'p. 145' },
      ],
      compare: [['list', 'clause', 'distinct', 'A list can be long and need no verb. Length alone does not show that connected language was written.']],
    },
  },
  sources: {
    sinai2: {
      title: 'Rock inscription of the reign of Djoser in Sinai', aliases: ['Sinai no. 2'], cat: 'site', siglum: 'Inscriptions of Sinai, no. 2', language: 'Early Egyptian', script: 'Hieroglyphic', genre: 'Expedition record', findspot: 'Wadi Maghara, Sinai', dynasty: '3', reign: 'Netjerikhet (Djoser)', date: [-2700, -2640, 'Third Dynasty, reign of Djoser'],
      about: 'The king’s Horus name, the leader of the expedition with his titles, and short captions. One caption has a verb with subject and object.',
      from: 'Transliteration and German translation from the corpus (Ingelore Hafemann).',
      passages: [{ key: 'all', label: 'The whole inscription, without the last line', or: [1424, 0, 1, 2, 3], has: 'ḏ=f n=f', en: 'Horus Netjerikhet, to whom are given power, life, endurance and joy for ever. Overseer of the expedition, administrator of the desert, Ankhen. Royal command …(?)… all health. He gives to him from this mountain.',
        com: [['textual', 'The sentence “he gives to him from this mountain” needs the picture and the place. Who gives, and to whom, is seen and not said.']] }],
    },
    debehen: {
      title: 'Biographical inscription of Debehen', cat: 'tomb', siglum: 'Giza, LG 90', language: 'Old Egyptian', script: 'Hieroglyphic', genre: 'Tomb biography', findspot: 'Giza', dynasty: '4', reign: 'Menkaure', date: [-2510, -2472, 'Reign of Menkaure or soon after'],
      about: 'Debehen tells how the king, on his way to inspect the pyramid, ordered fifty men to work on his tomb. With 272 preserved or restored words it is the longest text of the Fourth Dynasty in the corpus that is not a list.',
      from: 'Transliteration and German translation from the corpus (Stefan Grunert), compared with Breasted’s translation of 1906.',
      events: [['breasted', 'reread', 1906, 'Translated by Breasted, who notes that the sculptor left the text unfinished', { src: 'records1', at: '§§ 210–212, pp. 94–95' }]],
      passages: [{ key: 'visit', label: 'Lines 1–4', or: [174, 1, 2, 3, 4], has: 'Mn-kꜣ,w-Rꜥw', en: 'He says about this tomb: It was the king of Upper and Lower Egypt Menkaure, given life for ever, when it happened that [he was going] upon the road beside the upper one(?), to see the work at “Divine is Menkaure”, that the king’s master builder and the two greatest of the directors of craftsmen … stood upon it to see the work that was done … Fifty men were set to do the work on it every day, together with the way of the embalming place. His Majesty commanded that they should not be taken at any hour for anything beyond doing the work on it, until he was satisfied.',
        com: [
          ['textual', 'The text has a setting, a sequence of commands and reported speech. Several clauses depend on others. None of this is found in the inscriptions of the Third Dynasty in the corpus.'],
          ['textual', 'The inscription is badly damaged. Breasted explains why: the signs were drawn in ink and only partly cut.', 'records1', 'p. 94, note a'],
        ],
        cruxes: [{ kind: 'translation', at: 'r-gs ḥr,j', q: 'What is “the upper one” beside the king’s road?', certainty: 'uncertain', options: [
          { text: 'A pyramid called Hir', by: 'Breasted (1906)', why: 'He takes the word as the name of a small pyramid beside that of Menkaure.', src: 'records1', at: 'p. 94, note c' },
          { text: 'The upper temple with the pyramid', by: 'Stefan Grunert, in the corpus', why: 'The word is read as “upper”, in contrast to the valley temple.' }] }] }],
    },
  },
  findings: {
    prose: {
      title: 'How much connected language do Old Kingdom inscriptions contain?', question: 'If the Pyramid Texts are left out, how long are the texts and how many verbs do they have?', table: 'prose',
      reading: 'The number of texts rises steeply from the Fourth to the Sixth Dynasty. Their build hardly changes. Fewer than three texts in ten contain any verb, and the share of verbs among all words goes from 4.6 to 6.3 per cent. Long sentences exist from the Fourth Dynasty on, but most of them are lists: the longest Fourth Dynasty text is an offering list. The great biographies stand out against a mass of names, titles and formulas.',
      limits: 'The editors’ division into sentences was used. Papyri are few, because few survive. The figures describe what was cut in stone, which need not be what could be written.',
      known: 'That continuous texts begin in the Old Kingdom is stated by Stauder. The proportions were counted for this project.',
      examples: [['7797', 'Offering list of the reign of Menkaure, 312 words.'], ['174', 'Debehen: the longest text of the Fourth Dynasty that is not a list.'], ['1424', 'Sinai, reign of Djoser.']],
      refs: [['stauder', 'p. 145']], on: ['debehen/visit', 'sinai2/all'],
    },
    scribes: {
      title: 'Scribes in the corpus', question: 'When does the word “scribe” appear, and in what company?', queries: [['scribe (zẖꜣ.w)', [['zẖꜣ.w#550055', 'zẖꜣ.w#855553']]]],
      reading: 'The word is found in {0} texts, {0.0} of them from the Old Kingdom. The scribes of these inscriptions are officials who had a tomb. Their title names a rank and an office.',
      limits: 'Only the simple word was counted. The compound titles, of which the corpus has more than eighty, are separate entries. Second Dynasty and earlier material is not in the corpus.', known: 'The title is well studied.',
      examples: [['82', 'Mentuhotep.'], ['8027', 'Amunnakht, scribe at Deir el-Medina.']],
    },
  },
  cases: [
    {
      title: 'Were the labels from tomb U-j written for administration?', question: 'The labels were tied to goods, and some carry numbers. Does that make them records?',
      background: 'Imhausen states the condition carefully: if the labels give quantities and origins, writing began with administration. Stauder accepts the numbers and doubts the conclusion. The two authors look at different sides of the same objects.',
      answers: [
        ['Yes, writing began as a tool of administration', 'Goods were counted, named by origin and controlled.', 'Imhausen, conditionally', { claims: ['c13'] }],
        ['No, the labels are ceremonial', 'They were made for the tomb, in series, with costly work. Marking goods was moved to the level of ritual.', 'Stauder', { refs: [['stauder', 'pp. 142–144']] }],
        ['Both from the start', 'Accounts and display cannot be separated.', 'Baines (2007), by the abstract', { claims: ['c12'] }],
      ],
      evidence: [
        { t: 'Some labels carry numerals.', kind: 'archaeological', r: '+-+', why: 'Stauder grants that they reflect real record-keeping. He adds that numerals form a system of their own and do not show that language was written for accounts.', refs: [['stauder', 'pp. 143–144']] },
        { t: 'The labels were cut from plates after the inscription had been made. Some signs run over from one label to the next.', kind: 'archaeological', r: '-+=', why: 'They were made in one place, in series, and not at the place where the goods came from.', refs: [['stauder', 'p. 143']] },
        { t: 'The incised signs were filled with paste, and the painted signs on the jars have elaborate details.', kind: 'archaeological', r: '-+=', why: 'The effort adds nothing to the legibility.', refs: [['stauder', 'p. 143']] },
        { t: 'Many signs seem to name places and prestigious beings.', r: '+=+', why: 'Origins of goods would suit accounts. Stauder stresses that every reading is hypothetical and that only “Elephantine” is supported by later spellings.', refs: [['stauder', 'pp. 139–141'], ['macarthur', 'p. 121']] },
        { t: 'Almost all early writing comes from tombs. Settlements lie under the alluvium.', kind: 'archaeological', r: '...', why: 'The place where accounts would have been kept is not excavated. Neither view can appeal to what is missing.', refs: [['stauder', 'pp. 142–143']] },
        { t: 'References to written administration are found from the middle of the First Dynasty.', r: '-+=', why: 'That is more than two centuries after the labels.', refs: [['stauder', 'p. 144']] },
      ],
      history: [
        [1998, '1998', 'Dreyer publishes the tomb and reads many signs as names of estates and places.', 'new-evidence', 'The oldest known Egyptian writing is now attached to goods.', { refs: [['macarthur', 'pp. 118–121']] }],
        [2001, '2001', 'Kahl and others correct readings. A pair read as Abydos becomes Elephantine.', 'rereading', 'Readings had been taken from later spellings.', { refs: [['macarthur', 'p. 121, note 7']] }],
        [2010, '2010', 'Stauder describes the making of the labels and calls their purpose ceremonial.', 'new-method', 'He starts from material and workmanship before he asks for the reading.', { refs: [['stauder', 'pp. 137–147']] }],
      ],
      assessment: 'The labels prove that goods were counted and marked. They do not prove that writing was invented for that. Stauder’s observations on their making are hard to reconcile with working records. His own view cannot be proved either, because the places where other records would have lain are not excavated.',
      unresolved: ['The readings of most labels.', 'Whether marks on perishable material existed outside the tomb.'],
      steps: ['Separate the labels with numerals from those with signs.', 'Check for each reading whether it rests on a later spelling.', 'Compare the pot marks: Stauder says that shared signs had different values there.'],
      decisive: ['Inscribed labels of the same date from a settlement.'],
      inaccessible: ['Dreyer, Umm el-Qaab I (1998), is known only through MacArthur and Stauder.'],
    },
    {
      title: 'Why is there no continuous text before the Fourth Dynasty?', question: 'Signs for almost all sounds existed by the First Dynasty. Narrative begins some five centuries later. What was missing?',
      background: 'The question separates two things that are often taken for one: the ability of a script to write language, and the wish to write texts. The biographical inscription of Debehen is one of the first witnesses of the second.',
      answers: [
        ['The script was not ready', 'Grammar was hardly written, and signs for whole phrases had to develop first.', 'A technical explanation'],
        ['Nobody needed it', 'Names, titles and lists did what was asked of writing. Texts came with new occasions, such as the display of a career in a tomb.', 'Close to Woods and Stauder', { refs: [['woods', 'p. 20'], ['stauder', 'p. 145']] }],
        ['It existed and is lost', 'Papyrus was in use, and only stone and bone survive.', 'Considered here'],
      ],
      evidence: [
        { t: 'By the early or middle First Dynasty there were signs for nearly all consonants.', r: '-+=', why: 'The means were there centuries before they were used for texts.', refs: [['stauder', 'p. 145']] },
        { t: 'The first complete clauses come from the late Second Dynasty and concern the king and the gods.', r: '=+-', why: 'Clauses appear first where something new is to be said.', refs: [['stauder', 'p. 145'], ['macarthur', 'p. 121', 'the seal of Peribsen with “he has united”']] },
        { t: 'The Sinai inscription of Djoser has one sentence with a verb, and it needs the picture beside it.', r: '=+=', why: 'The verb is there, and the text is still a caption.', on: ['sinai2/all'] },
        { t: 'Debehen’s inscription has setting, commands and dependent clauses under Menkaure.', r: '=+=', why: 'It appears fully formed, in a new place: the wall of a private tomb.', on: ['debehen/visit'] },
        { t: 'Even in the Sixth Dynasty fewer than a third of the texts have a verb.', r: '-+.', why: 'When the script could write everything, most inscriptions still did not.', find: ['prose'] },
        { t: 'No inscribed papyrus older than the Fourth Dynasty was met in the corpus.', kind: 'archaeological', r: '..=', why: 'The absence of papyri is due to survival. It leaves the third answer open.', find: ['prose'] },
      ],
      history: [
        [1912, '1912', 'Petrie derives writing from marks and does not ask when texts begin.', 'framing', 'The origin of signs was the question of the time.', { claims: ['c08'] }],
        [2010, '2010', 'Woods and Stauder distinguish the writing of names from the writing of speech.', 'framing', 'Comparison with Mesopotamia and Mesoamerica showed that early scripts did not aim at speech.', { refs: [['woods', 'p. 20'], ['stauder', 'pp. 137, 145']] }],
      ],
      assessment: 'The technical explanation is the weakest: the means were there long before. The available evidence suits the second answer. The third cannot be excluded, but it would have to explain why the first long texts on stone look like a new departure.',
      unresolved: ['Whether letters or reports on papyrus existed in the Third Dynasty.', 'Why the tomb biography begins when it does.'],
      steps: ['Open the counts for the three groups of dynasties.', 'Read Debehen in the corpus with its gaps and mark the verbs.', 'Look for the first letters: the corpus has eighteen from the Old Kingdom.', 'Compare the length of titles and of sentences in one tomb.'],
      decisive: ['A papyrus of the Third Dynasty or earlier with connected text.'],
      inaccessible: ['The papyri from Wadi el-Jarf of the reign of Khufu were not examined. They are older than Debehen, and a log of daily work among them would show connected writing on papyrus earlier than on stone.'],
    },
  ],
  connections: [
    ['source:tombuj', 'was written by the same system as', 'source:potmarks', 'disputed', 'Both use marks on vessels and share some forms.', { against: 'Stauder says that shared forms had different values, that pot marks do not refer to language, and that they went on beside full writing.', refs: [['stauder', 'p. 137']], claims: ['c08'] }],
    ['source:tombuj', 'serves', 'concept:administration', 'disputed', 'The labels were tied to goods and carry numbers.', { against: 'They were made in series for the tomb, with costly work.', refs: [['stauder', 'pp. 142–144']], claims: ['c13'] }],
    ['source:sinai2', 'has the form of a caption, unlike', 'source:debehen', 'attested', 'The first names and shows; the second tells.', { on: ['sinai2/all', 'debehen/visit'], refs: [['stauder', 'p. 145']] }],
    ['name:abydos', 'is named on labels from', 'source:tombuj', 'disputed', 'A pair of signs was read as Abydos.', { against: 'Later readers take it as Elephantine, which later spellings support.', refs: [['macarthur', 'p. 121, note 7'], ['stauder', 'p. 141']] }],
    ['name:narmer', 'is identified by writing on', 'source:palette', 'attested', 'The name ties a scene of kingship to one king. Stauder describes this as the main use of writing on ceremonial objects.', { on: ['palette/name'], refs: [['stauder', 'p. 144']] }],
  ],
  comparisons: [
    {
      title: 'Early writing in Egypt and southern Mesopotamia', question: 'What was written first in each region, and on what?',
      units: [['egypt', 'Egypt', 'tomb U-j and Dynasty 0'], ['meso', 'Southern Mesopotamia', 'proto-cuneiform']],
      rows: [
        ['What is written', { egypt: ['Names of places and prestigious beings.', 'inferred', { refs: [['stauder', 'pp. 139–142']] }], meso: ['Goods and institutions.', 'supported', { refs: [['stauder', 'p. 142']] }] }],
        ['Number of signs', { egypt: ['A few dozen.', 'supported', { refs: [['stauder', 'p. 141']] }], meso: ['A much larger single repertoire.', 'supported', { refs: [['stauder', 'p. 141']] }] }],
        ['Setting', { egypt: ['A royal tomb; settlements are hardly known.', 'attested', { refs: [['stauder', 'pp. 142–143']] }], meso: ['Complex administration with training of scribes.', 'supported', { refs: [['stauder', 'p. 142']] }] }],
        ['Signs for sounds', { egypt: ['Early and strong from the First Dynasty.', 'supported', { refs: [['stauder', 'p. 145']] }], meso: ['Little until the early third millennium.', 'supported', { refs: [['woods', 'p. 20']] }] }],
        ['Connected speech', { egypt: ['Old Kingdom, over five centuries after the first writing.', 'supported', { refs: [['woods', 'p. 20'], ['stauder', 'p. 145']] }], meso: ['Second half of the third millennium.', 'supported', { refs: [['woods', 'p. 20']] }] }],
      ],
      reading: 'The two scripts began with different subjects and grew in different directions. Both took centuries to reach connected speech. That is an argument against explaining the delay by a defect of one script.',
      limits: 'The Mesopotamian column rests on two Egyptological and general chapters of 2010. No specialist work on proto-cuneiform was read.',
    },
  ],
  gaps: [
    { title: 'Pot marks between Petrie and tomb U-j', why: 'Petrie built his theory on marks on pottery; the recent works quoted here start from labels. Stauder now supplies a link: pot marks follow rules, share some forms with writing and yet do not refer to language.', limits: 'His judgment is stated in one paragraph. The separate literature on pot marks, which he cites, was not read.', next: 'Compare the sign lists of Predynastic and Early Dynastic pot marks with the inscribed jars from tomb U-j, starting from the works named by Stauder.', claims: ['c08', 'c13'], concepts: ['script'], state: 'partly-studied', known: 'Stauder 2010, p. 137, with references to work on marking systems.' },
    { title: 'Verbs as a measure of the growth of texts', why: 'The share of texts with a verb stays below a third from the Fourth to the Sixth Dynasty. Grouped by place in the tomb, the count could show where connected language enters: door, architrave, wall or shaft.', limits: 'The corpus names the place in its titles, but not uniformly. Dates of Old Kingdom tombs are often disputed.', next: 'Sort the Giza texts with a verb by their place in the tomb.', claims: ['c11'], concepts: ['text'], state: 'promising', known: 'Stauder describes the steps from names to lists to clauses for the first three dynasties. A count for the Old Kingdom was not found in the works read.' },
    { title: 'Signs for single consonants existed early', why: 'It is still sometimes presented as a surprise that Egypt had alphabetic signs.', limits: 'Kept as a reminder of what is settled.', next: 'Ask instead why grammatical endings were written so late.', claims: ['c07'], concepts: ['phonetic'], state: 'well-established', known: 'Stauder 2010, p. 145: nearly complete by the early or middle First Dynasty.' },
  ],
  certainty: {
    established: ['The labels from tomb U-j were cut apart after they had been inscribed (Stauder 2010, p. 143, after the excavation report).', 'Fewer than three in ten Old Kingdom texts outside the Pyramid Texts contain a verb (count over the corpus).'],
    disputed: ['Whether the first writing served administration or ceremony. Stauder argues for ceremony against the reading of the numerals as accounts.'],
    unsupported: ['That continuous texts are missing because the script could not yet write them. Signs for nearly all consonants existed by the First Dynasty.'],
  },
};
