// Arguments, what they rest on, and the philological notes of the project on writing and scribes.
export default {
  findings: {
    tombverbs: {
      title: 'Where in the tomb the sentences grow', weight: 'exploratory', table: 'tombverbs', question: 'In which part of a tomb do texts with verbs become more common between the Fifth and the Sixth Dynasty?', queries: [],
      how: { steps: ['Take the private texts dated to one of the two dynasties, without the Pyramid Texts.', 'Sort them by the part of the tomb named in the title or kind of object.', 'Count the texts with at least one suffix conjugation, and those with “I” or “my”.', 'Repeat the count for one cemetery at a time.'], covers: 'About 3,300 texts for which both the dynasty and the place are stated. Texts from walls without a closer description are the largest group.', run: 'scripts/corpus-tables.mjs, section “Verbs in Old Kingdom tombs, by place”', vary: 'Leave out the offering formula, which has verbs of its own and is most frequent on architraves and false doors.' },
      reading: 'In the corpus as a whole the share of texts with a verb hardly changes. By place it does. At the entrance it grows from 8 to 24 per cent and on architraves from 21 to 29 per cent, while on walls and statues little moves. The person who speaks also moves to the front of the tomb: “I” or “my” becomes more common on architraves and door jambs, where a passer-by could read it. The growth of connected language is thus a matter of place and occasion, and not of a script that slowly learned to write sentences.',
      limits: 'The increase at the entrance comes from Saqqara (15 to 30 per cent) and is small at Giza (7 to 10 per cent), so part of it may be a difference between cemeteries and not between dynasties. Only 39 texts stand behind the first Saqqara figure. The verbs of the offering formula are included. A suffix conjugation is what the encoders marked as one.',
      known: 'That biographies stand on façades and entrances is well known. A count by place was not found in the works read.',
      refs: [['stauder', 'p. 145']], on: ['debehen/visit'],
    },
  },
  foundations: {
    ujsingle: { kind: 'source', title: 'One tomb supplies the earliest writing', says: 'The argument about the beginning rests on the finds from tomb U-j.', standing: 'supported', on: ['tombuj'], refs: [['stauder', 'pp. 139–144']], else: ['Other finds of the same age exist and point elsewhere.'], wrong: 'A tomb would no longer decide what writing was for.' },
    stauderreads: { kind: 'source', title: 'Stauder’s observations on the labels', says: 'The cutting, the paste and the order of work on the labels are known here from one study.', standing: 'attested', refs: [['stauder', 'pp. 143–144']], wrong: 'If the labels were not made in series, the case against working records loses its best evidence.' },
    placenames: { kind: 'reading', title: 'The signs name places', says: 'Some groups of signs on the labels are names of places from which goods came.', standing: 'disputed', on: ['tombuj'], refs: [['stauder', 'pp. 139–141'], ['macarthur', 'p. 121']], else: ['They name rulers, beings or institutions.', 'Only “Elephantine” can be supported.'], wrong: 'The labels would not record the origin of goods.' },
    lostpapyri: { kind: 'assumption', title: 'Papyri of the first dynasties are lost', says: 'Texts on papyrus existed and have not survived.', standing: 'hypothetical', find: ['prose'], else: ['Papyrus was used for short records only.'], wrong: 'The first texts on stone would be the first texts.' },
    stonesample: { kind: 'edition', title: 'Stone stands for writing', says: 'What the corpus has from the Old Kingdom was almost all cut in stone, in tombs.', standing: 'attested', find: ['prose', 'tombverbs'], wrong: 'The figures would describe the use of writing and not its use on monuments.' },
  },
  rests: {
    1: { 1: ['ujsingle'], 2: ['stauderreads', 'ujsingle'], 3: ['stauderreads', 'ujsingle'], 4: ['placenames', 'ujsingle'] },
    2: { 5: ['stonesample'], 6: ['lostpapyri', 'stonesample'] },
  },
  arguments: {
    1: [
      { steps: [
        ['Some labels carry numerals.', 'attested', [], { ev: [1] }],
        ['Others name the origin of goods.', 'disputed', [], { rests: ['placenames'], ev: [4] }],
        ['Someone counted goods and noted where they came from.', 'probable', [1, 2]],
        ['Writing was invented for that purpose.', 'leap', [3]],
      ],
        against: [[4, 'Numerals are a system of their own and do not need writing.', undefined, { refs: [['stauder', 'pp. 143–144']] }], [2, 'Every reading but “Elephantine” is a guess.', undefined, { refs: [['stauder', 'pp. 139–141']] }]],
        weak: ['The use of the oldest surviving examples is not the reason for an invention.'] },
      { steps: [
        ['The labels were cut from plates after they had been inscribed.', 'supported', [], { ev: [2] }],
        ['The signs were filled with paste and carefully drawn.', 'supported', [], { ev: [3] }],
        ['They were made in series for this tomb.', 'probable', [1, 2]],
        ['Marking goods had become part of a ceremony.', 'probable', [3]],
        ['Writing served display and not accounts.', 'possible', [4]],
      ],
        against: [[5, 'A ceremony that copies the marking of goods needs a practice of marking goods.', undefined, { refs: [['stauder', 'pp. 143–144']] }]],
        weak: ['Both observations on the making come from one study.', 'A tomb shows the use of writing in a tomb.'] },
      { steps: [
        ['The labels count goods.', 'attested', [], { ev: [1] }],
        ['They were made with care for a royal burial.', 'supported', [], { ev: [3] }],
        ['At the royal court accounts and display were one thing.', 'possible', [1, 2]],
      ],
        against: [[3, 'This describes the finds and does not explain the invention.']],
        weak: ['Without finds from settlements it cannot be tested.'] },
    ],
    2: [
      { steps: [
        ['Early signs often stand for names and whole notions.', 'supported', [], { refs: [['stauder', 'pp. 139–145']] }],
        ['Verbs and endings were hardly written.', 'supported', [], { ev: [2] }],
        ['The script could not yet write sentences.', 'possible', [1, 2]],
      ],
        against: [[3, 'Signs for nearly all consonants existed in the First Dynasty.', undefined, { refs: [['stauder', 'p. 145']] }]],
        weak: ['What was not written is taken for what could not be written.'] },
      { steps: [
        ['The means were there centuries before the texts.', 'supported', [], { ev: [1] }],
        ['The first long texts stand in new places and concern new occasions.', 'supported', [], { ev: [2, 4] }],
        ['Even later most inscriptions have no verb, and the share grows only in some parts of the tomb.', 'supported', [], { ev: [5], find: ['tombverbs'] }],
        ['Texts came with a use for them.', 'probable', [1, 2, 3]],
      ],
        against: [[3, 'The growth at the entrance is clear at Saqqara and weak at Giza.', undefined, { find: ['tombverbs'] }], [4, 'Why the new occasions arose then is not explained.']],
        weak: ['All of it is stone from tombs. Offices may have had other needs.'] },
      { steps: [
        ['A sign in the shape of a papyrus roll is known from the end of the First Dynasty.', 'attested', [], { refs: [['stauder', 'p. 145']] }],
        ['Papyri with texts have been lost.', 'hypothetical', [], { rests: ['lostpapyri'] }],
        ['Narrative texts existed before they appear on stone.', 'possible', [1, 2]],
      ],
        against: [[3, 'The first long texts on stone look like experiments and not like copies.', 'That is an impression from very few texts.', { on: ['debehen/visit'] }]],
        weak: ['The absence of finds allows this answer and gives no support to it.'] },
    ],
  },
  literal: { 'sinai2/all': 'Horus Netjeri-khet, given power, stability, life, joy of heart, for ever. Overseer of the expedition, administrator of the desert, Ankhen. Mission of the king … all health. He gives to him from this mountain.' },
  language: {
    'sinai2/all': [['grammar', 'ḏ=f n=f', 'The only finite verb of the inscription, a suffix conjugation with subject and dative. Neither pronoun is explained by the text. The picture shows who gives.']],
    'debehen/visit': [['grammar', 'sk ḫpr', 'sk opens a clause of circumstance, “when it happened”. With such particles a story can have a background. The Sinai inscription has none.']],
  },
  weights: { prose: 'established', scribes: 'supported' },
};
