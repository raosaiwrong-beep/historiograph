// Research part of the project on religion: one god, and what became of the others.
export default {
  questions: [
    ['Was the phrase “sole god” new under Akhenaten?', 'partial', 'It is not. The case asks what was new.'],
    ['Did Osiris disappear under Akhenaten?', 'partial', 'Breasted said that nobody dared to speak his name. The corpus has three texts of the reign that do.'],
  ],
  concepts: {
    monotheism: { terms: [
      { key: 'nebseni', term: 'nṯr wꜥ', lang: 'Egyptian', tradition: 'Book of the Dead', period: [-1400, -1390, 'Reign of Thutmose IV'], means: '“sole god”, said to Osiris', context: 'In the same line Osiris is “lord of the gods”. The one god has others under him.' },
      { key: 'ayhymn', term: 'pꜣ nṯr wꜥ.tj nn ky ḥr-ḫw=f', lang: 'Egyptian', tradition: 'Amarna hymns', period: [-1345, -1334, 'Later years of Akhenaten'], means: '“the sole god beside whom there is no other”', context: 'The addition denies other gods, or at least any of the same kind.', src: 'davies6', at: 'p. 30' },
    ], compare: [['nebseni', 'ayhymn', 'partial', 'The noun and the word for “one” agree. The denial is found only in the second.']] },
  },
  sources: {
    greathymn: {
      title: 'The Great Hymn to the Aten', aliases: ['Great Hymn'], cat: 'tomb', siglum: 'Amarna, tomb 25 (Ay)', language: 'Middle Egyptian with Late Egyptian forms', script: 'Hieroglyphic', genre: 'Hymn', findspot: 'Tell el-Amarna, tomb of Ay, west side of the entrance', dynasty: '18', reign: 'Akhenaten', date: [-1345, -1334, 'Later years of Akhenaten'],
      about: 'The longest of the hymns to the Aten. It praises the sun as maker of all lands and peoples.',
      from: 'Transliteration and German translation from the corpus (Gunnar Sperveslage), compared with the translation of Davies (1908).',
      events: [['davies', 'published', 1908, 'Davies publishes the tomb and the hymn', { src: 'davies6', at: 'pp. 29–31' }]],
      passages: [{ key: 'sole', label: 'Lines 7–8', or: [175, 40, 41, 42], has: 'nṯr wꜥ,tj', en: 'O sole god, there is no other beside you. You created the earth after your wish, when you were alone, with people, all cattle and small beasts, all that is on earth and goes on its feet, and what rises up and flies with its wings. The foreign lands Syria and Kush: they belong to Egypt.',
        com: [['interpretation', 'Davies translates “to whom none other is rival”.', 'davies6', 'p. 30'], ['interpretation', 'Breasted translates “whose powers no other possesseth” and notes that shorter hymns say “beside whom there is no other”.', 'development', 'p. 326 with note 1']],
        cruxes: [{ kind: 'translation', at: 'nn ky ḥr-ḫw=f', q: 'Does the phrase deny that other gods exist?', certainty: 'uncertain', options: [
          { text: '“There is no other but you”', by: 'Gunnar Sperveslage, in the corpus', why: 'The words are taken as a denial of all others.' },
          { text: '“To whom none other is rival”', by: 'Davies (1908)', why: 'The god is beyond comparison. Nothing is said about whether others exist.', src: 'davies6', at: 'p. 30' }] },
          { kind: 'reading', at: 's⟨n⟩ n Km,t', q: 'Is Egypt one land beside Syria and Kush, or do they belong to it?', certainty: 'uncertain', options: [
            { text: '“They belong to Egypt”', by: 'Gunnar Sperveslage, in the corpus', why: 'One letter is supplied, so that a pronoun takes up the two lands.' },
            { text: '“The land of Egypt”', by: 'Breasted (1912)', why: 'Egypt is the third in a list of lands that the god made.', src: 'development', at: 'p. 326' }], note: 'The choice bears on what the hymn says about the world: three lands under one sun, or two that are ruled by the third. The copy on the wall was not checked for this project.' }] }],
    },
    wepwawet: {
      title: 'Hymn to Wepwawet on the stela of Amenemhat', cat: 'stela', siglum: 'BM EA 893', language: 'Middle Egyptian', script: 'Hieroglyphic', genre: 'Hymn', findspot: 'Thebes', holding: 'British Museum, London', dynasty: '13–14', date: [-1760, -1650, 'Thirteenth or Fourteenth Dynasty'],
      about: 'A short hymn to the jackal god Wepwawet, some three centuries before Akhenaten.',
      from: 'Transliteration and German translation from the corpus (Peter Dils).',
      passages: [{ key: 'sole', label: 'Line 13', or: [1027, 7, 8], has: 'nṯr wꜥ', en: 'May your ka live. Your steps are those of Nemti(?), sole god, sweet of joy.', com: [['textual', 'The phrase is exactly the one later used of the Aten, without a denial of other gods. Two other gods are named beside him in the same hymn.']] }],
    },
    nebseni: {
      title: 'Hymn to Osiris in the Book of the Dead of Nebseni', aliases: ['Book of the Dead, Chapter 173'], cat: 'papyrus', siglum: 'BM EA 9900', language: 'Middle Egyptian', script: 'Cursive hieroglyphs', genre: 'Funerary text', findspot: 'Memphis', holding: 'British Museum, London', dynasty: '18', reign: 'Thutmose IV', date: [-1400, -1390, 'Reign of Thutmose IV'],
      about: 'Horus greets his father Osiris in a long series of statements.',
      from: 'Transliteration and German translation from the corpus (Burkhard Backes).',
      passages: [{ key: 'sole', label: 'Column 3', or: [1405, 2], has: 'nṯr wꜥ,w', en: 'I give you praise, lord of the gods, sole god who lives on maat.', com: [['textual', 'Half a century later “who lives on maat” is a fixed epithet of Akhenaten himself.']] }],
    },
    ipy: {
      title: 'Letter of Ipy to Amenhotep IV', cat: 'papyrus', siglum: 'pGurob I.1', language: 'Late Egyptian', script: 'Hieratic', genre: 'Official letter', findspot: 'Gurob', holding: 'Petrie Museum, London', dynasty: '18', reign: 'Akhenaten, year 5', date: [-1349, -1347, 'Year 5 of Amenhotep IV'],
      about: 'The steward of Memphis reports to the king that the temple of Ptah and the offerings of all gods of the city are in order. The king is still called Amenhotep.',
      from: 'Transliteration and German translation from the corpus (Ingelore Hafemann). Published by Griffith in 1898.',
      passages: [{ key: 'offerings', label: 'Lines 9–11 and 16', or: [647, 4, 8, 11], has: 'nṯr.pl nṯr.y,t', en: '[It is a message to the Lord, life, prosperity, health, to let it be known] that the temple of your father Ptah, south of his wall, lord of Ankh-tawy, is safe and sound. […] And the offerings of all gods and goddesses who are [in] … Memphis … are truly complete. […] Year 5, third month of peret, day 19.', com: [['textual', 'In his fifth year the king received a report on the cult of “all gods and goddesses”, as any king before him did.']] }],
    },
    restoration: {
      title: 'Restoration stela of Tutankhamun', cat: 'stela', siglum: 'Cairo CG 34183', language: 'Middle Egyptian', script: 'Hieroglyphic', genre: 'Royal decree', findspot: 'Karnak', holding: 'Egyptian Museum, Cairo', dynasty: '18', reign: 'Tutankhamun', date: [-1335, -1324, 'Reign of Tutankhamun'],
      about: 'The king describes the state in which he found the temples and what he did for them.',
      from: 'Transliteration and German translation from the corpus (Gunnar Sperveslage).',
      passages: [{ key: 'ruin', label: 'Lines 5–9', or: [70, 8, 9, 10, 11, 12, 13, 14, 15], has: 'mkḥꜣ', en: 'Now when His Majesty appeared as king, the temples of the gods and goddesses from Elephantine [to] the marshes of the Delta … were about to fall into ruin; their shrines had begun to perish, had become mounds and were overgrown with weeds; their sanctuaries were as if they had never been, and their halls were a footpath. The land went through an illness; the gods neglected this land. If [one] sent an army to Djahi to widen the borders of Egypt, it had no success at all. If one prayed to a god to ask something of him, he did not come.',
        com: [['interpretation', 'A new king describes disorder before he restores order. The form is traditional, and the text alone cannot show how many temples were closed.'], ['textual', 'The predecessor is not named, and nothing is said about the Aten.']] }],
    },
    osirisblock: {
      title: 'Block with a hymn to Osiris, reign of Akhenaten', cat: 'tomb', siglum: 'ORAEC 1677', language: 'Middle Egyptian', script: 'Hieroglyphic', genre: 'Funerary text', findspot: 'Not recorded in the corpus', dynasty: '18', reign: 'Akhenaten', date: [-1353, -1334, 'Reign of Akhenaten, year not stated'],
      about: 'A tomb block on which Osiris is praised and compared with the sun.',
      from: 'Transliteration and German translation from the corpus.',
      passages: [{ key: 'disk', label: 'Left scene', or: [1677, 0, 2, 3, 4], has: 'jtn=k', en: 'Osiris Khentamenti, lord of eternity and ruler of everlastingness. […] Hail to you, [Osiris, justified] in the tribunal. You have appeared like Re in the horizon. His disk is your disk.', com: [['textual', 'The word for “disk” is jtn, the name of Akhenaten’s god. Here it is said of Osiris.']],
        cruxes: [{ kind: 'date', at: 'the block', q: 'Is the text from the first years of the reign or from its later part?', certainty: 'uncertain', options: [{ text: 'Before the change of name and residence', by: 'Considered here', why: 'The tone is that of the time of Amenhotep III.' }, { text: 'Later in the reign', by: 'Considered here', why: 'The equation of Osiris with the disk could answer the new cult. The corpus gives no year.' }] }] }],
    },
  },
  findings: {
    othergods: {
      title: 'Which gods are named in texts of Akhenaten’s reign?', question: 'Do texts from Amarna and texts from elsewhere name the same gods?', table: 'akhenaten',
      reading: 'At Amarna no text of the corpus names Amun, Ptah or Osiris, and none uses the plural “gods”. Elsewhere, in texts of the same king, Amun-Re is named in five, Osiris in three, and the plural in five. The silence belongs to the new city and its tombs.',
      limits: 'The corpus assigns texts to the king and rarely to a year. Most texts with other gods probably belong to his first years; the letter of Ipy is dated to year 5. The Amarna texts are mainly tomb inscriptions with royal formulas. Small finds with other gods from the city are not in the corpus.',
      known: 'That private cults went on at Amarna is shown by the finds. The table compares inscriptions only.',
      examples: [['647', 'Ipy, year 5: “all gods and goddesses”.'], ['1677', 'Osiris and the disk.'], ['3497', 'Offering formula to Osiris and Sokar.'], ['1934', 'Statue of a woman from Balansura with a formula to Osiris.'], ['539', 'Gebel es-Silsila: stone for the great benben of Re-Horakhty.']],
      claims: ['c13'], on: ['ipy/offerings', 'osirisblock/disk'],
    },
    solegod: {
      title: '“Sole god” before and after Akhenaten', question: 'Of which gods is nṯr wꜥ, “sole god”, said?', queries: [['the word “god” (nṯr)', ['nṯr#90260']], ['Aten', ['Jtn#850317']]],
      reading: 'The phrase was searched for in every text with the word for “god”. Before Akhenaten it is said of Wepwawet, of Osiris and, with a slightly different word order, of Atum. Under Akhenaten it is said of the Aten. In the Ptolemaic period it returns in a book of the dead. In none of the older cases does the text deny other gods.',
      limits: 'Only the two words standing side by side were found. Other expressions, such as “unique one” or “who made himself into millions”, need a search of their own.',
      known: 'The older use of the phrase has long been noted in the debate on Egyptian monotheism. It is the ground on which Budge argued.',
      examples: [['1027', 'Wepwawet, Thirteenth or Fourteenth Dynasty.'], ['1405', 'Osiris, reign of Thutmose IV.'], ['172', 'Stela of Sobekhotep IV; whether the king or Atum is meant is unclear.'], ['175', 'The Aten, with the denial “there is no other”.'], ['5429', 'Ptolemaic: “sole god without his equal”.']],
      claims: ['c02'], on: ['wepwawet/sole', 'nebseni/sole', 'greathymn/sole'],
    },
  },
  cases: [
    {
      title: 'Was “one god” new with Akhenaten?', question: 'The phrase “sole god” is older than the Aten. What, then, was new?',
      background: 'Budge found ideas of one God in Egyptian texts of all periods and took them as monotheism. Breasted dated monotheism to Akhenaten. Both could quote the word “one”. The texts are now easy to line up.',
      answers: [
        ['No: the idea was always there', 'Phrases about one god are found long before and refer to one divine power.', 'Budge', { claims: ['c02'] }],
        ['Yes: the denial of others is new', 'Older hymns call a god “one” and name others in the same breath. Only the Aten hymns say that there is no other.', 'Close to Breasted', { claims: ['c04'] }],
        ['New in politics, not in words', 'What changed was that a king enforced it: names were cut out and temples lost their income.', 'Considered here'],
      ],
      evidence: [
        { t: 'Wepwawet is “sole god” in a hymn of the Thirteenth or Fourteenth Dynasty that also names other gods.', r: '+=+', why: 'The phrase is a form of praise. It does not count gods.', on: ['wepwawet/sole'], find: ['solegod'] },
        { t: 'Osiris is “lord of the gods, sole god” in one line.', r: '-++', why: 'The plural and the one stand side by side. Older usage saw no contradiction.', on: ['nebseni/sole'] },
        { t: 'The Aten hymn adds “there is no other beside you”.', r: '-+=', why: 'If the words deny that others exist, this is a new statement. Davies’s translation leaves it open.', on: ['greathymn/sole'], refs: [['davies6', 'p. 30']] },
        { t: 'A statuette of a Theban scribe, from the two centuries after Akhenaten, calls Amun “the sole god, there is no other” and goes on to identify him with Re and Atum.', r: '+-=', why: 'After Amarna the full phrase is used of Amun among other gods. The denial alone does not make monotheism.', refs: [['development', 'p. 350', 'Berlin statuette no. 6910']] },
        { t: 'In year 5 the king receives a report about the offerings of all gods and goddesses of Memphis.', r: '==+', why: 'The change of policy came after the reign had begun, and the hymns belong to the later part.', on: ['ipy/offerings'] },
        { t: 'The name of Amun was attacked on monuments.', kind: 'archaeological', r: '-=+', why: 'Breasted describes the campaign. Here words were followed by acts.', refs: [['development', 'p. 321']] },
      ],
      history: [
        [1904, '1904', 'Budge collects phrases about one god and takes them as belief in one God.', 'framing', 'He writes against the view that Egyptian religion was only animal worship.', { claims: ['c02'] }],
        [1912, '1912', 'Breasted dates the first monotheism to Akhenaten.', 'framing', 'He writes a history with stages and looks for the first appearance of an idea.', { claims: ['c04'] }],
        [2010, 'Recent decades', 'Finds at Amarna and studies of the reign speak of side-by-side cults and of “a form of monotheism”.', 'new-method', 'Small finds from houses are counted beside hymns from tombs.', { claims: ['c13', 'c14'] }],
      ],
      assessment: 'The phrase “sole god” was old, and the bare words “there is no other except him” are found in this corpus only under Akhenaten. Whether they deny other gods or praise the Aten above them is open, since officials and kings were praised in similar words before. But the same denial could later be addressed to Amun beside other gods. What sets the reign apart is that words were followed by action against other cults. Whoever defines monotheism by phrases will find it before and after Akhenaten; whoever defines it by exclusion in practice will find it, if at all, in his later years.',
      unresolved: ['Whether “there is no other” was used before Akhenaten. The search looked for one wording only.', 'Whether the phrase means “no other god” or “none like you”.'],
      steps: ['Read the four passages with “sole god” side by side.', 'Search the corpus for “there is no other”.', 'Note for each example whether other gods are named in the same text.', 'Decide on a definition of monotheism before reading the hymns again.'],
      decisive: ['An older hymn that denies other gods.', 'A dated decree that closes a temple.'],
      inaccessible: ['Hornung, Der Eine und die Vielen (1971), the standard discussion, was not available.', 'Allen’s and Assmann’s studies of the hymns were not read.'],
    },
    {
      title: 'How far did the other gods disappear under Akhenaten?', question: 'Breasted wrote that Osiris was banished and that no man dared to speak his name. Do the texts agree?',
      background: 'Three kinds of evidence speak about this: the inscriptions of the reign, the finds from the houses, and the account that Tutankhamun gave afterwards. They do not say the same.',
      answers: [
        ['They were suppressed everywhere', 'Temples closed, names erased, Osiris banished.', 'Breasted; the Restoration stela', { refs: [['development', 'pp. 321, 340']] }],
        ['They were left out in the new city only', 'Official texts at Amarna are silent. Elsewhere other gods continued, at least for some years.', 'Suggested by the corpus'],
        ['They went on in private everywhere', 'Household cults did not stop, even at Amarna.', 'Iamarino (2020), by the abstract', { claims: ['c13'] }],
      ],
      evidence: [
        { t: 'Among 267 texts from Amarna in the corpus none names Osiris, Amun or Ptah.', r: '++-', why: 'The silence is complete in inscriptions made for the court. It says nothing about people who wrote nothing.', find: ['othergods'] },
        { t: 'Three texts dated to Akhenaten outside Amarna address Osiris.', r: '-++', why: 'They contradict the claim that nobody spoke his name, unless all three belong to the first years.', on: ['osirisblock/disk'], find: ['othergods'] },
        { t: 'In year 5 the offerings of all gods of Memphis are reported to the king as complete.', r: '-+=', why: 'There was no general closing of temples before that date.', on: ['ipy/offerings'] },
        { t: 'Tutankhamun says that temples from Elephantine to the Delta were falling into ruin.', r: '+-.', why: 'If true, neglect was general. But the text praises the restorer, and ruin with weeds and paths takes longer than some twelve years.', on: ['restoration/ruin'] },
        { t: 'Objects of other cults were found in houses at Amarna.', kind: 'archaeological', r: '-.+', why: 'Private worship continued at the centre of the reform.', claims: ['c13'] },
      ],
      history: [
        [1912, '1912', 'Breasted describes the reform as total.', 'framing', 'He relies on the tombs of Amarna and on the Restoration stela.', { refs: [['development', 'pp. 321, 340']], claims: ['c04'] }],
        [2020, '2020', 'Iamarino measures the reach of popular cults at Amarna from finds.', 'new-method', 'Old excavation records are read for where things were found.', { claims: ['c13'] }],
      ],
      assessment: 'The picture of a total suppression rests on two one-sided sources: court inscriptions from the new city and a decree of the king who undid the reform. Texts from other places show Osiris and Amun still named in the reign. Because most of them have no year, they cannot show how long this lasted.',
      unresolved: ['The dates of the three Osiris texts within the reign.', 'How many temples lost their income. No account of the reign was examined.'],
      steps: ['Open the table and read the texts with other gods one by one.', 'Look for the form of the king’s name in each: Amenhotep or Akhenaten.', 'Look up the publications of ORAEC 1677, 3497 and 1934 for their dates.', 'Compare the wording of the Restoration stela with earlier texts about disorder.'],
      decisive: ['A text with Osiris and the king’s later name, or with a year after 8.', 'Temple accounts from Memphis or Thebes of years 9 to 17.'],
      inaccessible: ['Stevens, Private Religion at Amarna (2006), was not available.', 'Murnane, Texts from the Amarna Period in Egypt (1995), was not available.'],
    },
  ],
  connections: [
    ['source:greathymn', 'uses a phrase older than itself, found in', 'source:wepwawet', 'attested', 'nṯr wꜥ stands in both.', { against: 'The denial that follows in the hymn is missing in the older text.', on: ['greathymn/sole', 'wepwawet/sole'] }],
    ['name:akhenaten', 'took the epithet “who lives on maat” from the language of', 'source:nebseni', 'inferred', 'The epithet is said of Osiris in the reign of Thutmose IV and of the king on Ipy’s letter.', { against: 'It is also said of gods in the Pyramid Texts and in the Book of the Dead. The direct model is not known.', on: ['nebseni/sole', 'ipy/offerings'] }],
    ['name:osiris', 'was banished by', 'name:akhenaten', 'disputed', 'Breasted says so, and no Amarna text of the corpus names him.', { against: 'Three texts of the reign from other places address him.', refs: [['development', 'p. 340']], on: ['osirisblock/disk'] }],
    ['source:restoration', 'describes the effects of the reform of', 'name:akhenaten', 'inferred', 'The temples are said to have fallen into ruin before Tutankhamun became king.', { against: 'He is not named, and the description follows an old pattern.', on: ['restoration/ruin'] }],
    ['source:osirisblock', 'gives the sun’s disk (jtn) to', 'name:osiris', 'attested', '“His disk is your disk.” The text says it in these words.', { against: 'jtn is also the ordinary word for the sun’s disk and need not mean the god Aten.', on: ['osirisblock/disk'] }],
    ['name:amenhotep3', 'was worshipped as', 'name:aten', 'disputed', 'Johnson proposed it on the ground of the king’s identification with the disk.', { against: 'It depends on a joint reign that Dodson and Lull find unlikely.', claims: ['c11', 'c12'], refs: [['lull', 'pp. 61–89']] }],
  ],
  comparisons: [
    {
      title: '“Sole god” in four texts', question: 'Who is called sole god, and what is said about the others?',
      units: [['wep', 'Hymn to Wepwawet', '13th–14th Dynasty'], ['neb', 'Nebseni, to Osiris', 'Thutmose IV'], ['ay', 'Great Hymn', 'Akhenaten'], ['amun', 'Theban statuette, to Amun', '13th–12th century']],
      rows: [
        ['Other gods in the text', { wep: ['Yes, several.', 'attested', { on: ['wepwawet/sole'] }], neb: ['Yes: “lord of the gods”.', 'attested', { on: ['nebseni/sole'] }], ay: ['No other god is named beside the sun god.', 'supported', { on: ['greathymn/sole'], refs: [['davies6', 'pp. 29–31']] }], amun: ['Yes: Re and Atum, as his forms.', 'supported', { refs: [['development', 'p. 350']] }] }],
        ['Is it denied that there are others?', { wep: ['No.', 'attested', { on: ['wepwawet/sole'] }], neb: ['No.', 'attested', { on: ['nebseni/sole'] }], ay: ['Yes, in words that can also mean “no equal”.', 'disputed', { on: ['greathymn/sole'], refs: [['davies6', 'p. 30']] }], amun: ['Yes, in the same words.', 'supported', { refs: [['development', 'p. 350']] }] }],
        ['Who speaks', { wep: ['A private person.', 'attested', { on: ['wepwawet'] }], neb: ['Horus, for the dead man.', 'attested', { on: ['nebseni'] }], ay: ['The king, in a courtier’s tomb.', 'supported', { refs: [['davies6', 'pp. 29–31']] }], amun: ['A scribe of a treasury magazine in the Theban necropolis.', 'supported', { refs: [['development', 'pp. 349–350']] }] }],
      ],
      reading: 'The words travel from god to god. What differs is the company in which they stand. This is why single phrases have supported opposite conclusions since Budge and Breasted.',
      limits: 'Four examples from one wording. The prayer to Amun was read in Breasted’s translation only.',
    },
  ],
  gaps: [
    { title: 'Dates of the texts with other gods under Akhenaten', why: 'Thirteen texts of the reign in the corpus name Amun, Osiris, Ptah or the plural “gods”. If even one with Osiris is later than the move to Amarna, Breasted’s picture falls.', limits: 'The corpus gives no year for most of them. Their publications were not examined, and specialists may have dated them long ago.', next: 'Look up the publications of ORAEC 1677, 3497 and 1934. The texts themselves name no king; what is needed is the style of the monuments or their findspots.', claims: ['c04', 'c13'], concepts: ['monotheism', 'afterlife'], state: 'partly-studied', known: 'Private cults at Amarna have been studied from objects. The corpus texts have not been treated together in any work read here.' },
    { title: 'Set seen only through his enemies', why: 'The older books quoted here ask when Set became evil. The tale of Horus and Set, written long after the myth, still gives him a claim to the throne.', limits: 'Of recent studies only the abstract of Arp-Neumann (2021) was read. Herman te Velde’s Seth, God of Confusion (1967) was not consulted.', next: 'Collect dated personal names formed with Set and titles of his priests, and compare them with the myths, period by period.', claims: ['c05', 'c06'], concepts: ['role'], state: 'partly-studied', known: 'Te Velde’s book is the standard study. How far it uses names and titles could not be checked.' },
    { title: 'Phrases about one god before Akhenaten', why: 'They are regularly rediscovered.', limits: 'The passages have been known since the nineteenth century.', next: 'Check the finding on “no other except him” against the hymns to Amun of the early Eighteenth Dynasty, first of all Papyrus Boulaq 17.', claims: ['c02'], concepts: ['monotheism'], state: 'well-established', known: 'Budge built his argument on such phrases in 1904.' },
  ],
  certainty: {
    established: ['“Sole god” is said of Wepwawet and of Osiris before Akhenaten (BM EA 893, line 13; BM EA 9900, Chapter 173).', 'In year 5 the king still received reports about offerings to all gods of Memphis (pGurob I.1).'],
    disputed: ['Whether the denial in the Great Hymn means that no other god exists. The translations of Davies and of the corpus differ.'],
    unsupported: ['That nobody dared to speak the name of Osiris under Akhenaten (Breasted 1912, p. 340). Three texts dated to the reign do so; their year is not known.'],
  },
};
