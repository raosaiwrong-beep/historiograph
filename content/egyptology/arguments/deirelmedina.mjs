// Arguments, what they rest on, and the philological notes of the project on Deir el-Medina.
export default {
  sources: {
    geneva: {
      title: 'Letter of the chantress Henuttawy about missing grain', cat: 'papyrus', siglum: 'pGeneva D 191', language: 'Late Egyptian', script: 'Hieratic', genre: 'Letter', findspot: 'Thebes', holding: 'Musée d’art et d’histoire, Geneva', dynasty: '20', reign: 'End of the Twentieth Dynasty', date: [-1090, -1070, 'End of the Twentieth Dynasty'],
      about: 'A cargo of grain is measured again on arrival, and part of it is missing. The project on mathematics has the calculation.',
      from: 'Read in Wente (1967), letter 37, and in the corpus.',
    },
  },
  findings: {
    arrears: {
      title: 'Amounts announced and amounts received', weight: 'exploratory', table: {
        columns: ['Announced or owed', 'Received', 'Share received', 'What the text says of the gap'],
        rows: [
          { label: 'pGeneva D 191, first cargo', cells: ['162½ khar', '146¾ khar', '90%', 'Measured again on arrival, and short'], oraec: '261' },
          { label: 'pGeneva D 191, second cargo', cells: ['80 khar', '72½ khar', '91%', 'The same complaint'], oraec: '261' },
          { label: 'pValençay I', cells: ['100 khar', '40 khar', '40%', 'The field is not of the kind that was taxed'], oraec: '706' },
          { label: 'oOIC 16991', cells: ['1½ khar of grain', '1½ khar of dust', 'none', 'Given back worthless'], oraec: '852' },
          { label: 'Tale of Woe', cells: ['1 khar', 'taken as 1½ khar', '–', 'A false measure turns against the payer'], oraec: '74' },
        ],
        method: 'Texts of the corpus that give two amounts for one delivery of grain or one demand. The shares were calculated here. The last text is a literary letter.',
      },
      question: 'How large was the gap between grain announced and grain delivered in the late letters?',
      how: { steps: ['Search the corpus for the measures khar and oipe in letters and administrative texts of the later New Kingdom.', 'Keep the texts that give two amounts for the same grain.', 'Read each in the edition or in the corpus and set the amounts side by side.'], covers: 'Five texts. Wente’s translation was used for the letter in Geneva. The Turin Taxation Papyrus and most ostraca of the village are not in the corpus.' },
      reading: 'Five texts are too few for an average. They show different troubles under one complaint: a loss of a tenth in transport or by a smaller measure, a demand that did not fit the field, grain replaced by dust, and a false measure. A letter that speaks of missing grain does not by itself show want. One has to ask which of these it means.',
      limits: 'The amounts come from complaints. Deliveries without trouble left no such letter.',
      known: 'The texts are well known one by one. Eyre and others study arrears from the ostraca of the village, which the corpus lacks.',
      refs: [['wente', 'letter 37, pp. 71–74'], ['eyre', 'pp. 203, 209']], on: ['letterto/supplies'],
    },
  },
  foundations: {
    metaldemand: { kind: 'reading', title: 'The metal and the tomb belong together', says: 'The gold and silver that Piankh misses in one letter are what he expects from the tomb in the other.', standing: 'hypothetical', on: ['piankh/pharaoh', 'butehamon/tomb'], else: ['The two letters treat separate affairs. The general had other sources of metal in Nubia and Thebes.'], wrong: 'The motive for the opening is unknown.' },
    onegeneral: { kind: 'dating', title: 'The letters belong to one campaign', says: 'The order for the tomb and the demand for metal were written within a short time, in and about year 10 of the “Renaissance”.', standing: 'inferred', on: ['butehamon', 'piankh'], refs: [['wente', 'pp. 1–18']], else: ['They come from different years of the general’s stay in the south.'], wrong: 'One letter can no longer explain the other.' },
    ancestorsplace: { kind: 'reading', title: 'The “ancestors” are those whose tombs the crew kept', says: 'The words s.t n nꜣ s.t.w ḥꜣ.wtj mean a tomb among those of earlier kings.', standing: 'inferred', on: ['butehamon/tomb'], refs: [['wente', 'p. 61']], else: ['A tomb among the foremost, or one of private people of old.'], wrong: 'The letter says nothing about royal tombs.' },
    reevesonly: { kind: 'edition', title: 'The state of the royal tombs is known here through one thesis', says: 'What the tombs show is taken from the conclusions of Reeves (1984) and their notes.', standing: 'attested', refs: [['reeves', 'pp. 297–302']], wrong: 'Three pieces of evidence in the case on the tombs lose their support together.' },
    wantwords: { kind: 'reading', title: 'Words of hunger in a petition are a report', says: 'When the men say that they hunger or die, they describe their state.', standing: 'disputed', on: ['letterto/supplies', 'strike'], refs: [['eyre', 'pp. 209, 246']], find: ['hunger'], else: [['They use the accepted language of a claim.', [['eyre', 'p. 209']]]], wrong: 'The letters give the length of a delay and not the depth of a need.' },
    eyreread: { kind: 'edition', title: 'The protest journal is read through Eyre', says: 'The journal of the protests is quoted from translations. Its reading of the “18 days” follows Eyre.', standing: 'attested', refs: [['eyre', 'pp. 244–246']], on: ['strike/walls'], wrong: 'The men had starved for eighteen days, as older translations say, and the count of days no longer speaks for a claim.' },
  },
  rests: { 1: { 1: ['ancestorsplace'], 2: ['onegeneral'], 7: ['reevesonly'], 8: ['reevesonly'], 9: ['reevesonly'] }, 2: { 1: ['wantwords'], 3: ['eyreread'], 6: ['wantwords'] } },
  arguments: {
    1: [
      { steps: [
        ['The general orders an old tomb to be opened.', 'attested', [], { ev: [1] }],
        ['He asks the same scribe why no gold and silver come.', 'attested', [], { ev: [2] }],
        ['The metal was to come from the tomb.', 'leap', [1, 2], { rests: ['metaldemand', 'onegeneral'] }],
        ['Several royal tombs were stripped of metal in a systematic way.', 'supported', [], { ev: [7], rests: ['reevesonly'] }],
        ['An official clearing went on, and the general used what it brought.', 'possible', [3, 4]],
      ],
        against: [[3, 'No letter names the tomb as the source of the metal.', undefined, { on: ['piankh/pharaoh'] }], [4, 'The stripping has no date and may be older or younger than the letters.', undefined, { refs: [['reeves', 'pp. 299–301']] }]],
        weak: ['The link in step 3 is the whole argument, and no text states it.', 'What Piankh’s campaign cost and who paid for it is not known from these letters.'] },
      { steps: [
        ['The order speaks of one place.', 'attested', [], { ev: [1], on: ['butehamon/tomb'] }],
        ['Its seal is to be guarded until the general returns.', 'attested', [], { ev: [6] }],
        ['What lies in it is meant to stay there until he comes.', 'probable', [1, 2]],
        ['The letter proves the opening of one tomb and leaves the purpose open.', 'follows', [3]],
      ],
        against: [[4, 'It leaves aside the dockets and the stripped tombs, which show that more was going on.', 'They show it without naming the general.', { refs: [['reeves', 'pp. 299–301']] }]],
        weak: ['It says what the letter proves. It does not explain why a general should want a tomb opened.'] },
      { steps: [
        ['Officials had restored and moved royal burials some years before the letter.', 'attested', [], { ev: [9] }],
        ['The crew was the body that did such work.', 'supported', [], { refs: [['wente', 'p. 61']], on: ['butehamon'] }],
        ['The order may be one more task of this kind.', 'possible', [1, 2]],
      ],
        against: [[3, 'The crew has to ask for a man who knows the place. For a burial in its care this would be odd.', undefined, { on: ['butehamon'], refs: [['wente', 'p. 61']] }], [1, 'A docket that speaks of restoration may hide a seizure.', undefined, { refs: [['reeves', 'pp. 300–301']] }]],
        weak: ['The secret drowning ordered in another letter does not look like ordinary business. Whether it has to do with the tomb is not known.'] },
    ],
    2: [
      { steps: [
        ['The men say that they are hungry and that they are dying.', 'attested', [], { ev: [1, 3], rests: ['wantwords'] }],
        ['The state store is described as empty.', 'attested', [], { on: ['letterto/supplies'] }],
        ['The crew went without enough food.', 'possible', [1, 2]],
      ],
        against: [[1, 'The missing amount in the letter is the monthly barley of one man. The larger share of the ration, the emmer, is not said to be missing.', undefined, { refs: [['eyre', 'p. 203']] }], [3, 'Many families had other income, from craft and perhaps from land.', undefined, { claims: ['c06', 'c07'] }]],
        weak: ['Where the amounts are given, they are small beside the words.'] },
      { steps: [
        ['On the day of the walk-out the men count the days of the month.', 'supported', [], { ev: [3], rests: ['eyreread'] }],
        ['In the letter they count sacks.', 'attested', [], { ev: [1] }],
        ['Hunger is rare in letters and frequent where good rule is praised.', 'supported', [], { ev: [6] }],
        ['To speak of hunger was to remind officials of their duty.', 'probable', [1, 2, 3]],
        ['The words belong to a claim about delay.', 'probable', [4]],
      ],
        against: [[5, 'A conventional word can be true. That a phrase was usual does not show that nobody was hungry.', undefined, { refs: [['eyre', 'pp. 229–231']] }]],
        weak: ['Step 1 fails if the eighteen days are days of hunger.', 'The corpus holds few letters from the village.'] },
      { steps: [
        ['Under Ramesses III hunger is named beside counted arrears.', 'attested', [], { ev: [1, 3] }],
        ['In the robbery trials witnesses speak of starving without asking for pay.', 'supported', [], { ev: [4] }],
        ['The same word stands in two kinds of speech.', 'follows', [1, 2]],
        ['It was a formula in the first setting and a fact in the second.', 'probable', [3]],
      ],
        against: [[2, 'A witness accused of robbery has a reason to plead need.', undefined, { refs: [['eyre', 'pp. 229–231']] }]],
        weak: ['Two groups of texts, some eighty years apart, stand for a whole development.', 'Even in the second group grain could be found by asking, as Hereret’s letter shows.'] },
    ],
  },
  literal: { 'butehamon/tomb': 'And see, you sent, saying: Open one place in the places (of) the before-ones and you-shall-guard its seal until I have come, so said he, our lord. We are doing (the) commissions that we did. (We) cause you to find it lying prepared, the (one) that we know.' },
  language: {
    'butehamon/tomb': [
      ['grammar', 'mtw=tn zꜣu̯', 'The conjunctive carries on the imperative “open” and has its force: “and you shall guard”.'],
      ['grammar', 'j:jri̯.t ⟨=j⟩ j⸢y⸣', 'The form “until I have come”. The person is supplied by the editor. Without the supplement the subject has to be taken from the context.'],
      ['lexicon', 'ḥꜣ,wtj', 'From ḥꜣ.t, “front”: those who are before, in rank or in time. The first gives “the foremost tombs”, the second “the tombs of the ancestors”.', 'wente', 'p. 61'],
    ],
    'letterto/supplies': [['lexicon', 'ẖꜣr 1 1/2 m jp,t', 'The khar is a sack of four oipe in this period. “By the oipe” names the measure used. The corpus and other readers differ on whether the sack itself was meant to be smaller.'], ['grammar', 'tw=n mwt m-rʾ-ꜥ', 'Present with the stative or the infinitive: “we are already dead” or “we are already dying”. The writing does not decide between a state and a process.']],
  },
  proposals: {
    absences: [{ text: 'Year 40 of Ramesses II', years: [-1240, -1239], by: 'Eyre, for the ostracon in the British Museum', why: 'It holds if the register that Erman describes is this ostracon. The numbers of the men differ, forty-three against forty.', certainty: 'probable', followed: true, refs: [['eyre', 'p. 21']] }],
  },
  weights: { hunger: 'supported', women: 'exploratory' },
};
