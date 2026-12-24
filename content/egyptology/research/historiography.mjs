// Research part of the project on Egyptology itself: what the corpus owes to whom, and one text read in several ways.
export default {
  questions: [
    ['Whose work do we see when we search a digital corpus?', 'partial', 'The first case counts editors, dates and places.'],
    ['Did the king’s sceptre endanger Rawer, or did he only stumble?', 'open', 'One short text of the Fifth Dynasty has been read in opposite ways. See the second case.'],
    ['Was Egyptology a European science?', 'partial', 'Schools in Cairo trained Egyptians from 1865. Selim Hassan’s editions are among the most cited in the corpus.'],
  ],
  concepts: {
    corpus: {
      name: 'The corpus', note: 'A body of texts chosen and prepared by someone. It is often used as if it were ancient Egypt itself.',
      terms: [
        { key: 'copy', term: 'the original monument itself', lang: 'English', tradition: 'Breasted', period: [1905, 1905, '1905'], means: 'Copies made before the stones, to replace faulty ones.', context: 'Breasted’s reform began with collation.', src: 'history', at: 'Preface', claims: ['c04'] },
        { key: 'digital', term: 'corpus', lang: 'English', tradition: 'Digital Egyptology', period: [1999, 2026, 'Since the late 1990s'], means: 'Transliteration, dictionary form and translation of every word, in one system.', context: 'Built on printed editions. The stones are seldom seen again.', on: ['dataset'] },
      ],
      compare: [['copy', 'digital', 'partial', 'Both want all texts in one reliable form. The first went back to the monuments. The second goes back to the editions and inherits their choices.']],
    },
  },
  sources: {
    dataset: {
      title: 'The corpus used in this program', aliases: ['ORAEC'], cat: 'dataset', language: 'Transliterated Egyptian, German and English', genre: 'Annotated corpus', date: [1999, 2018, 'Edited over about two decades'],
      about: 'The program searches 13,026 texts with transliteration, lemmata and translations. They were prepared by the academies in Berlin and Leipzig and released under a free licence.',
      from: 'Counts made for this project from the open data. The rule of each count stands beside its table.',
    },
    rawer: {
      title: 'Stela of Rawer from Giza', cat: 'stela', siglum: 'Cairo JE 66682', language: 'Old Egyptian', script: 'Hieroglyphic', genre: 'Biographical inscription', findspot: 'Giza, tomb of Rawer', holding: 'Egyptian Museum, Cairo', dynasty: '5', reign: 'Neferirkare', date: [-2470, -2440, 'Reign of Neferirkare'],
      about: 'During a ceremony the king’s sceptre touched the foot of the priest Rawer. The king spoke, and had his words written down for the tomb.',
      from: 'Transliteration and German translation from the corpus (Stefan Grunert), after Selim Hassan, Excavations at Gîza 1929–1930 (1932), pp. 18–19. The excavation report was not read.',
      events: [['found', 'found', 1930, 'Found in the season of 1929–1930', { note: 'Excavations of the Egyptian University under Selim Hassan. After the bibliography of the corpus.' }], ['published', 'published', 1932, 'Published by Selim Hassan', { note: 'Excavations at Gîza 1929–1930, pp. 18–19, fig. 13, pl. XVIII. After the bibliography of the corpus.' }], ['allen', 'reread', 1992, 'Restudied by J. P. Allen', { note: '“Reꜥwer’s Accident”. After the bibliography of the corpus. Not read.' }]],
      passages: [
        { key: 'incident', label: 'Lines 1–6', or: [806, 0, 1, 2, 3, 4, 5], has: 'ꜣms', en: 'The King of Upper and Lower Egypt Neferirkare appeared as King of Lower Egypt on the day of taking the prow-rope of the god’s boat. Now the sem-priest Rawer was at the feet of his majesty in his dignity as sem-priest and keeper of the cloth, and the ames-sceptre in the hand of his majesty struck against the foot of the sem-priest Rawer. His majesty said to him: “Be unharmed!” So said his majesty. Now his majesty had said: “It is the wish of my majesty that he be very sound, and that there be no blow for him.”',
          cruxes: [
            { kind: 'interpretation', at: 'wḏꜣ.tj', q: 'What does the king do when he says “Be unharmed!”?', certainty: 'uncertain', options: [
              { text: 'He averts harm that comes from the sceptre', by: 'The older, religious reading', why: 'The king’s things are thought to carry power, and his word undoes it.' },
              { text: 'He excuses a mishap', by: 'Allen (1992), as far as his title and later summaries show', why: 'The priest had disturbed a ceremony, and the king reassured him.' }] },
            { kind: 'translation', at: 'ḫsf', q: 'Did the sceptre strike or block the foot?', certainty: 'uncertain', options: [
              { text: 'It came against the foot', by: 'Stefan Grunert, in the corpus', why: 'The verb means “to oppose, to meet”.' },
              { text: 'It barred the way of the foot', by: 'Considered here', why: 'Then Rawer would have run into it, and the fault would be his.' }] },
          ] },
        { key: 'writing', label: 'Lines 6–8', or: [806, 6, 7, 8], has: 'r-gs nswt ḏs=f', en: 'For he was esteemed by his majesty more than any man. His majesty commanded that it be put in writing on his tomb in the necropolis. His majesty had a document of it made, written beside the king himself in the precinct of the palace, to be written in his tomb in the necropolis as it had been said.', com: [['interpretation', 'Half of the text tells how it came to be written. The point for Rawer was that the king spoke for him before witnesses.']] },
      ],
    },
  },
  names: { rawerp: { kind: 'person', name: 'Rawer', tr: 'Rꜥw-wr', about: 'Sem-priest under Neferirkare, owner of a large tomb at Giza.', sources: ['rawer'], links: [] } },
  findings: {
    editors: {
      title: 'Whose editions carry the corpus', question: 'On whose publications do the texts rest?', table: 'editors', queries: [],
      reading: 'Of 3,369 texts from Giza, 1,297 cite Selim Hassan and 1,249 cite Hermann Junker. No text cites both. Three quarters of what the corpus knows of Giza thus comes from two excavations, one Egyptian and one Austrian. Reisner is cited for two texts. Ahmed Kamal and Abu-Bakr are not cited at all.',
      limits: 'A name in the bibliography shows whose book was used. It does not show who dug, copied or first saw the text. Workers and copyists have no place in such references.',
      known: 'That the corpus depends on published editions is stated by its makers. The count was made for this project.',
      examples: [['806', 'Rawer, after Hassan 1932.'], ['174', 'Debehen, after Hassan and earlier copies.'], ['490', 'Khuiwiwer, after Hassan 1944.']], on: ['dataset', 'rawer'], claims: ['c12', 'c14'],
    },
    decades: {
      title: 'When the texts were first published', question: 'Which decades of research does the corpus reflect?', table: 'decades', queries: [],
      reading: 'Two waves stand out: 1900 to 1919, with Sethe’s Pyramid Texts and collections of inscriptions, and 1920 to 1939, with the excavations at Giza. For Giza more than two thirds of the texts were first published between 1920 and 1959.',
      limits: 'The earliest year named in the bibliography is not always the year of the first publication. Reprints and series can mislead the count.',
      known: 'The waves agree with the known history of the great publications.', examples: [['349', 'A stela in Leiden with a long bibliography.'], ['806', 'First published in 1932.']], on: ['dataset'], claims: ['c04'],
    },
    wedja: {
      title: '“Unharmed”: the king’s word to Rawer', question: 'Is wḏꜣ a word of ritual or of everyday courtesy?', queries: [['to be sound, unharmed (wḏꜣ)', ['wḏꜣ#52090']]],
      reading: 'The verb is found in {0} texts. In letters of the New Kingdom it stands in the greeting “in life, prosperity and health”.',
      limits: 'The greeting is centuries later than Rawer. The corpus often gives “life, prosperity, health” as one entry of its own, so the count of the verb is too low.',
      known: 'The meaning of the word is not in dispute.', examples: [['806', 'The king to Rawer.'], ['852', 'Neferhotep’s letter: “in life, prosperity and health”.']], on: ['rawer/incident'],
    },
    encoders: {
      title: 'Who entered the texts', question: 'How many hands made the corpus?', table: 'encoders', queries: [],
      reading: 'One scholar, Stefan Grunert, is named for 6,677 texts, just over half. Four names cover four fifths. Decisions about word division, readings and translation are therefore consistent, and where they are debatable, they are debatable in thousands of places at once.',
      limits: 'The name marks responsibility for the entry. Others checked and revised. By number of words the shares would differ, since many Old Kingdom texts are short.',
      known: 'The corpus names its authors text by text. The sum was made for this project.', examples: [['806', 'Entered by Stefan Grunert.'], ['1091', 'Entered by Marc Brose.']], on: ['dataset'],
    },
  },
  cases: [
    {
      title: 'Whose Old Kingdom is in the corpus?', question: 'Three quarters of the texts in the corpus are of the Old Kingdom, and a quarter are from Giza. Does this picture show the Old Kingdom, or the history of excavation?',
      background: 'Every count in the nine projects rests on this corpus. Before a count can be used, one has to know what decided which texts are there.',
      answers: [
        ['Ancient reality', 'So much is preserved because so much was written in the cemeteries of the pyramid age.', 'The naive reading'],
        ['The history of excavation', 'We see where concessions were given and who published.', 'Close to Petrie’s demand for records', { claims: ['c05', 'c07'] }],
        ['The plan of the corpus', 'We see what its makers chose to enter first.', 'Follows from the lists of the corpus', { find: ['encoders'] }],
      ],
      evidence: [
        { t: 'At Giza two excavations account for 2,546 of 3,369 texts and never overlap.', r: '-+=', why: 'The count follows the borders of the concessions.', find: ['editors'] },
        { t: 'More than two thirds of the Giza texts were first published between 1920 and 1959.', r: '-+=', why: 'They come in the decades of the great excavations.', find: ['decades'] },
        { t: 'Reisner is cited for two texts from Giza.', r: '=++', why: 'Whatever an excavator found, it is absent if it was not published or not entered.', find: ['editors'] },
        { t: 'Half of the corpus was entered by one scholar, who worked mainly on tombs of the Old Kingdom.', r: '-=+', why: 'The plan of the work shaped the mass of the texts.', find: ['encoders'] },
        { t: 'Tomb chapels of the Old Kingdom repeat short captions and titles by the hundred.', r: '+==', why: 'Many of the “texts” are labels of a few words. The Old Kingdom has 76 per cent of the texts and only 29 per cent of the words.', on: ['dataset'] },
        { t: 'Petrie warns that a find without a record is lost.', kind: 'interpretation', r: '-+=', why: 'What was dug before 1900 without records cannot appear in any corpus.', claims: ['c05'] },
      ],
      history: [
        [1904, '1904–1905', 'Petrie asks for records of every find, Breasted for new copies of every text.', 'criticism', 'Both answer to losses and faults they had seen.', { claims: ['c04', 'c05'] }],
        [1929, '1929', 'The Egyptian University begins to excavate at Giza under Selim Hassan.', 'framing', 'An Egyptian institution becomes one of the main publishers of the necropolis.', { on: ['rawer'], refs: [['reid', 'abstract']] }],
        [1999, 'Since the late 1990s', 'The texts become searchable word by word.', 'new-method', 'Questions about frequency can be asked. The selection becomes invisible in the result.', { on: ['dataset'] }],
      ],
      assessment: 'All three answers hold, in different measure. For Giza the second is the strongest and can be shown in numbers. The practical rule for this program: compare shares within a period and a kind of text, and never read a total as a fact about ancient Egypt.',
      unresolved: ['How many excavated texts from Giza are still unpublished.', 'How the shares for single sites change if words are counted in place of texts.'],
      steps: ['Open the three tables of this project side by side.', 'Take a finding from another project and ask from which site its examples come.', 'Repeat one count without the texts from Giza.', 'Search the excavation diaries of Giza for texts missing here.'],
      decisive: ['A list of all inscribed objects registered in one concession, compared with the corpus.'],
      inaccessible: ['The excavation diaries of Giza were not consulted. The archive of Harvard University has a record for each object, and that of Rawer’s stela was read. Its server with older articles could not be reached.'],
    },
    {
      title: 'What happened to Rawer?', question: 'The king’s sceptre touched the foot of a priest, and the king said “Be unharmed!” Was the king’s touch dangerous?',
      background: 'The stela was published by Selim Hassan in 1932. It tells of a few seconds during a ceremony. Whole theories of Egyptian kingship can be hung on the king’s two words.',
      answers: [
        ['The touch was dangerous', 'The king’s things carried a power that could harm, and his word averted it.', 'The older, religious reading, as summaries of later studies report it'],
        ['It was a mishap', 'A ceremony was disturbed, and the king put a man at ease.', 'Allen (1992), known here only at second hand'],
        ['It was an honour', 'Whatever happened, Rawer recorded that the king spoke for him.', 'Considered here'],
      ],
      evidence: [
        { t: 'The king says “Be unharmed!”', r: '++=', why: 'The word fits a spell and it fits a kindly phrase.', on: ['rawer/incident'] },
        { t: 'He wishes “that there be no blow for him”.', r: '=+=', why: 'A blow can be the harm of the sceptre or a punishment. If it is a punishment, Rawer was thought to be at fault.', on: ['rawer/incident'] },
        { t: '“Unharmed” is part of the common greeting “life, prosperity, health”.', r: '-+=', why: 'The word needs no magic. Later letters use it as a courtesy.', find: ['wedja'] },
        { t: 'The text says nothing of danger, power or illness.', r: '-+=', why: 'Silence is weak evidence. A danger known to all need not be explained.', on: ['rawer/incident'] },
        { t: 'The king had the words written down in his presence and set up in the tomb.', r: '==+', why: 'The document is the longest part of the story. It is what Rawer wanted visitors to read.', on: ['rawer/writing'] },
        { t: 'Rawer “was esteemed by his majesty more than any man”.', r: '.=+', why: 'The incident is told as proof of favour.', on: ['rawer/writing'] },
      ],
      history: [
        [1932, '1932', 'Selim Hassan publishes the stela.', 'new-evidence', 'The text becomes known through the excavations of the Egyptian University.', { on: ['rawer'] }],
        [1992, '1992', 'Allen restudies it under the title “Reꜥwer’s Accident”.', 'rereading', 'The title already shifts the matter from sacred power to mishap. The digital archive of Giza now files the text as an “inscription recording accident to Rawer with king’s stick at audience”.', { refs: [[null, 'Allen 1992, pp. 14–20; not read'], [null, 'Digital Giza, Harvard University, object 54466']], on: ['rawer'] }],
        [2004, '2004', 'Peust sets the two readings side by side in “Der Vorfall des Rawer”.', 'criticism', 'Known only from the summary of a search result.', { refs: [[null, 'Peust 2004; not read']], on: ['rawer'] }],
      ],
      assessment: 'The words allow the first two readings, and nothing in the text demands the first. The third is not a rival but explains why the stela exists. A theory of dangerous kingship should not be built on this text alone.',
      unresolved: ['Whether the sceptre struck the foot or the foot met the sceptre.', 'What “blow” means here.', 'Whether other texts of the Old Kingdom speak of harm from the king’s regalia.'],
      steps: ['Read ORAEC 806 word by word.', 'Search the corpus for the verb ḫsf with parts of the body.', 'Collect other texts in which the king speaks to an official who is ill or hurt.', 'Read Hassan, Allen and Peust, and note what each adds to the words.'],
      decisive: ['A second text in which contact with the king’s things harms someone.'],
      inaccessible: ['Hassan, Excavations at Gîza 1929–1930 (1932).', 'Allen, Reꜥwer’s Accident, in the volume for J. Gwyn Griffiths (1992), pp. 14–20.', 'Peust, Der Vorfall des Rawer (2004): the server in Heidelberg asks for a check that only a person can pass.'],
    },
  ],
  connections: [
    ['name:hassanp', 'published', 'source:rawer', 'attested', 'The corpus cites his report of 1932 as the first edition.', { on: ['rawer'] }],
    ['name:hassanp', 'edited a large part of the Old Kingdom texts in', 'source:dataset', 'attested', 'His editions are cited for 1,640 texts, 1,297 of them from Giza.', { against: 'A citation is not a measure of influence.', on: ['dataset'] }],
    ['name:petriep', 'left out the names of', 'concept:invisible', 'supported', 'He describes how to choose, train and pay workers over a whole chapter. The names in it, Ibrahim and Aly, stand for any worker.', { against: 'In another book he praises Ali Gabri by name.', refs: [['methods', 'Chapter III, pp. 20–40'], ['tenyears', 'p. 13']] }],
    ['name:breastedp', 'set the aim later taken up by', 'concept:corpus', 'inferred', 'He asked for all texts in reliable copies.', { against: 'The corpus rests on the Berlin dictionary, and no direct line from Breasted’s preface was looked for.', claims: ['c04'] }],
    ['name:kamalp', 'is missing from', 'source:dataset', 'attested', 'No bibliography in the corpus gives his name.', { against: 'His catalogues may be cited by title only, and the count looks for the name.', on: ['dataset'], refs: [['egschools', 'abstract']] }],
    ['source:rawer', 'has been used to prove that touching the king was dangerous, a question of', 'concept:evidence', 'disputed', 'The older reading takes the king’s “Be unharmed!” as a protection against his own power.', { against: 'It names no danger.', on: ['rawer/incident'] }],
  ],
  comparisons: [
    {
      title: 'Who is named?', question: 'Which people of Egypt appear in four works of Egyptology?',
      units: [['ten', 'Petrie 1892', 'Ten Years’ Digging'], ['methods', 'Petrie 1904', 'Methods and Aims'], ['weigall', 'Weigall 1911', 'Treasury of Ancient Egypt'], ['corpus', 'The corpus', 'Digital']],
      rows: [
        ['Workers', { ten: ['One helper by name, Ali Gabri. Others as “my men”.', 'attested', { refs: [['tenyears', 'pp. 13, 50–51']] }], methods: ['A chapter on choosing and paying them. Ibrahim and Aly are names for anybody.', 'attested', { refs: [['methods', 'Chapter III, pp. 20–40']] }], weigall: ['“Modern Egyptians” as a key to the ancient ones.', 'attested', { refs: [['treasury', 'pp. 28, 298–299']] }], corpus: ['None.', 'attested', { on: ['dataset'] }] }],
        ['Egyptian scholars', { ten: ['None in the passages read.', 'attested', { refs: [['tenyears', 'pp. 13, 35, 50–51, 125']] }], methods: ['None in the chapter on labour.', 'attested', { refs: [['methods', 'pp. 20–27']] }], weigall: ['Egyptians are told to learn from their own history.', 'attested', { refs: [['treasury', 'p. 21']] }], corpus: ['Selim Hassan, as editor of 1,640 texts.', 'attested', { on: ['dataset'] }] }],
        ['Why someone is named', { ten: ['As a trusted man.', 'inferred', { refs: [['tenyears', 'p. 13']] }], methods: ['Nobody is: workers are a kind of labour.', 'inferred', { refs: [['methods', 'pp. 20–27']] }], weigall: ['Peoples, not persons, are the subject.', 'inferred', { refs: [['treasury', 'pp. 28, 298–299']] }], corpus: ['As author of an edition.', 'inferred', { on: ['dataset'] }] }],
      ],
      reading: 'A name enters the record through trust in 1892 and through print in the corpus. Whoever neither published nor stood close to an author remains unnamed.',
      limits: 'Passages were read and not whole books. Prefaces and lists of thanks may have more names.',
    },
  ],
  gaps: [
    { title: 'Egyptian Egyptologists are missing here', why: 'All older authors quoted in this project are Europeans or Americans. The expansion adds Selim Hassan as the editor of 1,640 texts in the corpus, but still no page of his own prose.', limits: 'This is a gap in the project and not a discovery. Histories of Egyptian Egyptology exist and should be read first.', next: 'Begin with the chapter on Egypt in A History of World Egyptology (2021), with Reid’s Contesting Antiquity in Egypt (2015), and with the two articles on the Egyptian schools of Egyptology (Yehia 2017; Mohamed, Yehia and Abd El-Maksoud 2020), of which only the abstracts were read. Then add works by Ahmed Kamal and Selim Hassan as publications with their own claims.', claims: ['c06', 'c12', 'c14'], concepts: ['invisible', 'national'], state: 'well-established', known: 'Reid 2015 and the chapters in A History of World Egyptology treat it at length.' },
    { title: 'What a corpus inherits from its editions', why: 'For Giza the numbers show that two excavations supply three quarters of the texts. A second count shows that more than a third of all texts name one year of publication only, and that whole sites depend on one editor.', limits: 'The makers of the corpus know this well and may have published on it.', next: 'Take a site with two independent editions, such as Meir with Blackman and Kanawati, and count how many readings differ.', claims: ['c04', 'c05'], concepts: ['corpus', 'evidence'], state: 'partly-studied', known: 'No such count was found in the works read.' },
    { title: 'Workers in the published record', why: 'Petrie has a whole chapter on labour in which no real worker is named, and he names Ali Gabri elsewhere. Wage lists and notebooks may have the names.', limits: 'There is recent research on Egyptian excavation workers, which was not read.', next: 'Compare Petrie’s chapter with his notebooks and pay lists, which are kept in London.', claims: ['c06'], concepts: ['invisible'], state: 'partly-studied', known: 'The subject has its own literature by now.' },
  ],
  certainty: {
    established: ['In the corpus 1,297 texts from Giza cite Selim Hassan and 1,249 cite Junker, and none cites both (count of this project).'],
    disputed: ['Whether the stela of Rawer shows that touching the king’s sceptre was thought dangerous.'],
    unsupported: ['That totals in the corpus show how much was written in a period of Egyptian history.'],
  },
};
