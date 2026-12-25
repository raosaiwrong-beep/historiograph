// Third case of the project on writing: the signs from Serabit el-Khadim and the alphabet.
const E = 'Egyptology';
export default {
  claims: [
    { id: 'c20', src: 'sinai', at: 'Chapter IX', q: 'I am disposed to see in this one of the many alphabets which were in use in the Mediterranean lands long before the fixed alphabet selected by the Phoenicians.', say: 'The unknown writing of Serabit el-Khadim is an old Mediterranean alphabet and does not come from hieroglyphs.', t: 'historical', k: ['script', 'phonetic'], disc: E, conf: 'moderate', on: ['serabit'] },
    { id: 'c21', src: 'wimmer', q: 'The cultural contact between Canaanite and Egyptian hieratic scribes in Late Bronze Age southern Canaan promoted the consolidation and refinement of the Early Alphabet, which had hitherto been mainly modeled after hieroglyphic sign shapes.', say: 'The alphabet began with hieroglyphic shapes. Contact with writers of hieratic changed it later, from the fifteenth century on.', t: 'historical', k: ['script'], disc: E, conf: 'moderate' },
    { id: 'c22', src: 'haring2023', q: 'in the ancient world hieroglyphs appealed to a wide readership', say: 'Not only trained scribes used hieroglyphs. Workmen and speakers of other languages adapted them for their own ends.', t: 'interpretive', k: ['script', 'iconic'], disc: E, conf: 'moderate' },
  ],
  relations: [
    ['c18', 'c20', 'extends', 'In 1912 Petrie widens the idea from the find in Sinai to all western alphabets.'],
    ['c21', 'c20', 'contradicts', 'The first shapes cannot be modelled on hieroglyphs and also be independent of them.'],
    ['c21', 'c22', 'similar', 'Both let people outside the Egyptian schools make something new from Egyptian signs.'],
  ],
  names: {
    serabitplace: { kind: 'place', name: 'Serabit el-Khadim', about: 'Turquoise mines in Sinai with a temple of Hathor. Petrie found the first inscriptions in the unknown writing here in 1905.', sources: ['serabit'] },
  },
  sources: {
    serabit: {
      title: 'Inscriptions in the unknown writing from Serabit el-Khadim', aliases: ['Proto-Sinaitic inscriptions', 'Early Alphabetic inscriptions from Sinai'], cat: 'object', evidence: ['textual', 'archaeological'], script: 'Early Alphabetic', findspot: 'Serabit el-Khadim, Sinai', date: [-1850, -1450, 'Disputed: end of the Twelfth Dynasty or reign of Thutmose III'],
      about: 'Tablets cut at a mine, two squatting figures and a small sphinx. In 1916 Gardiner counted eleven inscriptions with about 150 signs of at most 32 kinds.', from: 'Described from Petrie (1906) and Gardiner (1916). The signs themselves are not reproduced.',
      events: [['dig', 'found', 1905, 'Found by the expedition of the Egypt Exploration Fund under Petrie', { src: 'sinaialphabet', at: 'p. 12' }], ['read', 'reread', 1916, 'Gardiner compares the signs with the names of the Semitic letters', { src: 'sinaialphabet', at: 'pp. 13–16' }]],
      passages: [{ key: 'sphinx', label: 'The sphinx, no. 345', tr: [{ src: 'sinai', at: 'p. 129', q: 'On the shoulder is a square containing a dedication to Hathor', credit: 'W. M. Flinders Petrie, 1906' }],
        com: [['textual', 'The sphinx has a line of Egyptian for Hathor and signs of the unknown writing on its base. In those signs Gardiner recognised the word that he read Ba‘alat.', 'sinaialphabet', 'pp. 12 and 15'], ['archaeological', 'A name between the paws was read as Snofru by Petrie. Gardiner calls the original illegible.', 'sinaialphabet', 'p. 13, note 2']],
        cruxes: [{ kind: 'reading', at: 'the repeated word', q: 'Do the four repeated signs spell Ba‘alat, “the Lady”?', certainty: 'probable', options: [
          { text: 'Yes: b, ‘, l, t', by: 'Gardiner (1916)', why: 'House, eye, l and cross give a Semitic title that fits the goddess of the place. It recurs five or six times.', src: 'sinaialphabet', at: 'pp. 14–15' },
          { text: 'It cannot be shown', by: 'Gardiner himself, in the same paragraph', why: 'No other word could be read, and so nothing checks the values. He calls it an unverifiable hypothesis.', src: 'sinaialphabet', at: 'p. 15' }] }] }],
    },
  },
  findings: {
    sinaicover: {
      title: 'What the corpus knows of Sinai', question: 'Can the corpus show who wrote at Serabit el-Khadim?', weight: 'negative', queries: [],
      table: { columns: ['Entries', 'Date'], rows: [{ label: 'Wadi Maghara', cells: ['26', 'Third to Sixth Dynasty'] }, { label: 'Serabit el-Khadim', cells: ['2', 'Ramesses I (one stela in two parts)'], oraec: '2088' }, { label: 'Stelae of Amenemhat III that name Semites', cells: ['0', '–'] }], method: 'Entries of the corpus whose find place is in Sinai, sorted by the place and reign that the corpus records. ORAEC 376, 397, 463, 1343, 1424, 1739, 1940, 2018, 2521, 2777, 2930, 3126, 3127, 3136, 4060, 4063, 4064, 4066, 4067, 4103, 5695, 5698, 5702, 5734, 5735 and 5751 come from Wadi Maghara, 2088 and 4117 from Serabit el-Khadim.' },
      how: { steps: ['List all entries with a find place in Sinai.', 'Sort them by valley and reign.', 'Look for the stelae that Gardiner cites for the Semites in the expeditions.'], set: [['Places', 'Wadi Maghara, Serabit el-Khadim']], covers: '28 entries.' },
      reading: 'No. The corpus has one valley in the Old Kingdom and one stela of the Nineteenth Dynasty. The Twelfth and Eighteenth Dynasties, between which the date of the writing is disputed, are missing at this place.',
      limits: 'The finding describes the corpus. The inscriptions exist and were published by Gardiner and Peet.', known: 'Gardiner (1916, pp. 13–14) cites seven stelae.', examples: [['2088', 'The stela of Ramesses I.'], ['1424', 'Djoser in the Wadi Maghara.']], on: ['serabit'],
    },
  },
  cases: [{
    title: 'Did the alphabet come from hieroglyphs?', question: 'At the turquoise mines of Sinai stand short inscriptions in an unknown writing. Are they the step from Egyptian signs to the Semitic alphabet?',
    background: 'Petrie found them in 1905 and took them for one of many old alphabets of the Mediterranean. Ten years later Gardiner compared the pictures with the names of the Semitic letters: ox, house, water, eye, head, cross. His reading is the base of most later work. Date and authors are still debated.',
    answers: [
      ['Yes: Egyptian pictures with Semitic sounds', 'Speakers of a Semitic language took over hieroglyphs as pictures and gave each the first sound of their own word for it.', 'Gardiner (1916). Wimmer (2024) for the shapes', { refs: [['sinaialphabet', 'pp. 14–16']], claims: ['c21'] }],
      ['No: an old linear alphabet that borrowed a few pictures', 'The writing goes back to marks used around the Mediterranean since prehistory.', 'Petrie (1906, 1912)', { claims: ['c20', 'c18'] }],
      ['The idea came from Egypt and the signs were mostly new', 'The authors knew that signs can stand for sounds, and drew what they needed.', 'Considered here, from the signs without a parallel', { refs: [['sinaialphabet', 'p. 16']] }],
    ],
    evidence: [
      { t: 'Six pictures match the meaning of a Semitic letter name: ox, house, water, eye, head and cross.', r: '+-=', why: 'Six of seventeen names that can be understood fit well. Marks without meaning would give no such agreement.', refs: [['sinaialphabet', 'p. 16']] },
      { t: 'Four signs that recur five or six times give Ba‘alat, “the Lady”, at a temple of Hathor.', r: '+-+', why: 'The values come from the letter names, and the result makes sense at the place. No second word confirmed them in 1916.', refs: [['sinaialphabet', 'pp. 14–15']], on: ['serabit/sphinx'] },
      { t: 'Several signs resemble neither a hieroglyph nor a later letter.', r: '-=+', why: 'Gardiner enters this on the debit side himself.', refs: [['sinaialphabet', 'p. 16']] },
      { t: 'There are at most 32 kinds of signs among about 150.', r: '+++', why: 'So few signs point to an alphabet. All three answers accept it.', refs: [['sinaialphabet', 'p. 16']] },
      { t: 'Marks like letters occur on Egyptian pottery long before hieroglyphs.', kind: 'archaeological', r: '=+=', why: 'They are old enough. That they stood for sounds has not been shown, and simple shapes recur everywhere.', claims: ['c08', 'c18'], on: ['potmarks'] },
      { t: 'Semites from Retjenu are named in the expeditions of Amenemhat III.', r: '+-+', why: 'People who spoke a Semitic language and saw hieroglyphs daily were at the place. Petrie’s date about 1500 needs them in the Eighteenth Dynasty, where Parker finds hardly any evidence of them.', refs: [['sinaialphabet', 'pp. 13–14'], ['parkersinai', 'Abstract']] },
      { t: 'At Lachish hieratic and alphabetic writing meet in the fifteenth century.', kind: 'archaeological', r: '+.=', why: 'This contact came after the first shapes. It bears on their later history.', claims: ['c21'] },
    ],
    history: [
      [1906, '1906', 'Petrie dates the inscriptions to about 1500 and sees an alphabet independent of hieroglyphs.', 'new-evidence', 'The same signs recur in the same order. The date rests on a potsherd, a doorway and the kind of stone.', { claims: ['c20'], refs: [['sinai', 'pp. 130–131']] }],
      [1916, '1916', 'Gardiner derives the signs from hieroglyphs through the names of the letters.', 'rereading', 'He thinks the end of the Twelfth Dynasty more probable, and says that the reasons do “not amount to very much”.', { refs: [['sinaialphabet', 'pp. 13–16']] }],
      [2024, '2024', 'Wimmer adds hieratic as a later influence.', 'new-evidence', 'Two inscriptions from Lachish belong to the fifteenth century.', { claims: ['c21'] }],
      [2026, '2026', 'Hope Parker rejects the dates in the New Kingdom.', 'criticism', 'Two sherds from the mine carried the late date. Evidence for Semitic speakers in New Kingdom expeditions is called “vanishingly thin”.', { refs: [['parkersinai', 'Abstract']] }],
    ],
    assessment: 'The match of six pictures with six letter names is hard to explain by chance and is not explained at all by Petrie’s old marks. Together with the word for the Lady at a temple of Hathor it makes the Egyptian origin the best answer. It remains an inference: the values were taken from the letter names, and in 1916 no text was long enough to test them. The third answer keeps some truth, because a number of signs have no hieroglyph behind them. As for the date, the arguments for the Middle Kingdom are the better ones among those read here, and the latest study was seen in the abstract only.',
    unresolved: ['What the signs without a parallel are.', 'Whether the inventors could read Egyptian or only looked at it.', 'How the writing got from Sinai to Canaan, or whether it came from there.'],
    steps: ['Draw the six pictures and write beside each the Egyptian and the Semitic word for it.', 'Read Gardiner’s pages 13 to 16 and mark each place where he limits his own claim.', 'Compare Petrie’s three reasons for his date with Gardiner’s three.'],
    decisive: ['A text in the unknown writing long enough to test the values.', 'An inscription from a dated layer older than the late Twelfth Dynasty.'],
    inaccessible: ['Hope Parker’s articles were read only in an abstract. Works of Sass, Hamilton and Goldwasser were not available.', 'Haring (2023) and Wimmer (2024) were read in the abstract.', 'The inscriptions were not checked on photographs.'],
  }],
  foundations: {
    lettersnames: { kind: 'assumption', title: 'The letter names are as old as the letters', says: 'Names such as “ox” and “house” belonged to the signs when they were invented.', standing: 'inferred', refs: [['sinaialphabet', 'pp. 14–16']], else: ['The names were given later, after what the letters looked like.'], wrong: 'The six matches say nothing about the origin, and the reading Ba‘alat loses its base.' },
    serabitdate: { kind: 'dating', title: 'The date of the Sinai inscriptions', says: 'They belong to the end of the Twelfth Dynasty.', standing: 'disputed', refs: [['sinaialphabet', 'pp. 13–14'], ['parkersinai', 'Abstract']], else: [['They belong to the time of Thutmose III.', [['sinai', 'p. 131']]]], wrong: 'The Semites on the stelae of Amenemhat III cannot be their authors.' },
  },
  rests: { 3: { 1: ['lettersnames'], 2: ['lettersnames'], 6: ['serabitdate'] } },
  arguments: {
    3: [
      { steps: [
        ['Six signs show what six Semitic letter names mean.', 'supported', [], { ev: [1], rests: ['lettersnames'] }],
        ['The same signs are common hieroglyphs.', 'supported', [], { refs: [['sinaialphabet', 'p. 14']] }],
        ['Semitic speakers were at the mines with Egyptians.', 'supported', [], { ev: [6], rests: ['serabitdate'] }],
        ['Read with these values, a repeated word gives the title of the goddess.', 'supported', [], { ev: [2] }],
        ['The signs were taken from hieroglyphs and given Semitic sounds.', 'probable', [1, 2, 3, 4]],
      ],
        against: [[4, 'One word is a small test, and its discoverer called it unverifiable.', 'It fits the place, and the word recurs.', { refs: [['sinaialphabet', 'p. 15']] }], [2, 'An ox head or an eye can be drawn by anyone.', undefined, { claims: ['c20'] }]],
        weak: ['A number of signs remain without explanation.'] },
      { steps: [
        ['Marks like letters are much older than the alphabet.', 'supported', [], { ev: [5] }],
        ['Most signs at Serabit are not hieroglyphs.', 'disputed', [], { refs: [['sinai', 'p. 130'], ['sinaialphabet', 'p. 14']] }],
        ['The alphabet grew from the old marks.', 'leap', [1, 2]],
      ],
        against: [[1, 'No mark on a pot has been shown to stand for a sound.', undefined, { refs: [['stauder', 'pp. 142–144']] }], [3, 'It leaves the agreement of pictures and letter names to chance.', undefined, { ev: [1], refs: [['sinaialphabet', 'p. 16']] }]],
        weak: ['Simple shapes recur in all mark systems, so likeness proves little.'] },
      { steps: [
        ['Several signs have no hieroglyph as a model.', 'supported', [], { ev: [3] }],
        ['The number of signs is that of an alphabet.', 'supported', [], { ev: [4] }],
        ['The authors borrowed the idea and drew freely.', 'possible', [1, 2]],
      ],
        against: [[3, 'Some signs do have a clear model, and the pictures were not chosen freely.', 'Both can be true of different signs.', { refs: [['sinaialphabet', 'p. 14']] }]],
        weak: ['A borrowed idea leaves no trace that could be tested.'] },
    ],
  },
  gaps: [{ title: 'The unexplained signs of Serabit el-Khadim', why: 'The debate turns on the six signs that fit. Those that do not fit are mentioned and set aside.', limits: 'Later sign lists were not available.', next: 'Make a table of all signs with every proposed model since 1916, and count how many have only one.', claims: ['c20', 'c21'], concepts: ['script', 'iconic'], state: 'partly-studied', known: 'Gardiner (1916, p. 16) admits a number of such signs. Specialist works by Sass and Hamilton were not read.' }],
  connections: [
    ['source:serabit', 'took its first signs from', 'concept:script', 'inferred', 'Six pictures agree with Semitic letter names and with common hieroglyphs.', { against: 'Several other signs have no model, and Petrie saw an independent writing.', refs: [['sinaialphabet', 'pp. 14–16']], claims: ['c20'] }],
    ['source:serabit', 'descends from the same stock of marks as', 'source:potmarks', 'disputed', 'Petrie compared the shapes.', { against: 'Pot marks are not known to stand for sounds.', claims: ['c18', 'c20'], refs: [['stauder', 'pp. 142–144']] }],
  ],
  certainty: {
    established: ['Inscriptions in a writing of about thirty signs, not Egyptian, were found at Serabit el-Khadim (Petrie 1906, pp. 129–132; Gardiner 1916, p. 16).'],
    accepted: ['The first alphabet took shapes from Egyptian hieroglyphs (Gardiner 1916; Wimmer 2024, abstract).'],
    disputed: ['Whether the inscriptions belong to the Middle Kingdom (Gardiner 1916, pp. 13–14; Parker 2026, abstract) or to about 1500 (Petrie 1906, p. 131).'],
    unsupported: ['That the alphabet grew out of prehistoric pot marks (Petrie 1912).'],
  },
};
