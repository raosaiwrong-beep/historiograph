// Research part of the project on Deir el-Medina: the last scribes, hunger as word and as fact, women who managed grain.
export default {
  questions: [
    ['Did the last scribes of the necropolis open old tombs on the orders of General Piankh?', 'open', 'Two letters of the reign of Ramesses XI are laid out in the first case.'],
    ['Did women of the community manage grain in their own name?', 'partial', 'Letters of the late Twentieth Dynasty show Henuttawi and Hereret doing so. Both have temple titles.'],
  ],
  sources: {
    butehamon: {
      title: 'Letter of Butehamon and the crew to General Piankh', aliases: ['Late Ramesside Letter no. 28'], cat: 'papyrus', siglum: 'pBM EA 10375', language: 'Late Egyptian', script: 'Hieratic', genre: 'Letter', findspot: 'Western Thebes', holding: 'British Museum, London', dynasty: '20', reign: 'Ramesses XI', date: [-1090, -1070, 'End of the Twentieth Dynasty'],
      about: 'The crew answers the orders of the general, who is in Nubia. They quote his orders one by one and say what they have done.',
      from: 'Transliteration and German translation from the corpus (Ingelore Hafemann), compared with the translation and notes of Wente (1967).',
      events: [['wente', 'reread', 1967, 'Translated with notes by Wente', { src: 'wente', at: 'pp. 59–62' }]],
      passages: [{ key: 'tomb', label: 'Verso 9–11, the commission', or: [424, 34, 35, 36], has: 'wn wꜥ s,t',
        en: 'Now see, you have written, saying: “Open a place among the places of the ancestors and guard its seal until I come back,” so he said, our lord. We are carrying out the commissions. We will let you find it in place and prepared, that which we know.',
        com: [['interpretation', '“Place” (s.t) is the usual word for a tomb in the documents of the crew. Wente translates “Uncover a tomb among the foremost tombs”.', 'wente', 'p. 61']],
        cruxes: [
          { kind: 'translation', at: 's.t.pl ḥꜣ.wtj', q: 'Which tombs are meant?', certainty: 'uncertain', options: [
            { text: 'Tombs of the ancestors', by: 'Ingelore Hafemann, in the corpus', why: 'The adjective can mean “former, of earlier times”.' },
            { text: 'The foremost tombs', by: 'Wente (1967)', why: 'The adjective can mean “first in rank”.', src: 'wente', at: 'p. 61' }] },
          { kind: 'interpretation', at: 'mtw=tn zꜣu̯ tꜣy=st ḫtm', q: 'Why should a tomb be opened and then kept sealed?', certainty: 'uncertain', options: [
            { text: 'To take its valuables under control', by: 'Considered here', why: 'The same general asks for gold and silver in another letter.' },
            { text: 'To inspect or restore a burial, or to prepare a place for a new one', by: 'Considered here', why: 'The crew’s ordinary duty was the care of tombs. The guarded seal suits an official act.' }] },
        ] }],
    },
    piankh: {
      title: 'Letter of General Piankh to the scribe Tjaroy', aliases: ['Late Ramesside Letter no. 21'], cat: 'papyrus', siglum: 'pBerlin 10487', language: 'Late Egyptian', script: 'Hieratic', genre: 'Letter', findspot: 'Western Thebes', holding: 'Ägyptisches Museum, Berlin', dynasty: '20', reign: 'Ramesses XI', date: [-1090, -1070, 'End of the Twentieth Dynasty'],
      about: 'The general orders two policemen to be questioned and, if a report is true, drowned at night in secret. He speaks with contempt of Pharaoh and asks for gold.',
      from: 'Transliteration and German translation from the corpus (Ingelore Hafemann), compared with Wente (1967).',
      passages: [{ key: 'pharaoh', label: 'Recto 6 – verso 1', or: [3366, 4, 5, 6, 7], has: 'pr-ꜥꜣ',
        en: 'If they find that it is true, you shall put them in two baskets and they shall be thrown into the water by night, and let nobody in the land know of it. Another matter: As for Pharaoh, life, prosperity, health, how will he reach this land? And of whom is Pharaoh, life, prosperity, health, still the superior? And further: for three full months, though I had a barge sent, you have not had one deben of gold or one deben of silver brought to me.',
        cruxes: [{ kind: 'translation', at: 'pḥ pꜣ tꜣ', q: 'Which land will Pharaoh not reach?', certainty: 'probable', options: [
          { text: 'Nubia, where the general is', by: 'Wente (1967), after Gardiner', why: 'In another letter of the group “this land” is Nubia.', src: 'wente', at: 'p. 54, note g' },
          { text: 'This earth: a slur on the king’s birth', by: 'A rendering that Wente considered and gave up', src: 'wente', at: 'p. 54, note g' }] }] }],
    },
    hereret: {
      title: 'Letter of Hereret about provisions for the workmen', cat: 'papyrus', siglum: 'pTurin CGT 54101', language: 'Late Egyptian', script: 'Hieratic', genre: 'Letter', findspot: 'Western Thebes', holding: 'Museo Egizio, Turin', dynasty: '20', reign: 'Ramesses XI', date: [-1090, -1070, 'End of the Twentieth Dynasty'],
      about: 'The chief of the harem of Amun reproaches a troop commander for not having given the workmen their grain.',
      from: 'Transliteration and German translation from the corpus (Ingelore Hafemann).',
      passages: [{ key: 'order', label: 'Lines 1–6', or: [2244, 0, 1, 2], has: 'Ḥrr,t', en: 'The chief of the harem of Amun-Re, King of the Gods, Hereret, to the troop commander Paseg: What about the men of the great and noble necropolis about whom I sent to you, saying: “Give them provisions,” and you have not given to them? When my letter reaches you, look after the grain about which I wrote to you, and give them provisions from it.', com: [['textual', 'She commands an officer, and she uses the forms of a superior. Her title is religious.']] }],
    },
  },
  names: {
    butehamonp: { kind: 'person', name: 'Butehamon', tr: 'Bw-tḥ-Jmn', about: 'Scribe of the necropolis at the end of the Twentieth Dynasty, son of the scribe Dhutmose, called Tjaroy.', sources: ['butehamon'] },
    piankhp: { kind: 'person', name: 'Piankh', tr: 'Pꜣy-ꜥnḫ', about: 'General, high priest of Amun and viceroy of Kush under Ramesses XI.', sources: ['piankh', 'butehamon'], roles: [{ period: [-1090, -1070, 'Late reign of Ramesses XI'], role: 'General, high priest of Amun and viceroy of Kush', basis: 'textual', on: 'butehamon', src: 'wente', at: 'pp. 59–60' }] },
    hereretp: { kind: 'person', name: 'Hereret', tr: 'Ḥrr.t', about: 'Chief of the harem of Amun, who orders grain to be given to the crew.', sources: ['hereret'] },
  },
  findings: {
    hunger: {
      title: 'Hunger in letters and in literature', question: 'Where do Egyptian writers speak of hunger, and do they mean it?', queries: [['to be hungry; hunger (ḥqr)', [['ḥqr#110540', 'ḥqr#110560']]], ['famine, want (jsp)', ['jsp#31480']], ['to let go hungry (sḥqr)', ['sḥqr#141100']]],
      reading: 'The words are found most often in hymns, teachings and the Book of the Dead, where the good king or the good man lets nobody go hungry. Only four letters of the New Kingdom use them. In one, a maid is dying of hunger in the reign of Ramesses II. In two, Dhutmose asks that grain be brought or soldiers be fed so that people do not go hungry. In the fourth a singer writes that she is “hungry to see you”.',
      limits: 'Neferhotep’s letter to the vizier To does not use the word at all: he says “we are dying”. A search for hunger therefore misses it. The protest journal and the records of the tomb robberies are not in the corpus.',
      known: 'Eyre collects the words for hunger from the records of the crew and argues that ḥqr often means starvation.',
      examples: [['796', 'Reign of Ramesses II: a maid “dying of hunger”.'], ['411', 'Dhutmose: “let them not flee and let them not go hungry”.'], ['471', 'Dhutmose asks for grain so that people do not go hungry.'], ['532', 'A singer is “hungry to see you”.'], ['852', 'Neferhotep: “we are dying”, without the word hunger.']],
      refs: [['eyre', 'pp. 229–231']], on: ['letterto/supplies'], claims: ['c01', 'c02'],
    },
    women: {
      title: 'Women as senders of letters', question: 'Do women appear as senders, and what do they write about?', queries: [],
      reading: 'The corpus has 414 letters, 239 of them from the New Kingdom. At least ten letters of all periods name a woman as sender, and more are addressed to one. Three of the senders, Henuttawi, Hereret and Shedemdua, deal with goods and rations for the necropolis.',
      limits: 'Whether a woman wrote with her own hand or dictated cannot be seen in a transcription. The letters were counted by their titles in the corpus.',
      known: 'Letters by women of this group have been studied, for example in the discussion of literacy. That literature was not read.',
      examples: [['261', 'Henuttawi, about 162½ sacks of emmer.'], ['2244', 'Hereret, to a troop commander.'], ['1531', 'Hereret again, on the same matter.'], ['959', 'Henut-netjeru, from one woman to another.'], ['2459', 'Shedemdua (the name is not certain), about vessels.'], ['1683', 'Irer, to her superior, Twelfth Dynasty.'], ['1782', 'Satnebsekhtu, to her mother, Eleventh Dynasty.'], ['1872', 'A woman of the court, to Sety II.']], on: ['hereret/order'],
    },
  },
  cases: [
    {
      title: 'Did the last scribes open tombs on orders?', question: 'Piankh tells Butehamon to open “a place among the places of the ancestors”. Was the crew that had built the royal tombs now ordered to empty them?',
      background: 'At the end of the Twentieth Dynasty the general Piankh was fighting in Nubia and short of silver and gold. The royal mummies were later found stripped and rewrapped. It is tempting to join these facts. The letters allow a careful reader to see how much of the chain they carry.',
      answers: [
        ['Yes: tombs were opened to pay for the war', 'The administration emptied the royal burials, and Piankh used what they held.', 'Reeves (1984), who calls it likely', { refs: [['reeves', 'pp. 299–301']] }],
        ['One tomb was opened, for a purpose not stated', 'The order concerns a single place, whose seal is to be kept.', 'Close to the wording; Wente adds no explanation', { refs: [['wente', 'p. 61']] }],
        ['It was ordinary work', 'The crew inspected, moved and prepared burials as part of its duty.', 'Considered here'],
      ],
      evidence: [
        { t: 'The order: “Open a place among the places of the ancestors and guard its seal until I come back.”', r: '+++', why: 'It proves that an old tomb was to be opened on orders. It gives no reason.', on: ['butehamon/tomb'], refs: [['wente', 'p. 61']] },
        { t: 'In another letter the general complains that no gold and no silver have been sent for three months.', r: '+==', why: 'He expected precious metal from the scribe of the necropolis. The letter does not say where it should come from.', on: ['piankh/pharaoh'] },
        { t: 'He orders two policemen to be drowned in secret if what they said is true.', r: '+=-', why: 'There was something to hide. What they had said is not told.', on: ['piankh/pharaoh'] },
        { t: 'He asks of whom Pharaoh is still the superior.', r: '+=.', why: 'The king’s authority over his ancestors’ tombs no longer protected them.', on: ['piankh/pharaoh'] },
        { t: 'The crew says that it needs an inspector who knows the place, and that it “does not know where to put its feet”.', r: '==-', why: 'They were looking for a tomb whose place was not generally known. For ordinary work they would hardly need this.', refs: [['wente', 'p. 61']], on: ['butehamon'] },
        { t: 'The seal is to be guarded until the general returns.', r: '-+=', why: 'Robbery needs no seal. An official seizure might.', on: ['butehamon/tomb'] },
        { t: 'In at least five royal tombs, from Tuthmosis III to Sety I, the metal inlays had been taken out of the eyes of the figures.', kind: 'archaeological', r: '+-=', why: 'Reeves calls the removal systematic and counts it among the traces of an official clearing. The tombs do not say in which year it was done, nor for whom.', refs: [['reeves', 'p. 299, with note 42']] },
        { t: 'A weight of one deben was found in the tomb of Tuthmosis IV.', kind: 'archaeological', r: '=.+', why: 'Reeves asks whether it weighed the metal taken from the burial. A weight can have come there in other ways.', refs: [['reeves', 'p. 300, with note 43']] },
        { t: 'Dockets speak of the “restoration” of the burials of Sety I and Ramesses II in years 4 to 7 of the “Renaissance”, before the letter of year 10.', r: '==+', why: 'Officials were moving royal burials before Piankh wrote. The dockets speak of care only. Reeves takes the letter as proof that they do not tell everything.', refs: [['reeves', 'pp. 300–301']] },
        { t: 'The crew’s work did not last into a third reign after the “Renaissance” era.', r: '=.=', why: 'The letters come from the last years of the institution.', claims: ['c16'] },
      ],
      history: [
        [1939, '1939–1967', 'Černý publishes the letters, and Wente translates them.', 'new-evidence', 'The orders can now be read in their sequence.', { refs: [['wente', 'pp. 53–54, 59–62']] }],
        [1984, '1984', 'Reeves concludes that much of what looked like robbery in the Valley of the Kings was the work of the administration.', 'new-method', 'He puts the state of each tomb beside the dockets and the letters. The aim, in his view, was to save the mummies and to put the grave goods “to better economic use”.', { refs: [['reeves', 'pp. 299–302']] }],
        [1984, 'Before 1984', 'Aldred had blamed the plundering on Panehsy, the enemy of Piankh.', 'criticism', 'Reeves turns this round: the general who fought Panehsy is the one who has a tomb opened. Aldred’s essay is known here through Reeves.', { refs: [['reeves', 'p. 301, with note 49']] }],
      ],
      assessment: 'The letter proves an official order to open one old tomb. Reeves’s case for an official clearing of the royal tombs is strong, because it rests on the state of many tombs and not on one letter. That Piankh paid for his war with the proceeds is a further step. Reeves himself writes “it seems likely”. The step joins two things that the letters leave separate: the opening and the demand for gold.',
      unresolved: ['Whether the tomb was royal.', 'What the crew found “prepared”.', 'What the two policemen had said.'],
      steps: ['Read the two letters in full in the corpus: ORAEC 424 and 3366.', 'Mark which sentences quote the general and which are the crew’s own.', 'Look for other requests for metal in the same group of letters.', 'Compare the dates with the dockets on the royal mummies.'],
      decisive: ['A letter or account that names a tomb and the metal taken from it.'],
      inaccessible: ['Jansen-Winkeln’s article on the plundering of the royal tombs (1995) was not available.'],
    },
    {
      title: 'Did the workmen starve?', question: 'Letters and the protest journal speak of hunger and death. Is this a report, or the language in which a demand was made?',
      background: 'The gap between complaint and account runs through this project. The words can now be compared with what is known about amounts and delays.',
      answers: [
        ['They starved', 'The words mean what they say.', 'Breasted, for the late Twentieth Dynasty', { claims: ['c02'] }],
        ['They pressed a claim', 'Delay was normal, and strong words were the means to end it.', 'Close to Erman', { claims: ['c01', 'c03'] }],
        ['Both, at different times', 'A formula under Ramesses III, a fact under Ramesses XI.', 'Follows from Eyre’s evidence', { refs: [['eyre', 'pp. 229–231, 246']] }],
      ],
      evidence: [
        { t: 'Neferhotep writes “we are dying” and names a shortage of one and a half khar of grain.', r: '-+=', why: 'One and a half khar is the monthly barley of one man. The emmer, the larger part of the ration, is not mentioned as missing.', refs: [['eyre', 'pp. 203, 209']], on: ['letterto/supplies'] },
        { t: 'Eyre calls the letter a “model” letter.', kind: 'interpretation', r: '-+=', why: 'If so, its words were meant to be imitated.', refs: [['eyre', 'p. 209']] },
        { t: 'On the day of the first recorded walk-out the men said: “We are hungry, since 18 days have dawned this month.”', r: '=+=', why: 'They count the days of delay. Hunger is the ground of a claim.', refs: [['eyre', 'p. 246']], on: ['strike'] },
        { t: 'In the records of the tomb robberies a woman says that she sat starving under the sycamores.', r: '+-+', why: 'She speaks in court of what happened to her, and others there speak of “the year of the hyenas, when one starved”. Eyre takes this as real shortage.', refs: [['eyre', 'pp. 229–231']] },
        { t: 'Hereret complains to an officer that the workmen’s provisions were not given out, although the grain was there.', r: '=++', why: 'The problem was distribution. Even at the end of the dynasty grain could be found by asking.', on: ['hereret/order'] },
        { t: 'The word for hunger is rare in letters and common in praise and teaching.', r: '=+=', why: 'Everyone knew that the good ruler lets nobody go hungry. To say “we are hungry” reminded officials of that.', find: ['hunger'] },
      ],
      history: [
        [1885, '1885', 'Erman describes late payment as normal and the protests as lively.', 'framing', 'He writes a picture of daily life.', { claims: ['c01', 'c03'] }],
        [1905, '1905', 'Breasted explains hunger by the wealth of the temples.', 'framing', 'He writes the history of a decline.', { claims: ['c02'] }],
        [1980, '1980', 'Eyre reckons the arrears from the accounts and separates periods.', 'new-method', 'Rations are added up month by month.', { refs: [['eyre', 'pp. 193–210, 229–231, 244–246']] }],
      ],
      assessment: 'The third answer fits best. Under Ramesses III the men speak of hunger while they count days and sacks. Under Ramesses IX to XI witnesses speak of starvation outside any claim for pay. One word covers both, so each text has to be read by its situation.',
      unresolved: ['How much food the families had beside the rations.', 'Whether the letter to the vizier To was ever sent.'],
      steps: ['Read the letter to To and mark amounts and phrases.', 'Compare the monthly rations: 4 khar of emmer and 1½ of barley for a workman.', 'Collect delivery records for the months before a complaint.', 'Search the corpus for “dying” as well as “hungry”.'],
      decisive: ['A dated delivery account for the month of Neferhotep’s letter.'],
      inaccessible: ['Janssen’s Commodity Prices from the Ramessid Period (1975) and his studies of the grain accounts were not available.'],
    },
  ],
  connections: [
    ['name:piankhp', 'ordered the opening of a tomb through', 'name:butehamonp', 'attested', 'The crew quotes the order word for word.', { against: 'Only one tomb is spoken of, and no purpose is given.', on: ['butehamon/tomb'], refs: [['wente', 'p. 61']] }],
    ['name:piankhp', 'paid for his war with metal from the tombs that had been built by the men of', 'name:placeoftruth', 'inferred', 'He asks for gold and silver and has a tomb opened, and the royal tombs were cleared of metal in these decades. Reeves calls it likely.', { against: 'No letter connects the two, and the clearing went on long after his death.', on: ['piankh/pharaoh', 'butehamon/tomb'], refs: [['reeves', 'pp. 300–301']] }],
    ['name:hereretp', 'secured rations for', 'name:village', 'supported', 'She orders an officer to give grain to the men of the necropolis.', { against: 'The letter speaks of the men of the necropolis. It does not say where they lived at that time.', on: ['hereret/order'] }],
    ['source:letterto', 'uses the language of hunger known from', 'source:strike', 'supported', 'Both tell officials that people cannot live without what is owed to them.', { against: 'The letter says “dying”, the journal “hungry”.', on: ['letterto/supplies'], refs: [['eyre', 'pp. 209, 246']] }],
    ['name:butehamonp', 'belonged to the last generation that served', 'name:placeoftruth', 'supported', 'He signs with the two foremen for the whole crew.', { on: ['butehamon'], refs: [['wente', 'pp. 59–60']], claims: ['c16'] }],
    ['source:will', 'shows a woman acting as in', 'source:hereret', 'inferred', 'Both women dispose of goods in their own name.', { against: 'Naunakhte disposes of her property, Hereret of public grain by virtue of her office.', on: ['hereret/order'], refs: [['theodorides', 'p. 41']] }],
  ],
  comparisons: [
    {
      title: 'Three complaints about grain', question: 'What do people say when grain is missing, and to whom?',
      units: [['to', 'Neferhotep to the vizier', 'Ramesses III'], ['strike', 'The protest', 'Ramesses III, year 29'], ['hen', 'Hereret to an officer', 'Ramesses XI']],
      rows: [
        ['Who speaks', { to: ['A scribe, politely.', 'attested', { on: ['letterto/supplies'] }], strike: ['The crew together.', 'attested', { refs: [['eyre', 'p. 246']] }], hen: ['A superior, with a reproach.', 'attested', { on: ['hereret/order'] }] }],
        ['What is said to be missing', { to: ['Goods from treasury, granary and storehouse; 1½ khar taken.', 'attested', { on: ['letterto/supplies'] }], strike: ['The month’s rations, after 18 days.', 'attested', { refs: [['eyre', 'p. 246']] }], hen: ['Provisions already ordered.', 'attested', { on: ['hereret/order'] }] }],
        ['Words for need', { to: ['“We are dying.”', 'attested', { on: ['letterto/supplies'] }], strike: ['“We are hungry.”', 'attested', { refs: [['eyre', 'p. 246']] }], hen: ['None.', 'attested', { on: ['hereret/order'] }] }],
      ],
      reading: 'The strongest words are used by those with the least power to command. Hereret, who can give an order, needs no word for hunger.',
      limits: 'Three texts. The protest journal is known here through Eyre.',
    },
  ],
  gaps: [
    { title: 'Hunger in letters and grain in accounts', why: 'Neferhotep’s letter and the protest journal speak of need in the same reign. Eyre has set the arrears beside the protests. The letter to the vizier has a sum in it that can be compared with the ration of one man.', limits: 'The accounts of deliveries were not consulted directly. Janssen and others have worked on them.', next: 'Collect the dated delivery accounts of the reign of Ramesses III, and mark the months for which a complaint survives.', claims: ['c01', 'c02', 'c03'], concepts: ['rations'], state: 'partly-studied', known: 'Eyre 1980, pp. 193–210 and 244–246.' },
    { title: 'Amounts announced and received in the late letters', why: 'Henuttawi’s letter names both amounts, the measure and the excuse. Others of the group name sacks as well.', limits: 'Few letters have all the figures. The project on mathematics recomputes hers.', next: 'List every letter of the reign of Ramesses XI with khar and note who measured, who carried and who received.', claims: ['c01'], concepts: ['rations', 'writing'], state: 'promising', known: 'The letters are well edited. A comparison of the figures was not found in the works read.' },
    { title: 'That women of the community wrote or sent letters', why: 'The corpus shows at least ten letters with women as senders.', limits: 'The fact is not new.', next: 'Ask what they had authority over: grain, vessels, land, people.', claims: ['c11'], concepts: ['household'], state: 'well-established', known: 'See the letters of Henuttawi and others in Wente 1967.' },
  ],
  certainty: {
    established: ['General Piankh ordered the crew to open a tomb “among the places of the ancestors” and to keep its seal (pBM EA 10375, verso 9–11; Wente 1967, p. 61).'],
    disputed: ['Whether “we are dying” in the letter to the vizier To reports starvation. Eyre (1980, p. 209) calls it a model letter.'],
    unsupported: ['That this order proves a policy of paying for the war with the contents of the royal tombs. The letters give no reason and do not name the tomb.'],
  },
};
