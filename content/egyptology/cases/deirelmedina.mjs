// Third case of the project on Deir el-Medina: why classics were copied in the village.
const S = 'Social history', RAM = [-1292, -1077, 'Ramesside Period'];
export default {
  claims: [
    { id: 'c17', src: 'jurjens', q: 'From the dates themselves can be deduced that scribes conducted their literary activities all year round, both during the working week and at the weekend.', say: 'Copying literature was not limited to free days or to one season.', t: 'historical', k: ['writing'], disc: S, conf: 'moderate', on: ['khetydated'] },
    { id: 'c18', src: 'motte', q: 'from beginning students to senior scribes, through assistant scribes and early career scribes', say: 'Copies of the Kemit come from writers at every stage and not from children alone.', t: 'historical', k: ['writing', 'crew'], disc: S, conf: 'moderate', on: ['kemit'] },
  ],
  relations: [
    ['c18', 'c17', 'supports', 'Copying on working days suits men in the trade better than children in a school.'],
    ['c18', 'c10', 'similar', 'Both ask who in the village could write, and when. Motte looks at training, Haring at legal records.'],
  ],
  sources: {
    khetydated: {
      title: 'Teaching of Khety on two joined ostraca', aliases: ['oBM EA 29550 + oDeM 1546', 'Satire of the Trades'], cat: 'ostracon', siglum: 'oBM EA 29550 + oDeM 1546', language: 'Middle Egyptian', script: 'Hieratic', genre: 'Teaching, copied', findspot: 'Deir el-Medina', dynasty: '19–20', date: RAM,
      about: 'A copy of the text that praises the scribe above all trades. The writer put a date after each portion.', from: 'Transliteration from the corpus. English after its German translation.',
      passages: [{ key: 'dates', label: 'Recto, lines 3, 5 and 8, and verso, line 7', or: [604, 5, 10, 16, 40], has: 'ꜣbd 3 ꜣḫ,t sw 24', en: 'Pause. Month 3 of Akhet, day 14 (?). […] Month 3 of Akhet, day 21 (?). […] Month 3 of Akhet, day 24. […] Month 4 of Akhet, day 21.',
        com: [['textual', 'Six dates in one copy. The work took more than a month, a few sentences at a time.'], ['interpretation', 'This looks like lessons, or like a man who practised when he had time.']] }],
    },
    kemit: {
      title: 'The Kemit, with a colophon', aliases: ['oKairo JE 56842 + oDeM 1172'], cat: 'ostracon', siglum: 'oKairo JE 56842 + oDeM 1172', language: 'Middle Egyptian', script: 'Hieratic', genre: 'Model letter, copied', findspot: 'Deir el-Medina', holding: 'Egyptian Museum, Cairo', dynasty: '19', reign: 'Ramesses II', date: [-1279, -1213, 'Reign of Ramesses II'],
      about: 'An old letter-book on which beginners are thought to have learned writing. This copy names its people.', from: 'Transliteration from the corpus. English after its German translation.',
      passages: [{ key: 'colophon', label: 'Line x+20', or: [1083, 27], has: 'ẖr,j-ꜥ mry=f Pꜣ-nḫt,jw', en: 'It has come (to its end) well and in peace for the draughtsman in the Place of Truth, Parahotep. His beloved assistant Panakht, whose father is Nebnetjeru.',
        com: [['textual', 'A trained draughtsman and an assistant stand in the note. The pair is one of master and helper at work.']],
        cruxes: [{ kind: 'interpretation', at: 'jn zẖꜣ,w-qd.w', q: 'Who wrote the copy, and for whom?', certainty: 'uncertain', options: [
          { text: 'The assistant wrote it for his master', by: 'The corpus', why: 'The particle is taken as n, “for”. A gift or an exercise to be shown would explain both names.' },
          { text: 'The draughtsman wrote it', why: 'The spelling is jn, which marks the person who acts. The assistant’s name would then stand without a role.' }] }] }],
    },
    khetynames: {
      title: 'Teaching of Khety, the copy of Neferhotep', aliases: ['oDeM 1014 + 1478'], cat: 'ostracon', siglum: 'oDeM 1014 + 1478', language: 'Middle Egyptian', script: 'Hieratic', genre: 'Teaching, copied', findspot: 'Deir el-Medina', dynasty: '19–20', date: RAM,
      about: 'A second copy of Khety whose end names two people.', from: 'Transliteration from the corpus. English after its German translation.',
      passages: [{ key: 'colophon', label: 'Column 2, lines 6–7', or: [749, 40, 41], has: 'ẖr,j-ꜥ=f Nfr-ḥtp.w', en: 'It has come (to its end) well and in peace. [For the ka of …], the scribe Nebnefer. His assistant Neferhotep.', com: [['textual', 'Again a scribe and his assistant.']] }],
    },
    authors: {
      title: 'The praise of the old authors', aliases: ['pChester Beatty IV verso', 'pBM EA 10684'], cat: 'papyrus', siglum: 'pBM EA 10684 verso', language: 'Late Egyptian', script: 'Hieratic', genre: 'Teaching', findspot: 'Deir el-Medina', holding: 'British Museum, London', dynasty: '19–20', date: RAM,
      about: 'A text that sets the fame of writers above tombs and pyramids. It belonged to a library of the village.', from: 'Transliteration from the corpus. English after its German translation.',
      passages: [
        { key: 'book', label: 'Verso 3,3–3,4', or: [1016, 29, 30], has: 'ꜣḫ šfd', en: 'It is the writing that lets him be remembered in the mouth of one who recites. More useful is a book than a ⟨built⟩ house, than a tomb in the West.', com: [['textual', 'The villagers built tombs. Here one of their books says that a book lasts longer.']] },
        { key: 'names', label: 'Verso 3,5–3,6', or: [1016, 32, 33, 34, 35], has: 'jn jw ky mj Jy-m-ḥtp', en: 'Is there one here like Hordjedef? Is there another like Imhotep? None has arisen among our people like Neferti or Khety, the first of them. I let you know the names of Ptahemdjehuty and Khakheperreseneb.', com: [['textual', 'The authors are named with respect. Khety, whose text is the most copied, is called the first.']] }],
    },
  },
  findings: {
    ostracadates: {
      title: 'On which days were the ostraca dated?', question: 'Was literature copied on the days when the crew did not work?', table: 'ostracadates', weight: 'exploratory', queries: [],
      how: { steps: ['Take the ostraca from western Thebes with a teaching, the Kemit, the satirical letter or the hymn to the Nile, and keep those that carry a day between or after their lines.', 'Leave out dates that belong to the text itself.', 'Count the days that fall on the last two of each ten.', 'Compare with the number to be expected if all days were alike.'], set: [['Free days', '9, 10, 19, 20, 29 and 30 of each month'], ['Expected share', 'one day in five']], covers: '15 ostraca with 24 dates.', run: 'scripts/corpus-tables.mjs, table “ostracadates”', vary: 'If only the tenth days count as free, one date falls on them where 2.4 would be expected. That one is uncertain, because the corpus gives day 11 as a second reading (ORAEC 117).' },
      reading: 'Three of 24 dates fall on free days, where chance would give 4.8. That is too small a difference to show that writers avoided them. It does show that copying was no pastime for free days only. The ostracon with six dates took more than a month.',
      limits: 'Love songs and tales were not searched for dates. Six dates come from one piece and are not independent. A date may mark the day of a correction. Festivals, on which nobody worked, are not taken into account. Eyre (p. 247) says that the crew “did not normally work” on the ninth and tenth days, so there were exceptions.',
      known: 'Jurjens (2021) studied the dates on copies of Khety and found that scribes wrote all year round, during the working week and at the weekend. The small count here agrees.',
      examples: [['604', 'Khety with six dates.'], ['117', 'Hymn to the Nile, on a tenth day.'], ['3811', 'Khety, begun or read on the 13th and the 19th.']], on: ['khetydated/dates'], refs: [['eyre', 'p. 247'], ['jurjens', 'Abstract']],
    },
  },
  cases: [{
    title: 'Why were the classics copied in the village?', question: 'Hundreds of ostraca from Deir el-Medina carry pieces of old literature. Are they school exercises, practice for a profession, or books that people wanted?',
    background: 'The village of tomb builders has given us more copies of Egyptian literature than any other place. They are usually called school texts. The name brings with it a picture of children, a classroom and a teacher. Few of the ostraca say anything about who wrote them.',
    answers: [
      ['Lessons', 'Pupils copied set texts in portions, and a teacher checked the work.', 'The usual account, as Jurjens (2021) reports and discusses it', { claims: ['c17'] }],
      ['Practice of working men', 'Assistants and grown draughtsmen kept and improved their hand beside their trade.', 'Motte for the Kemit', { claims: ['c18'] }],
      ['Reading and collecting', 'The texts were valued, and people wanted them.', 'Considered here, from Papyrus Chester Beatty IV', { on: ['authors/book', 'authors/names'] }],
    ],
    evidence: [
      { t: 'One copy of Khety has six dates over more than a month.', r: '++-', why: 'Small portions suit a lesson and suit practice. A reader who wanted the text would have written it faster.', on: ['khetydated/dates'] },
      { t: 'Colophons name a scribe or draughtsman together with his assistant.', r: '=+=', why: 'The writers whose names we know belong to a workshop. An assistant was still learning, so the first answer is not excluded.', on: ['kemit/colophon', 'khetynames/colophon'], claims: ['c18'] },
      { t: 'Dates fall on working days and on free days.', r: '=+=', why: 'Copying went along with work through the year.', find: ['ostracadates'], claims: ['c17'] },
      { t: 'The most copied texts praise the scribe or teach the forms of a letter.', r: '++-', why: 'Khety and the Kemit are texts for a career. Jurjens takes the many dated copies of Khety as a sign of training.', refs: [['jurjens', 'Abstract'], ['motte', 'Abstract']] },
      { t: 'A papyrus from the village names eight authors and sets books above tombs.', r: '=.+', why: 'Someone there admired these writers. The passage stands in a teaching, so admiration was itself a lesson.', on: ['authors/book', 'authors/names'] },
      { t: 'Love songs and tales were copied as well.', r: '-=+', why: 'The corpus has more than a dozen ostraca with love songs from the village. They train no one to write a letter. The tale of Horus and Set, on papyrus, ends with the note that it was finished “in Thebes, in the Place of Truth”.', refs: [[null, 'ORAEC 40, sentence 505']] },
    ],
    history: [
      [1972, 'Twentieth century', 'The ostraca are published as a mass and are commonly called school texts.', 'framing', 'Mistakes, set texts and dates seemed to speak for pupils. The early publications were not read here.', { refs: [['jurjens', 'Abstract, on the “presumed educational context”']] }],
      [2021, '2021', 'Jurjens studies the dates on copies of Khety.', 'new-method', 'The dates are examined as a group, with their place and handwriting.', { claims: ['c17'] }],
      [2024, '2024', 'Motte finds writers of all stages behind the copies of the Kemit.', 'rereading', 'Layout, colophons and corrections are read as traces of practice.', { claims: ['c18'] }],
    ],
    assessment: 'There is no single reason. The names in the colophons are those of working men and their assistants, and the dates show steady work in small portions. This fits training on the job better than a school for children. The word “school text” should therefore be used with care: it is right about learning and misleading about age and place. That the texts were also loved is said by the village’s own library, and the love songs agree with it. How large each share was cannot be counted from the pieces that carry names or dates, because they are few.',
    unresolved: ['How old the writers were.', 'Whether a date marks a lesson, a correction or a day of free time.', 'Whether copies with names are typical of the hundreds without.'],
    steps: ['Read ORAEC 604 and count the sentences between two dates.', 'List every person named on a literary ostracon and look for the title.', 'Compare the texts found as papyrus with those found on ostraca.'],
    decisive: ['A letter or record that mentions lessons in the village.', 'A study of hands that finds one writer in both exercises and accounts.'],
    inaccessible: ['The articles of Jurjens and Motte were read in the abstract only.', 'McDowell’s and Gasse’s studies of training in the village are known by name and were not read.', 'Handwriting could not be judged, because no photographs were used.'],
  }],
  foundations: {
    restdays: { kind: 'assumption', title: 'The ninth and tenth days were free', says: 'The crew did not normally work on the last two days of each ten.', standing: 'supported', refs: [['eyre', 'p. 247']], else: ['Only the tenth was regularly free, or practice changed from reign to reign.'], wrong: 'The count of dates on free days has no meaning.' },
    namedcopies: { kind: 'assumption', title: 'Signed copies stand for the rest', says: 'The people in the colophons are the kind of people who wrote the unsigned pieces.', standing: 'hypothetical', on: ['kemit/colophon', 'khetynames/colophon'], else: ['Only finished and good copies were signed, and beginners remain invisible.'], wrong: 'Children may have written most of the ostraca.' },
  },
  rests: { 3: { 2: ['namedcopies'], 3: ['restdays'] } },
  arguments: {
    3: [
      { steps: [
        ['Texts were copied in small dated portions.', 'attested', [], { ev: [1] }],
        ['The favourite texts praise and teach the work of a scribe.', 'supported', [], { ev: [4] }],
        ['Portions of a set text point to lessons.', 'inferred', [], { on: ['khetydated/dates'] }],
        ['The ostraca are the work of pupils.', 'possible', [1, 2, 3]],
      ],
        against: [[4, 'The writers whose names are known have a trade.', 'They may have been the teachers.', { on: ['kemit/colophon'] }]],
        weak: ['No text of the village read here mentions a school.'] },
      { steps: [
        ['Colophons name draughtsmen, scribes and assistants.', 'attested', [], { ev: [2] }],
        ['The signed copies are typical.', 'hypothetical', [], { rests: ['namedcopies'] }],
        ['Dates run through the working week.', 'supported', [], { ev: [3], rests: ['restdays'] }],
        ['Copying was practice within the trade.', 'probable', [1, 2, 3]],
      ],
        against: [[2, 'Beginners do not sign.', undefined, { claims: ['c18'] }]],
        weak: ['It rests on a small part of the material.'] },
      { steps: [
        ['A book from the village praises authors by name.', 'attested', [], { ev: [5] }],
        ['Love songs and tales were copied too.', 'attested', [], { ev: [6] }],
        ['People copied what they wanted to have.', 'possible', [1, 2]],
      ],
        against: [[3, 'A few sentences on a potsherd are no copy for reading.', undefined, { on: ['khetydated/dates'] }]],
        weak: ['It fits the papyri better than the ostraca.'] },
    ],
  },
  literal: {
    'khetydated/dates': 'Pause. Month 3 (of) Akhet, day 14 (?). […] Month 3 (of) Akhet, day 21 (?). […] Month 3 (of) Akhet, day 24. […] Month 4 (of) Akhet, day 21.',
    'kemit/colophon': 'It has come well, in peace, by (or: for) (the) outline-scribe in (the) Place of Truth, Parahotep. (The) assistant whom he loves, Panakht, (whose) father (is) Nebnetjeru.',
    'khetynames/colophon': 'It has come well in peace. [For the ka of …] his […] scribe Nebnefer. His assistant Neferhotep.',
    'authors/book': 'It is writing (that) causes (that) he be remembered in (the) mouth of one who gives mouth. Useful (is a) book-roll more than (a) house ⟨built⟩, more than (a) tomb-chapel upon (the) West.',
  },
  language: {
    'khetydated/dates': [['lexicon', 'grḥ', '“Pause” or “stop”. It marks the end of a section, usually in red.']],
    'kemit/colophon': [['grammar', 'nfr m-ḥtp.w', 'The usual closing formula: jwi̯=s pw nfr m-ḥtp, “this is its coming, well and in peace”. It says that the copy is complete.'], ['lexicon', 'ẖr,j-ꜥ', 'Literally “one under the arm”: an assistant or apprentice.']],
    'authors/book': [['grammar', 'jn zẖꜣ,w', 'The particle jn puts the weight on the subject: “it is writing that …”.'], ['lexicon', 'šfd', 'A roll of papyrus. The text says book and means something that can be held.']],
    'authors/names': [['grammar', 'jn jw', 'Opens a question. The answer expected is no.']],
  },
  gaps: [{ title: 'Who signs a literary ostracon?', why: 'Two colophons read here name a master and an assistant.', limits: 'Two cases are examples and no statistics.', next: 'Collect all names and titles on literary ostraca and look for the same people in work journals, so that age and rank at the time of writing can be estimated.', claims: ['c17', 'c18'], concepts: ['writing', 'crew'], state: 'partly-studied', known: 'Motte (2024) treats colophons of the Kemit, and Jurjens (2021) the dates of Khety. Both were read in the abstract. Older studies of training in the village exist.' }],
  connections: [
    ['source:authors', 'praises the author of', 'source:khetydated', 'attested', 'Khety is named and called the first of them.', { against: 'That Khety wrote this teaching is the belief of the later text. His authorship cannot be checked.', on: ['authors/names'] }],
    ['source:kemit', 'was a means of training for', 'concept:crew', 'inferred', 'The colophon names a draughtsman of the Place of Truth and his assistant.', { against: 'One colophon does not show how most of the crew learned to write.', on: ['kemit/colophon'], claims: ['c18'] }],
  ],
  certainty: {
    established: ['Draughtsmen of the village and their assistants copied the Kemit and Khety (ORAEC 1083, 749).'],
    accepted: ['Copies were made throughout the year (Jurjens 2021, abstract).'],
    disputed: ['Whether “school text” is the right name for the literary ostraca (Motte 2024, abstract).'],
    unsupported: ['That children wrote most of the ostraca. No age is recorded on the pieces read here.'],
  },
};
