// Arguments, what they rest on, and the philological notes of the project on Egyptian mathematics.
export default {
  foundations: {
    fortyhin: { kind: 'assumption', title: 'The granary’s oipe held 40 hin', says: 'The granary of Amun used the usual oipe of 40 hin.', standing: 'inferred', refs: [['kahunpap', 'p. 97']], else: ['The granary had a measure of its own.'], wrong: 'The agreement of 150 and 146⅓ sacks disappears, and the men’s figures are no longer supported.' },
    fortyone: { kind: 'reading', title: 'The larger oipe held 41 hin', says: 'The letter gives the content of the other measure as 41 hin.', standing: 'supported', on: ['henuttawi/first'], else: ['The figure is misread or a slip.'], wrong: 'The effect of the larger measure would have another size.' },
    threesacks: { kind: 'reading', title: 'The three full sacks', says: 'The “three” of the men are three sacks of 2½ khar each that they kept.', standing: 'disputed', on: ['henuttawi/second'], refs: [['wente', 'p. 72']], else: ['It means the third measuring.'], wrong: 'The sum for the second delivery would have no explanation, and the men would have given none.' },
    onesided: { kind: 'source', title: 'Henuttawi alone reports the dispute', says: 'All figures and the words of the men are known from her letter.', standing: 'attested', on: ['henuttawi/first', 'henuttawi/second'], wrong: 'A second report could show whether the men gave these figures.' },
    sevencubits: { kind: 'reading', title: 'Compartments of 30 by 7 cubits', says: 'Three copies have the same measures for the compartments of the ramp.', standing: 'attested', on: ['anastasi/ramp'], refs: [['hieratictexts', 'p. 31*']], wrong: 'With a smaller figure the compartments fit into the length of the ramp.' },
    archetype: { kind: 'assumption', title: 'The copies are independent', says: 'The three copies do not all go back to one faulty school copy.', standing: 'hypothetical', refs: [['hieratictexts', 'p. 31*']], else: ['All go back to one copy that already had the error.'], wrong: 'Their agreement on the 7 cubits proves nothing about the original.' },
    gardinerramp: { kind: 'source', title: 'Gardiner’s commentary', says: 'The ancient ramps, the architect’s reckoning and the judgment on the figures are known here through Gardiner’s notes of 1911.', standing: 'attested', refs: [['hieratictexts', 'pp. 31*–34*']], wrong: 'The parallels of Khafre and Niuserre would have to be checked in the excavation reports.' },
  },
  rests: {
    1: { 1: ['fortyhin', 'fortyone', 'onesided'], 2: ['fortyhin', 'fortyone', 'onesided'], 3: ['threesacks', 'onesided'], 5: ['onesided'], 6: ['onesided'], 7: ['onesided'] },
    2: { 2: ['sevencubits', 'gardinerramp'], 3: ['sevencubits', 'archetype'], 4: ['gardinerramp'], 5: ['gardinerramp'], 6: ['gardinerramp'], 7: ['gardinerramp'] },
  },
  arguments: {
    1: [
      { steps: [
        ['Henuttawi measured with an oipe of 41 hin and the granary with one of 40.', 'supported', [], { rests: ['fortyhin', 'fortyone'] }],
        ['162½ sacks become 158½ in the larger measure.', 'follows', [1]],
        ['The larger measure explains the shortage.', 'leap', [2]],
      ],
        against: [[3, 'She counted 146¾. The measure explains four sacks of almost sixteen.', undefined, { ev: [], on: ['henuttawi/first'] }], [3, 'No other measure is mentioned for the second delivery.', undefined, { on: ['henuttawi/second'] }]],
        weak: ['The arithmetic refutes it.'] },
      { steps: [
        ['The men say that they measured out 150 sacks with the granary’s oipe.', 'attested', [], { on: ['henuttawi/first'], rests: ['onesided'] }],
        ['In the larger oipe 150 sacks are 146⅓. She counted 146¾.', 'supported', [], { ev: [2] }],
        ['The men gave a true figure.', 'probable', [1, 2]],
        ['For the second delivery they say that three sacks of 2½ khar are theirs, and 80 − 7½ is 72½.', 'supported', [], { ev: [3] }],
        ['They kept part of the grain and said so.', 'probable', [3, 4]],
      ],
        against: [[3, 'Someone who knew the ratio of the measures could invent a fitting number.'], [5, 'Saying so is not the same as being allowed to. Henuttawi feared punishment.', undefined, { on: ['henuttawi/second'] }]],
        weak: ['For the first delivery the men do not say where the 12½ sacks went.', 'The agreement needs an oipe of exactly 40 hin.'] },
      { steps: [
        ['Nesamenope expected trouble with the measure.', 'attested', [], { ev: [6] }],
        ['Henuttawi kept silent and was afraid.', 'attested', [], { ev: [7] }],
        ['Both shortages are of the same order.', 'attested', [], { ev: [5] }],
        ['The men took as much as would pass.', 'possible', [1, 2, 3]],
      ],
        against: [[4, 'A customary share would be of the same order too.', 'No text known here names such a share.', { on: ['henuttawi/second'] }]],
        weak: ['It explains the mood of the letter. It does not explain why the men’s figures come out right.'] },
    ],
    2: [
      { steps: [
        ['The letter says that the measures lie before the reader.', 'attested', [], { ev: [1] }],
        ['Ramps of this kind and slope existed.', 'supported', [], { ev: [4, 5] }],
        ['A practised builder could supply what is missing.', 'possible', [2]],
        ['The task was meant to be solved.', 'possible', [1, 3]],
      ],
        against: [[4, '120 compartments of 7 cubits do not fit into 730 cubits.', 'They fit if they stand five abreast.', { on: ['anastasi/ramp'], refs: [['hieratictexts', 'p. 31*']] }], [3, 'The size of the bricks is not given and has to be assumed.', undefined, { refs: [['hieratictexts', 'p. 33*, note 1']] }]],
        weak: ['No solution was handed down with the text.'] },
      { steps: [
        ['The whole letter mocks a colleague.', 'attested', [], { on: ['anastasi'] }],
        ['The figures of the ramp do not fit and the brick is not given.', 'supported', [], { ev: [2, 6] }],
        ['The obelisk is larger than any that survives.', 'supported', [], { ev: [7] }],
        ['The tasks were meant to defeat the reader.', 'possible', [1, 2, 3]],
      ],
        against: [[4, 'The list of troops comes out exactly when one lost figure is supplied. There the author reckoned well.', undefined, { on: ['anastasi/troops'], find: ['sums'] }]],
        weak: ['A joke of this kind works best when a clever reader can find the answer.'] },
      { steps: [
        ['In the list of troops a figure is lost, and the total proves it.', 'attested', [], { ev: [8] }],
        ['The pyramidion of the obelisk is too small for its shaft.', 'supported', [], { ev: [7] }],
        ['Figures in this text were spoiled in copying.', 'probable', [1, 2]],
        ['The ramp could once be calculated.', 'possible', [3]],
      ],
        against: [[4, 'Three copies agree on the figure that makes the trouble.', 'They may share one faulty ancestor.', { on: ['anastasi/ramp'] }]],
        weak: ['Every inconvenient figure can be explained in this way.', 'No copy has a better number.'] },
    ],
  },
  literal: { 'anastasi/troops': 'The bowmen of the army who are before you make 1900, Sherden 520, Qeheq 1600, Meshwesh (space), Nubians 880; total 5000 altogether, apart from their leaders.' },
  language: {
    'anastasi/troops': [['lexicon', 'dmḏ', '“Total”, from the verb “to unite”. In accounts the word stands before the sum. A search for it leads to all the sums that were checked in this project.']],
    'henuttawi/first': [['lexicon', 'jp,t ꜥꜣ.t', '“Large oipe”. The adjective is the whole of the warning: the name of the measure is the same, and its content is not.']],
  },
  weights: { fractions: 'established', sums: 'exploratory', measure: 'supported' },
};
