// Research part of the project on mathematics: accounts and letters beside the school problems.
export default {
  questions: [
    ['Do the sums in real letters and accounts come out right?', 'partial', 'Three letters are recomputed here figure by figure. See the case “Did the boatmen steal the grain?”.'],
    ['Were the building problems of Papyrus Anastasi I meant to be solved?', 'open', 'Gardiner thought all the data were there, and that a modern builder could hardly do it.'],
  ],
  sources: {
    anastasi: {
      title: 'Papyrus Anastasi I, the satirical letter of Hori', aliases: ['Satirical Letter'], cat: 'papyrus', siglum: 'pBM EA 10247', language: 'Late Egyptian', script: 'Hieratic', genre: 'Literary letter', findspot: 'Not recorded', holding: 'British Museum, London', dynasty: '19', reign: 'Sety II or Siptah and Tausret (this copy)', date: [-1200, -1186, 'End of the Nineteenth Dynasty (this copy)'],
      about: 'The scribe Hori mocks a colleague by setting him tasks: rations for troops, a building ramp, an obelisk, a colossal statue. Parts of the letter are known from many ostraca, so it was copied in training. No answer to any of the tasks is given.',
      from: 'Transliteration and German translation from the corpus (Peter Dils), with Gardiner’s study of 1911. Fischer-Elfert’s edition of all copies (1983, second edition 1992) and his commentary (1986) are named by the corpus and could not be read.',
      events: [['facsimile', 'published', 1842, 'Facsimile published by the British Museum', { note: 'Known from the bibliography of the corpus.' }], ['gardiner', 'reread', 1911, 'Gardiner edits the text and studies its three technical problems', { src: 'hieratictexts', at: 'pp. 31*–34*' }], ['fischer', 'reread', 1983, 'Fischer-Elfert publishes all copies side by side', { note: 'Known from the bibliography of the corpus; not read.' }]],
      passages: [
        { key: 'ramp', label: 'Columns 14.2–14.8, the ramp', or: [9, 252, 253, 254, 260, 261, 262, 263], has: 'mḥ 730',
          en: 'A ramp has been planned(?), 730 cubits long and 55 cubits wide, of 120 compartments filled (or: laid) with reeds and beams, with a height of 60 cubits at its top; its middle is 30 cubits; with a batter(?) of 15 cubits; its base(?) is 5 cubits. Its need of bricks was asked of the general. The scribes are all assembled, for want of one among them who knows. […] Do not let it be said of you that there is something you do not know. Answer us its need of bricks! See, its measures lie before you: each of its compartments is 30 cubits (long) and 7 cubits wide.',
          com: [
            ['textual', '“Compartments” (rꜣ-gꜣ-tj.pl) is written in the group writing used for foreign words. Borchardt took them for hollow boxes of brick to be filled with sand, and Gardiner followed him.', 'hieratictexts', 'p. 31*'],
            ['archaeological', 'A ramp of about the Nineteenth Dynasty south of the mortuary temple of Khafre has such compartments. Hölscher measured them at about 3.5 m, close to 7 cubits.', 'hieratictexts', 'p. 31* with note 1'],
            ['interpretation', 'The slope would be about 8.2 in 100. Borchardt found 7.75 in 100 for the ramp of Niuserre.', 'hieratictexts', 'p. 31*, note 3'],
          ],
          cruxes: [
            { kind: 'interpretation', at: 'n 120 n rꜣ-gꜣ-tj.pl', q: 'How can 120 compartments, each 7 cubits wide, fit into 730 cubits?', certainty: 'uncertain', note: 'The Turin copy (pTurin, ORAEC 299) garbles the lengths, but gives the same 30 and 7 cubits. So does an ostracon from Deir el-Medina (oDeM 1012, ORAEC 757).', options: [
              { text: 'They cannot: the 7 is wrong', by: 'Gardiner (1911)', why: 'Side by side along the ramp, 120 compartments of 7 cubits need 840 cubits. He calls the figure impossible.', src: 'hieratictexts', at: 'p. 31*' },
              { text: 'They stood five abreast in 24 rows', by: 'Calculation made for this project', why: 'If each compartment lay with its 30 cubits along the ramp, 24 rows take 720 of the 730 cubits and five abreast take 35 of the 55. That gives exactly 120. But the 25 cross walls would share only 10 cubits, less than half a cubit each, which is hardly possible under a height of 60 cubits. The idea has not been found in the works read; it may have been proposed before.' },
            ] },
            { kind: 'translation', at: 'ḥr.j-jb=f n mḥ 30', q: 'What is 30 cubits: the height half way up, or an inner space?', certainty: 'uncertain', options: [
              { text: 'The height at the middle of the ramp', by: 'Gardiner (1911)', why: 'It is exactly half of 60, as an even slope requires.', src: 'hieratictexts', at: 'p. 32*' },
              { text: 'A measure of the interior', by: 'Borchardt, as reported by Gardiner', src: 'hieratictexts', at: 'p. 32*' }] },
          ] },
        { key: 'troops', label: 'Columns 17.4–17.5, the troops', or: [9, 308, 309], has: 'dmḏ 5000',
          en: 'The troops of the army before you amount to: 1900; Sherden 520; Qeheq 1600; Meshwesh (figure missing); Nubians 880. Total: 5000 in all, not counting their officers.',
          com: [['textual', 'The transliteration reads 520 for the Sherden; the German translation of the same corpus has 620. With 520, the figures that are preserved add up to 4900, and 100 Meshwesh make the total right. With 620 there would be no Meshwesh left. The papyrus itself was not checked for this project.']] },
      ],
    },
    heqanakht: {
      title: 'Letters II and III of Heqanakht', aliases: ['Hekanakhte Papers'], cat: 'papyrus', siglum: 'MMA 22.3.517 (II)', language: 'Middle Egyptian', script: 'Hieratic', genre: 'Letter with account', findspot: 'Deir el-Bahari', holding: 'Metropolitan Museum of Art, New York', dynasty: 'Late 11th', date: [-2010, -1960, 'Late Eleventh Dynasty, as the corpus dates it'],
      about: 'A landowner away from home writes to his household about rations, seed and debts in grain. The second letter lists what each person is to receive in a time of low Nile floods.',
      from: 'Transliteration and German translation from the corpus (Ingelore Hafemann). The editions by James (1962) and Allen (2002), which the corpus names, could not be read. Whatever they say about the total below is therefore not reported here.',
      passages: [
        { key: 'rations', label: 'Letter II, recto 7–23, the list of rations', or: [150, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24], has: 'dmḏ r 70+9+1/2',
          en: 'List of the income of the household: Ipi and her maidservant, 8. Hetepet and her maidservant, 8. Heti’s son Nakht with his dependants, 8. Mersu and his dependants, 8. Sahathor, 8. Sanebnut, 7. Anpu, 4. Snofru, 4. Sa-inut, 4. Mai’s daughter Hetepet, 5. Nofret, 3½. Satweret(?), 2. Total: 79½.',
          com: [['textual', 'The entries add up to 69½, ten less than the total. No line of the list is marked as damaged in the corpus.'], ['textual', 'The unit is not written. The corpus supplies hekat.']],
          cruxes: [{ kind: 'reading', at: 'dmḏ r 70+9+1/2', q: 'Why is the total ten too high?', certainty: 'uncertain', options: [
            { text: 'The writer added wrongly, or wrote one sign for ten too many', by: 'Explanation considered here', why: 'The difference is exactly one sign. The other totals of the same letters that can be checked are right.' },
            { text: 'A figure or a line has been misread or lost', by: 'Explanation considered here', why: 'Only the photographs can show it. Several entries stand as 8 where others have 4 or 5.' }] }] },
        { key: 'emmer', label: 'Letter III, recto 6–7, emmer to be collected', or: [916, 9, 10], has: 'dmḏ 38',
          en: 'See, there are 15 (sacks of) emmer in Hut-haa with Neneksu, and 13 and 5(?) of Lower Egyptian barley with Ipi the younger in the Island of Sobek. What is in Sepat-maat with Neher’s son Ipi is 20 (sacks of) emmer, and with his brother Desher 3. Total: 38, and 13 and 5(?).',
          com: [['textual', 'Here the total is right: 15 + 20 + 3 = 38, with the barley carried over unchanged.']] },
      ],
    },
    henuttawi: {
      title: 'Letter of Henuttawi about short grain', aliases: ['Late Ramesside Letter no. 37'], cat: 'papyrus', siglum: 'pGeneva D 191', language: 'Late Egyptian', script: 'Hieratic', genre: 'Letter', findspot: 'Western Thebes, probably', holding: 'Musée d’art et d’histoire, Geneva', dynasty: '20', reign: 'Ramesses XI', date: [-1090, -1070, 'End of the Twentieth Dynasty'],
      about: 'The chantress of Amun Henuttawi reports to the necropolis scribe Nesamenope, whom the corpus calls her husband, how she received two deliveries of grain and found both short. She checked the measure and questioned the men.',
      from: 'Transliteration and German translation from the corpus (Ingelore Hafemann), compared with the English translation and notes of Wente (1967, pp. 71–74).',
      events: [['wente', 'reread', 1967, 'Translated with notes by Wente', { src: 'wente', at: 'pp. 71–74' }]],
      passages: [
        { key: 'first', label: 'Recto 5–12, the first delivery', or: [261, 3, 5, 6, 7, 8], has: 'ẖꜣr 146.75',
          en: 'As for your speaking of the matter of these 162½ sacks, of which you said: “Let the scribe Pentahunakht hurry and receive them together with the chiefs; and they are not to draw them out with a large oipe,” so you said. […] He had them come and bring an oipe that was larger by one hin than the oipe of the granary. I went out myself and had the grain received while I was there. It made 146¾ sacks in this oipe. This young man of the necropolis and the fisherman said: “150 sacks is what we measured for ourselves with the oipe of the granary of Amun,” so they said.',
          com: [
            ['textual', 'The transcription gives the fractions as decimals: 162.5, 146.75, 72.5 and 2.5.'],
            ['interpretation', 'Griffith gives 40 hin for the quadruple hekat, later called oipe, and 160 hin for the sack.', 'kahunpap', 'p. 97'],
            ['interpretation', 'Calculation made for this project: an oipe of 41 hin turns 150 sacks into 146⅓. Henuttawi counted 146¾. The men’s figure and hers agree to within half a sack.'],
          ] },
        { key: 'second', label: 'Recto 12–16, the second delivery', or: [261, 10, 11, 12, 13, 14], has: 'ẖꜣr 72.5',
          en: 'You wrote to me: “Receive the 80 sacks of grain from the transport boat of the fisherman Itinefer,” so you wrote. I went out to receive them, and I found 72½ sacks of grain with him. I said to him: “What are these 72½ sacks of grain?” so I said to him, “for 80 sacks are named in his letter.” The men said: “The three full measurings(?) are what we measured out for ourselves, each having 2½ sacks; that makes 72½ sacks of grain,” so they said. I kept silent again and thought: until you return, Amun United-with-Eternity will do every bad thing to me.',
          cruxes: [{ kind: 'translation', at: 'mḥ-3 zp-2', q: 'What are the “three” of which the men speak?', certainty: 'probable', note: 'The arithmetic decides for Wente: 80 − 3 × 2½ = 72½ exactly. The rendering “third measuring” leaves 2½ without a use.', options: [
            { text: 'Three completely full sacks, which the men kept', by: 'Wente (1967)', why: 'Each held 2½ khar, “(thus) making (i.e., leaving) 72½”.', src: 'wente', at: 'p. 72' },
            { text: 'The third measuring', by: 'Ingelore Hafemann, in the corpus', why: 'mḥ-3 can be read as the ordinal number “third”.' }] }] },
      ],
    },
  },
  names: {
    hori: { kind: 'person', name: 'Hori, writer of the satirical letter', tr: 'Ḥr.j', about: 'The voice of Papyrus Anastasi I, who sets the tasks. Whether he ever lived is not known; the letter is a literary work.', sources: ['anastasi'] },
    heqanakhtp: { kind: 'person', name: 'Heqanakht', tr: 'Ḥqꜣ-nḫt', about: 'Landowner who keeps his accounts by letter.', sources: ['heqanakht'] },
    henuttawip: { kind: 'person', name: 'Henuttawi', tr: 'Ḥnw.t-tꜣ.wj', about: 'Chantress of Amun, and according to the corpus the wife of the scribe Nesamenope. She receives grain in his absence, checks the measure and reports the figures.', sources: ['henuttawi'], roles: [{ period: [-1090, -1070, 'Reign of Ramesses XI'], role: 'Receives and measures grain for the necropolis', basis: 'textual', on: 'henuttawi', src: 'wente', at: 'pp. 71–72' }] },
  },
  findings: {
    fractions: {
      title: 'Which fractions were used outside the mathematical papyri?', question: 'Did writers of letters, accounts and recipes use the free unit fractions of the school texts?',
      queries: [['Grain-measure notation (half, quarter, down to 1/64)', ['1...n#850815']], ['The word gs, “half”', ['gs#863636']]], table: 'fractions',
      reading: 'Almost every fraction outside the mathematical papyri is a half, or a half of a half. The parts of the grain measure appear in {0} texts, most of them medical. Fractions such as 1/3, 1/6 or 1/12 occur in a handful of texts, and the corpus shows no sum of unit fractions of the kind that fills the table at the head of the Rhind Papyrus. The difference between school and use is therefore not one of skill. The measures were halved, so the fractions needed were halves.',
      limits: 'The corpus has no mathematical papyrus, so the comparison is with Peet’s edition. Medical texts supply most of the fractions. Large account papyri such as Papyrus Bulaq 18 and Papyrus Harris I are missing or only partly present, and they are where other fractions would be expected.',
      known: 'That grain was measured in halvings is well established. The count over the whole corpus was made for this project.',
      examples: [['240', 'A Middle Kingdom letter with 6 1/3 hekat of barley: one of the few thirds.'], ['20', 'Annals of Amenemhat II, with 1/4, 1/2, 1/8 in lists of goods.'], ['4930', 'A scrap from el-Lahun with 1/160, 1/3 and 1/16 side by side: an exception that deserves study.']],
      refs: [['peet', 'pp. 25–26', 'the grain measure and its parts']], claims: ['c08'],
    },
    sums: {
      title: 'Do the totals come out right?', question: 'When a letter or account gives both the entries and the total, do they agree?', table: 'sums',
      reading: 'Of sixteen sums, nine agree as they stand. Three agree once a missing figure or price is supplied. Four fail. Heqanakht’s second letter is wrong by exactly ten. The other three failures stand on monuments of Akhenaten: an offering list with 379 loaves for 381 and 34 jars for 35, and a list of captives with 361 for 370. On papyrus, apart from Heqanakht, every total that can be tested is right. This looks like a difference between those who reckoned and those who carved, but three sums from one reign cannot prove it.',
      limits: 'Sixteen sums are a trial and not a sample. They were chosen because their entries are preserved; the list of captives has gaps, which may hide a further entry or a different grouping. Damaged accounts, which are the majority, cannot be tested, and an error in the modern transcription would look like an error of the scribe.',
      known: 'Editors check such totals as a matter of course. No survey across the corpus was found among the works read.',
      examples: [['150', 'The ration list of Heqanakht, ten too high.'], ['1316', 'Sale of an ox in the reign of Ramesses V or XI: the total holds if the grain is worth ten deben.'], ['216', 'A contract of year 3 of Akhenaten, with halves written as a word.']],
      on: ['heqanakht/rations', 'heqanakht/emmer', 'anastasi/troops'],
    },
    measure: {
      title: 'Where the oipe and the sack are named together', question: 'Which texts allow the size of the grain measure to be tested?',
      queries: [['oipe', ['jp.t#24120']], ['khar, “sack”', ['ẖꜣr#122580']], ['Both in one text', ['jp.t#24120', 'ẖꜣr#122580']]],
      reading: 'Only {2} texts of the corpus name both measures, and Henuttawi’s letter is the one in which two sizes of oipe are compared.',
      limits: 'The count takes the words, not the signs for the measures in accounts.', known: 'The sizes themselves are given in the handbooks. A dispute that can be recomputed is rare.',
      examples: [['261', 'Henuttawi’s letter.'], ['606', 'Ostracon of the satirical letter: “the loss is 5 hin for each oipe”.']], refs: [['kahunpap', 'p. 97']], on: ['henuttawi/first'],
    },
  },
  cases: [
    {
      title: 'Did the boatmen steal the grain?', question: 'Henuttawi received 146¾ sacks instead of 162½, and 72½ instead of 80. Can the difference be explained?',
      background: 'This is applied mathematics with a motive. The letter gives the amount announced, the amount received, the size of the measure used and the men’s own account. Everything can be recomputed with three numbers: 40 hin make an oipe, 4 oipe make a sack, and the vizier’s oipe was one hin too large. Try it before you read the evidence.',
      answers: [
        ['The larger measure explains it', 'The same grain fills fewer large measures. Nothing is missing.', 'What the vizier’s oipe was perhaps meant to test'],
        ['The men told the truth and kept a share', 'What the men say about the amounts fits the figures. They had taken part of the grain, openly.', 'The men in the letter; the arithmetic supports their figures'],
        ['The men stole and invented the figures', 'Their explanation is an excuse.', 'Suggested by Henuttawi’s silence and fear'],
      ],
      evidence: [
        { t: 'An oipe of 41 hin instead of 40 turns 162½ sacks into 158½. Henuttawi counted 146¾.', kind: 'interpretation', r: '-=+', why: 'The measure accounts for four sacks. Almost twelve are still missing.', refs: [['kahunpap', 'p. 97', '40 hin to the oipe']], on: ['henuttawi/first'] },
        { t: 'The men say that they measured 150 sacks with the granary’s oipe. In the larger oipe that is 146⅓.', kind: 'interpretation', r: '.+-', why: 'Their figure and hers agree to within half a sack in 150. An invented number would hardly do so, unless the men knew the ratio.', on: ['henuttawi/first'], refs: [['kahunpap', 'p. 97']] },
        { t: 'The men say that three full sacks of 2½ khar each are theirs: 80 − 7½ = 72½.', r: '-+=', why: 'The sum is exact. It explains the shortage as something taken, and not as an error of measuring.', on: ['henuttawi/second'], refs: [['wente', 'p. 72', 'the translation that makes the sum work']] },
        { t: 'In the second delivery no other measure is mentioned.', r: '-==', why: 'The large oipe can explain at most the first shortage.', on: ['henuttawi/second'] },
        { t: 'The two shortages are 12½ of 162½ and 7½ of 80 sacks, that is 7.7 and 9.4 per cent.', kind: 'interpretation', r: '-+=', why: 'They are of the same order. A customary share would look like this. So would a habit of stealing about as much as passes.', on: ['henuttawi/first', 'henuttawi/second'] },
        { t: 'Nesamenope had warned in advance that the grain must not be drawn with a large oipe.', r: '=.+', why: 'He expected to be cheated through the measure.', on: ['henuttawi/first'] },
        { t: 'Henuttawi “kept silent” and feared punishment by Amun.', r: '-=+', why: 'She did not accept the explanation, or she accepted it and knew that others would not.', on: ['henuttawi/second'] },
        { t: 'An ostracon of the satirical letter reckons with a loss of 5 hin for each oipe.', r: '.+=', why: 'A loss of one eighth could be treated as a normal item in a calculation. It is a school text, and what is lost there is not grain in a boat for certain.', find: ['measure'], on: ['anastasi'] },
      ],
      history: [
        [1898, '1898', 'The sizes of oipe and sack are worked out from the papyri of Kahun and Gurob.', 'new-evidence', 'Without the ratio of 40 hin the letter can be read but not recomputed.', { refs: [['kahunpap', 'p. 97']] }],
        [1967, '1967', 'Wente translates the men’s words as three full sacks which they had measured for themselves, “leaving” 72½.', 'rereading', 'He starts from the sum: the number 2½ must be used three times.', { refs: [['wente', 'pp. 71–72']] }],
      ],
      assessment: 'The larger oipe does not explain the shortage. The men’s figures do: 150 sacks by the granary’s measure agree with her 146¾ by the larger one, and three sacks of 2½ khar account exactly for the second delivery. The letter therefore records an open deduction, about a thirteenth the first time and an eleventh the second, and a dispute about whether it was allowed. Whether that was a carrier’s share or theft cannot be read from the figures.',
      unresolved: ['Was a deduction for the carriers customary? The letter does not say.', 'Which grain is meant in the second delivery is not stated beyond “grain” (jt).', 'The oipe of 40 hin is the usual value. That the granary of Amun kept to it is assumed.'],
      steps: ['Recompute both deliveries with 40 and 41 hin to the oipe.', 'Search the corpus for other letters with khar and look for amounts announced and received.', 'Read Papyrus Turin 1895 + 2006, the grain account of the same years, for deductions by boatmen.', 'Compare the rates with those of the Ramesside grain accounts.'],
      decisive: ['An account of the same years that names a share for the crew of a grain boat.', 'A measuring vessel of the period with a known content.'],
      inaccessible: ['Sweeney, “Henuttawy’s Guilty Conscience (Gods and Grain in Late Ramesside Letter No. 37)”, Journal of Egyptian Archaeology 80 (1994), pp. 208–212, deals with this very letter and could not be read. It may already contain the calculation made here.', 'Janssen, Grain Transport in the Ramesside Period (2004), which treats boats and their crews, was not available.', 'Gardiner’s article on Ramesside texts relating to the taxation and transport of corn (Journal of Egyptian Archaeology 27, 1941) was not available.'],
    },
    {
      title: 'Can the ramp of Papyrus Anastasi I be calculated?', question: 'Is the building problem a real exercise, a joke, or a sound problem spoiled by copyists?',
      background: 'Hori asks how many bricks a ramp needs and says that all the measures lie before his reader. Gardiner put the question to an architect, Borchardt, before 1911. The outcome matters for this project: if the task can be solved, scribes were expected to handle volumes with sloping sides and hollow spaces.',
      answers: [
        ['A real problem', 'The data suffice for someone who knows how such ramps were built.', 'Gardiner, with doubts; Borchardt', { refs: [['hieratictexts', 'pp. 31*–33*']] }],
        ['A display that defeats the reader on purpose', 'The aim is to humiliate. Whether the sum works does not matter.', 'Follows from the satire of the letter; not argued in the works read'],
        ['A real problem with damaged figures', 'The original numbers worked. Copying spoiled them.', 'Suggested by Gardiner’s two “impossible” measures', { refs: [['hieratictexts', 'pp. 31*, 34*']] }],
      ],
      evidence: [
        { t: 'The text insists that the measures are given: “See, its measures lie before you.”', r: '+=+', why: 'This is how a problem is set. In a satire it can also be a taunt.', on: ['anastasi/ramp'] },
        { t: 'Side by side, 120 compartments of 7 cubits need 840 cubits; the ramp has 730.', kind: 'interpretation', r: '-++', why: 'Gardiner calls the figure impossible. An arrangement of 24 rows of five avoids the contradiction, but leaves almost nothing for the cross walls.', refs: [['hieratictexts', 'p. 31*']], on: ['anastasi/ramp'] },
        { t: 'Three copies give 30 and 7 cubits for the compartments.', r: '+=-', why: 'If the figure is wrong, it was wrong before these copies were made. A slip of one scribe is excluded.', on: ['anastasi/ramp'] },
        { t: 'A ramp with brick compartments about 7 cubits wide stands beside the pyramid temple of Khafre at Giza.', kind: 'archaeological', r: '+==', why: 'The construction and the measure existed at the time of the letter.', refs: [['hieratictexts', 'p. 31*, note 1', 'after Hölscher']] },
        { t: 'The slope of 8.2 in 100 is close to that of the ramp of Niuserre, 7.75 in 100.', kind: 'archaeological', r: '+=+', why: 'Length and height are realistic.', refs: [['hieratictexts', 'p. 31*, note 3']] },
        { t: 'The size of the bricks is not stated.', r: '=+=', why: 'Gardiner supposes that it was common knowledge.', refs: [['hieratictexts', 'p. 33*, note 1']] },
        { t: 'The obelisk of the next task is 110 cubits high, taller than any that survives, with a pyramidion of only one cubit.', r: '-++', why: 'The first figure looks like exaggeration, the second like an error.', refs: [['hieratictexts', 'pp. 33*–34*']], on: ['anastasi'] },
        { t: 'In the list of troops one number is missing, and the total needs exactly 100 in its place.', r: '==+', why: 'Here a copyist can be caught. The sum was right before the figure was lost.', on: ['anastasi/troops'], find: ['sums'] },
      ],
      history: [
        [1911, '1911', 'Gardiner, with Borchardt’s help, treats the three tasks as real problems of building.', 'new-evidence', 'Excavated ramps at Giza and Abusir could now be compared with the words.', { refs: [['hieratictexts', 'pp. 31*–34*']] }],
        [1983, '1983–1992', 'Fischer-Elfert publishes all copies under the title “The Satirical Polemic of Papyrus Anastasi I”.', 'framing', 'The question moves from engineering to literature: what was such a text for? Only the titles are known here, from the bibliography of the corpus.', { refs: [[null, 'Fischer-Elfert 1983, 1986 and 1992; not read']], on: ['anastasi'] }],
      ],
      assessment: 'The setting is realistic and some figures were lost or spoiled in copying, as the list of troops shows. The 7 cubits cannot be put down to one careless copy. Whether the author ever computed the answer is open. Gardiner’s remark that the task would sorely tax a modern builder remains the fairest summary.',
      unresolved: ['The meaning of several building terms, above all “ns.t”: end wall or floor.', 'Whether the compartments lay along or across the ramp.'],
      steps: ['Compute the volume of the ramp with a slope of 730 to 60 cubits and a batter of 15.', 'Subtract 120 compartments and see what remains for the walls.', 'Compare the copies: ORAEC 9, 299 and 757.', 'Read Fischer-Elfert’s commentary on columns 14.2–14.8.'],
      decisive: ['A model answer on an ostracon.', 'A copy with another width for the compartments.'],
      inaccessible: ['Fischer-Elfert, Die satirische Streitschrift des Papyrus Anastasi I: Übersetzung und Kommentar (1986).', 'Borchardt’s and Hölscher’s own publications; both are known here through Gardiner.'],
    },
  ],
  connections: [
    ['source:henuttawi', 'uses the measure described in', 'source:rhind', 'supported', 'The oipe of the letter is four times the hekat of the mathematical papyri. The Rhind Papyrus reckons with this “quadruple hekat” in several problems.', { against: 'Four centuries lie between the two texts, and measures could be changed.', refs: [['kahunpap', 'p. 97'], ['peet', 'pp. 25–26']], on: ['henuttawi/first'] }],
    ['source:anastasi', 'sets tasks like those of', 'source:rhind', 'inferred', 'Both ask for the bricks, grain or labour that a work needs. The satirical letter gives no answers and no method.', { against: 'No problem of the letter is found in a mathematical papyrus.', on: ['anastasi/ramp'], refs: [['hieratictexts', 'pp. 31*–34*']] }],
    ['source:heqanakht', 'adds up as in', 'source:kahun', 'inferred', 'Both come from the Middle Kingdom and reckon grain. The letters show the skills in private use.', { against: 'Nothing shows where Heqanakht or his scribe was trained.', on: ['heqanakht/rations', 'heqanakht/emmer'] }],
    ['name:henuttawip', 'checks the measure in', 'source:henuttawi', 'attested', 'She says so herself: “I went out myself.” Wente translates that she appraised the oipe measures.', { on: ['henuttawi/first'], refs: [['wente', 'p. 72']] }],
    ['name:hori', 'was a real scribe who wrote', 'source:anastasi', 'hypothetical', 'The letter names its writer and gives his titles.', { against: 'It is a literary work, and no source outside it was found that confirms that he lived.', refs: [['hieratictexts', 'p. 16*']], on: ['anastasi'] }],
    ['concept:practical', 'is tested by', 'source:henuttawi', 'supported', 'The letter needs a ratio, a conversion and a difference. It shows what practical reckoning had to do in a dispute.', { on: ['henuttawi/first', 'henuttawi/second'], claims: ['c04'] }],
  ],
  comparisons: [
    {
      title: 'Reckoning in school and in use', question: 'Do the mathematical papyri and the letters do the same thing with numbers?',
      units: [['rhind', 'Rhind Papyrus', 'school or reference text'], ['anast', 'Papyrus Anastasi I', 'satire used in training'], ['heqa', 'Letters of Heqanakht', 'private accounts'], ['henut', 'Letter of Henuttawi', 'dispute about a delivery']],
      rows: [
        ['Method shown', { rhind: ['Yes, step by step, often with a check.', 'attested', { refs: [['peet', 'pp. 21–22']], on: ['rhind/p24'] }], anast: ['No. Only the data are given.', 'attested', { on: ['anastasi/ramp'] }], heqa: ['No. Entries and total.', 'attested', { on: ['heqanakht/rations'] }], henut: ['The argument is told, the calculation is not.', 'attested', { on: ['henuttawi/first'] }] }],
        ['Fractions', { rhind: ['Any unit fraction, and 2/3.', 'attested', { claims: ['c08'] }], anast: ['Whole cubits.', 'attested', { on: ['anastasi/ramp'] }], heqa: ['Halves.', 'attested', { on: ['heqanakht/rations'] }], henut: ['Halves and quarters.', 'attested', { on: ['henuttawi/first'] }] }],
        ['Are the sums right?', { rhind: ['Mostly. Peet speaks of “endless scribe’s errors” in one table, most of them slips of writing.', 'supported', { refs: [['peet', 'p. 38']] }], anast: ['One total is right if a lost figure was 100.', 'inferred', { on: ['anastasi/troops'] }], heqa: ['One right, one ten too high.', 'attested', { on: ['heqanakht/rations', 'heqanakht/emmer'] }], henut: ['Yes, to within half a sack.', 'inferred', { on: ['henuttawi/first', 'henuttawi/second'] }] }],
        ['Who reckons?', { rhind: ['The copyist Ahmose names himself.', 'attested', { on: ['rhind/title'] }], anast: ['A scribe mocks a scribe.', 'attested', { on: ['anastasi'] }], heqa: ['A landowner, perhaps through a scribe.', 'inferred', { on: ['heqanakht'] }], henut: ['A woman without a scribal title.', 'attested', { on: ['henuttawi/first'] }] }],
      ],
      reading: 'The letters need little of the theory of the school texts: halves, addition and one conversion. They need something the school texts do not teach, namely to judge whether another person’s figures can be true.',
      limits: 'Four texts from about a thousand years. The table compares uses of number, not levels of knowledge.',
    },
  ],
  gaps: [
    { title: 'Disputes about measures as evidence for reckoning', why: 'Henuttawi’s letter can be recomputed completely, and the men’s figures turn out to be consistent. The letters of the late Twentieth Dynasty contain more amounts announced and received.', limits: 'The check rests on the usual size of the oipe. Studies of Ramesside grain transport exist and were not available here; they may have made the same calculation.', next: 'Search the corpus for letters with khar and list every pair of amounts. Then read Janssen’s study of grain transport (2004).', claims: ['c04', 'c17'], concepts: ['practical', 'measure'], state: 'promising', known: 'The letter has been translated by Wente and others. The works read here comment on its grammar and vocabulary, and only on one of its sums.' },
    { title: 'School problems beside real accounts', why: 'Erman, Peet and Chace argue about what daily life required, but none of the quoted passages sets a problem beside an account papyrus.', limits: 'The project quotes three editions and a handful of abstracts. Such comparisons exist in the recent literature on Egyptian mathematics.', next: 'Read the administrative papyri named by Peet on p. 7, starting with Papyrus Bulaq 18, beside Problems 63 to 68.', claims: ['c04', 'c03'], concepts: ['practical'], state: 'partly-studied', known: 'Imhausen’s book of 2016 treats mathematics in its administrative setting; only its abstract was available here.' },
    { title: 'That grain was reckoned in halves is no discovery', why: 'The corpus confirms it on a large scale, but the system has been described since the nineteenth century.', limits: 'Kept here so that the count is not mistaken for a new result.', next: 'Look instead at the exceptions: 1/3, 1/6, 1/12 and 1/160 in ORAEC 240, 4930, 1645 and 2032.', claims: ['c08'], concepts: ['fractions'], state: 'well-established', known: 'See Peet, pp. 25–26.' },
  ],
  notes: [{ title: 'What was recomputed, and how', body: 'The conversions use Griffith’s values: 40 hin to the oipe, 160 hin to the sack (*Hieratic Papyri from Kahun and Gurob*, 1898, p. 97).\n\n- First delivery: 162½ × 40/41 = 158½ sacks; 150 × 40/41 = 146⅓ sacks; counted 146¾.\n- Second delivery: 80 − 3 × 2½ = 72½ sacks; counted 72½.\n- Ramp: 24 × 30 = 720 of 730 cubits; 5 × 7 = 35 of 55 cubits; 24 × 5 = 120.\n\nThese calculations were made for this project. They have not been found in the works read, which does not mean that they are new.' }],
  certainty: {
    established: ['The figures in Henuttawi’s letter are consistent: 150 sacks in an oipe of 40 hin make 146⅓ in one of 41, and she counted 146¾ (pGeneva D 191, recto 5–12).', 'The ration list of Heqanakht’s second letter adds up to 69½, not to the 79½ written, if the transcription of the corpus is right (MMA 22.3.517, recto 7–23).'],
    disputed: ['Whether the ramp of Papyrus Anastasi I can be calculated. Gardiner (1911, pp. 31*–34*) thought the data complete, but called one of them impossible.'],
    unsupported: ['That the boatmen in Henuttawi’s letter were thieves. The figures show a deduction and not whether it was allowed.'],
  },
};
