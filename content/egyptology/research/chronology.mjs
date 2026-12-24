// Research part of the project on chronology: how reigns are added up in the Twelfth Dynasty.
export default {
  questions: [
    ['Did the kings of the Twelfth Dynasty share the throne?', 'investigating', 'Three stelae with two dates each are the main evidence. See the first case.'],
    ['Did Sesostris III reign for 19 or for 39 years?', 'open', 'The answer moves the whole dynasty. See the second case.'],
  ],
  concepts: {
    coregency: {
      name: 'Coregency', note: 'Two kings ruling at the same time, each with his own count of years. If it is assumed, the reigns overlap and the total becomes shorter.',
      terms: [
        { key: 'murnane', term: 'Coregency', lang: 'English', tradition: 'Egyptology', period: [1977, 1977, 'Murnane, 1977'], means: 'A period proved by a double date or an equivalent, and not by two names side by side.', context: 'He goes through the claims reign by reign and rejects many that rest on names alone.', src: 'murnane', at: 'pp. 1–13, 224–229' },
        { key: 'sequence', term: 'Two dates in sequence', lang: 'English', tradition: 'Criticism of the coregency theory', period: [1979, 2001, 'Delia, Obsomer and others, 1979–2001'], means: 'The two dates on one stela mark two moments in the owner’s life.', context: 'Reported by Neale in 2024, who lists the critics.', src: 'neale', at: 'p. 58' },
      ],
      compare: [['murnane', 'sequence', 'distinct', 'On the first reading the two years are the same year. On the second they are far apart. Nothing in the form of the inscription settles it.']],
    },
  },
  sources: {
    leidenv4: {
      title: 'Stela of Wepwawet-aa', cat: 'stela', siglum: 'Leiden V 4', language: 'Middle Egyptian', script: 'Hieroglyphic', genre: 'Biographical stela', findspot: 'Abydos', holding: 'Rijksmuseum van Oudheden, Leiden', dynasty: '12', reign: 'Sesostris I and Amenemhat II', date: [-1920, -1870, 'Sesostris I to Amenemhat II'],
      about: 'At the top two kings are named side by side, each with a year. The biography of the owner follows.',
      from: 'Transliteration and English translation from the corpus.',
      passages: [{ key: 'dates', label: 'Section A, lines 1–2', or: [349, 0, 1], has: 'rnp,t-zp 44', corpusLanguage: 'English',
        com: [['textual', 'The kings stand side by side, each with a year, the older on the right. No word says that the years are the same. Part of the first name and the word for “year” are restored.']],
        cruxes: [{ kind: 'interpretation', at: 'zp 2 … rnp.t-zp 44', q: 'Do “year 2” and “year 44” name one year or two?', certainty: 'uncertain', note: 'The older king stands on the right and the younger on the left (Neale 2024, p. 39). The corpus lists the left side first.', options: [
          { text: 'One year, counted in two reigns', by: 'Murnane (1977) and most scholars', why: 'Three such stelae exist, and their figures fit one another.', src: 'murnane', at: 'pp. 1–7' },
          { text: 'Two years, in sequence', by: 'Delia, Obsomer and others, as reported by Neale (2024)', why: 'The dates may mark the beginning and the end of a career.', src: 'neale', at: 'p. 58' }] }] }],
    },
    ameny: {
      title: 'Biography of Amenemhat, called Ameny, at Beni Hasan', cat: 'tomb', siglum: 'Beni Hasan, tomb 2', language: 'Middle Egyptian', script: 'Hieroglyphic', genre: 'Tomb biography', findspot: 'Beni Hasan', dynasty: '12', reign: 'Sesostris I', date: [-1915, -1911, 'Year 43 of Sesostris I'],
      about: 'A provincial governor dates his text by the king’s year and by his own year in office.',
      from: 'Transliteration and English translation from the corpus.',
      passages: [{ key: 'corresponding', label: 'Opening', or: [695, 0], has: 'ḫft rnp,t-zp 25', corpusLanguage: 'English', com: [['textual', 'Here two counts of years are explicitly equated: “year 43 … corresponding to year 25”. The word is ḫft. The double-dated stelae do not use it.']] }],
    },
    semna: {
      title: 'Boundary stela of Sesostris III at Semna, year 16', cat: 'stela', siglum: 'Berlin ÄM 1157', language: 'Middle Egyptian', script: 'Hieroglyphic', genre: 'Royal stela', findspot: 'Semna', holding: 'Ägyptisches Museum, Berlin', dynasty: '12', reign: 'Sesostris III, year 16', date: [-1870, -1820, 'Year 16 of Sesostris III'],
      about: 'The highest year of Sesostris III in the corpus.',
      from: 'Transliteration and German translation from the corpus (Marc Brose). The project on exchange has the text about the Nubians.',
      passages: [{ key: 'year', label: 'Line 3', or: [1091, 3], has: 'rnp,t-zp 16', en: 'Year 16, third month of peret: His Majesty makes the southern border at Heh.', com: [['textual', 'The corpus renders the place as Semna. The Egyptian text has Ḥḥ, Heh.']] }],
    },
  },
  findings: {
    years: {
      title: 'The highest year of each reign in the corpus', question: 'What would the length of the reigns be if only the texts of the corpus were known?', table: 'years', queries: [['year of reign (rnp.t-zp)', [['rnp.t-zp#850581', 'rnp.t-ḫt-zp#850582']]]],
      reading: 'For Sesostris III the corpus ends with year 16, for Amenemhat III with year 38. The gap between the two is what the dispute is about: his son and successor is well dated to the end of his reign, and he himself is not. For Sesostris I the last date is year 43, one or two years short of the length usually given.',
      limits: 'A highest date is a minimum. The corpus lacks most quarry marks and control notes, and these carry the disputed years 30 and 39. Ramesses II ends at year 34 in this count: the one text with his year 56 is dated in the corpus to two reigns and was left out.',
      known: 'Lists of highest dates are a standard tool. This one shows how far a corpus of texts alone would mislead.',
      examples: [['1091', 'Semna, year 16 of Sesostris III.'], ['1013', 'Year 38 of Amenemhat III.'], ['695', 'Year 43 of Sesostris I, equated with year 25 of a governor.'], ['349', 'Year 44 of Sesostris I beside year 2 of Amenemhat II.']],
      refs: [['neale', 'pp. 57–61']], on: ['semna/year', 'ameny/corresponding', 'leidenv4/dates'],
    },
  },
  cases: [
    {
      title: 'Do double dates prove a coregency?', question: 'Three stelae give two kings with a year each. Do the two dates mean the same year?',
      background: 'The question looks technical, and the date of the Middle Kingdom depends on it. If the pairs are the same year, the reigns overlap by at least 10, 2 and 3 years. If they are not, fifteen years have to be added to the first half of the dynasty.',
      answers: [
        ['Yes, the dates are of one year', 'Each new king was made king beside his father.', 'Murnane and most scholars', { refs: [['murnane', 'pp. 1–7']] }],
        ['No, they are two moments', 'The owner lived under two kings and names a date from each.', 'Delia, Helck, Obsomer and Uphill, as reported by Neale', { refs: [['neale', 'p. 58']] }],
      ],
      evidence: [
        { t: 'There are three such stelae: years 30 and 10, 44 and 2, 35 and 3.', r: '+=', why: 'Each pair leaves a possible reign on both sides. Three cases in three successive reigns look like a custom.', refs: [['neale', 'p. 57'], ['murnane', 'pp. 2–7']] },
        { t: 'In Leiden the older king stands on the right, in Cairo on the left.', r: '==', why: 'If the dates told a career, one would expect a fixed order. If they were one year, the order would not matter. Two stelae are too few to argue from.', refs: [['neale', 'p. 39']], on: ['leidenv4/dates'] },
        { t: 'When Ameny of Beni Hasan wants to equate two years, he writes “corresponding to”.', r: '-+', why: 'The language had a word for equation. The double-dated stelae leave it out.', on: ['ameny/corresponding'] },
        { t: 'Two royal names side by side are common also when one king is dead.', r: '.+', why: 'Murnane himself stresses this. It weakens cases without dates and does not touch the three stelae.', refs: [['murnane', 'pp. 9–13, 228']] },
        { t: 'A papyrus from Lahun passes from year 19 of one king to year 1 of the next.', r: '=+', why: 'Between Sesostris II and III there was, then, hardly any overlap. A custom of long coregencies was not without exceptions.', refs: [['murnane', 'p. 9, note 37']] },
      ],
      history: [
        [1905, '1905', 'Breasted counts coregencies into the dates of the dynasty as a matter of course.', 'framing', 'Double dates seemed to speak for themselves.', { refs: [['history', 'pp. 178–190']] }],
        [1977, '1977', 'Murnane tests every claimed coregency of Egyptian history.', 'criticism', 'He keeps those with double dates and rejects many that rest on two names.', { refs: [['murnane', 'pp. 224–229']] }],
        [1979, '1979–2001', 'Delia, Helck, Obsomer and Uphill question the double dates themselves.', 'criticism', 'They read the pairs as stages of a career.', { refs: [['neale', 'p. 58']] }],
        [2024, '2024', 'Neale sums up the debate: most scholars still take the dates as simultaneous.', 'rereading', 'New dates from Dahshur and Abydos have reopened the length of the reigns.', { refs: [['neale', 'pp. 57–62']] }],
      ],
      assessment: 'Simultaneous dates remain the more probable reading of the three stelae, because there are three of them in three successive reigns. The inscriptions do not say it. Ameny’s “corresponding to” shows how it could have been said. Every total for the Twelfth Dynasty should therefore state whether the overlaps are assumed.',
      unresolved: ['Why the form with two dates appears only in this dynasty.', 'Whether the stelae were made in the year of the dates or later.'],
      steps: ['Compare the opening of ORAEC 349 with that of ORAEC 695.', 'Add up the reigns with and without the overlaps.', 'Compare both totals with the radiocarbon model of Erdil and colleagues.', 'Read the biographies below the dates: do they tell of one year or of a career?'],
      decisive: ['An account or a letter with both years for one day.', 'A radiocarbon model that is precise to less than fifteen years for this dynasty.'],
      inaccessible: ['The studies of Delia, Helck, Obsomer and Uphill are known here through Neale.'],
    },
    {
      title: 'Nineteen or thirty-nine years for Sesostris III?', question: 'The monuments of the king stop at year 19. A control note at Abydos has been read as year 39. How long did he reign?',
      background: 'Parker’s date of 1872 for the rising of Sothis in “year 7” takes that year as one of Sesostris III. The number of years between him and Amenemhat III decides how the dynasty is laid out after that point.',
      answers: [
        ['About 19 years', 'The highest certain date is year 19, followed by year 1 of Amenemhat III.', 'Defended with the dated monuments', { refs: [['neale', 'pp. 58–59']] }],
        ['39 years, about 20 of them with his son', 'Years 30 and 39 are his, and his son was king beside him.', 'Wegner, Franke and others, as reported by Neale', { refs: [['neale', 'pp. 58–59']] }],
        ['39 years without a long coregency', 'He reigned alone, and the dynasty is longer.', 'A possibility considered here'],
      ],
      evidence: [
        { t: 'In the corpus his dates stop at year 16.', r: '+--', why: 'The silence of his monuments after year 19 is hard to explain if he ruled alone for twenty more years.', find: ['years'], on: ['semna/year'] },
        { t: 'A document passes from year 19 to year 1.', r: '+=-', why: 'It suits a succession after nineteen years, and also a change to the count of the son.', refs: [['neale', 'pp. 58–59']] },
        { t: 'Control notes with year 30 at Dahshur and year 39 at Abydos were found at buildings of the king.', kind: 'archaeological', r: '-++', why: 'If the years are his, the short reign falls. The notes do not name the king, and work under his son is possible.', refs: [['neale', 'pp. 58–59']] },
        { t: 'The Turin king list gave a king of this place thirty years or more.', r: '-++', why: 'The papyrus is damaged and does not name the king at that line.', refs: [['murnane', 'p. 12']] },
        { t: 'Murnane found that a coregency of one or two decades is “plainly impossible”.', kind: 'interpretation', r: '+-=', why: 'He wrote before the two control notes were found.', refs: [['murnane', 'p. 228']] },
        { t: 'Stelae and scarabs join the names of the two kings.', r: '=+=', why: 'Names together do not prove a joint reign. Both Murnane and Neale say so.', refs: [['murnane', 'pp. 9–13'], ['neale', 'p. 61']] },
      ],
      history: [
        [1977, '1977', 'Murnane allows at most a few years of joint reign.', 'criticism', 'The names together are commemorative in many cases.', { refs: [['murnane', 'p. 228']] }],
        [1996, '1992–1996', 'Arnold and Wegner publish notes with years 30 and 39 from Dahshur and Abydos.', 'new-evidence', 'Excavation of the king’s own buildings brings dates higher than any on his monuments.', { refs: [['neale', 'pp. 58–59']] }],
        [2018, '2018', 'Vogel suggests that later work by Amenemhat III may explain the notes.', 'rereading', 'A date on a stone tells when it was delivered and not who reigned when the building was planned.', { refs: [['neale', 'pp. 58–59']] }],
      ],
      assessment: 'The matter is open. The short reign has the monuments on its side, the long one the building sites. The notes would decide the question if they named the king. The third answer, a long reign without overlap, has the least support, because it makes the silence of twenty years harder to explain.',
      unresolved: ['To whom the years on the control notes belong.', 'Whether the “year 7” of the Sothic letter is his. The letter names no king.'],
      steps: ['Open the list of highest years and compare neighbouring reigns.', 'Lay out the dynasty three times, once for each answer, from year 7 = 1872 BCE.', 'See which layout agrees with the radiocarbon dates of Erdil and colleagues.', 'Read Wegner’s article of 1996 on the hieratic note.'],
      decisive: ['A note with a year above 19 and the king’s name.', 'A dated document of the son that calls the father living.'],
      inaccessible: ['Wegner, The Nature and Chronology of the Senwosret III–Amenemhat III Regnal Succession (1996): the repository was not reachable.', 'Arnold’s and Vogel’s works are known here through Neale.'],
    },
  ],
  connections: [
    ['source:leidenv4', 'gives two dates of the same year, unlike', 'source:ameny', 'disputed', 'Both put two years side by side. Only Ameny says that they correspond.', { against: 'The custom of the stelae may have been clear without a word.', on: ['leidenv4/dates', 'ameny/corresponding'], refs: [['neale', 'pp. 57–58']] }],
    ['source:illahun', 'belongs to the reign of', 'name:senwosret3', 'inferred', 'The letter is addressed to the staff of the temple of Sesostris II at Lahun and is assigned by its handwriting.', { against: 'It names no king.', refs: [['parker', 'pp. 177–189']], on: ['illahun/rising'] }],
    ['concept:coregency', 'shortens the total of', 'concept:reckoning', 'attested', 'Overlapping years are counted once. The three double dates take away at least fifteen.', { against: 'Only if the dates are simultaneous.', refs: [['murnane', 'pp. 1–7'], ['neale', 'p. 57']], on: ['leidenv4/dates'] }],
    ['name:senwosret3', 'ruled together with his son according to', 'source:turin', 'hypothetical', 'The list seems to give thirty years or more, while the monuments give nineteen.', { against: 'The list is damaged and says nothing of joint reigns.', refs: [['murnane', 'p. 12']] }],
    ['source:samples', 'can test the length of', 'concept:coregency', 'hypothetical', 'A difference of fifteen years for the first half of the dynasty would show if the dates were precise enough.', { against: 'The models quoted here give ranges of several decades.', claims: ['c17'] }],
  ],
  comparisons: [
    {
      title: 'Three possible layouts for Sesostris III', question: 'What follows from each answer for neighbouring dates?',
      units: [['short', 'About 19 years'], ['joint', '39 years, 20 joint'], ['alone', '39 years, alone']],
      rows: [
        ['Start of Amenemhat III, if year 7 is 1872 BCE', { short: ['1859 BCE.', 'inferred', { refs: [['parker', 'pp. 177–189']] }], joint: ['1859 BCE.', 'inferred', { refs: [['neale', 'pp. 58–59']] }], alone: ['1839 BCE.', 'hypothetical', { refs: [['parker', 'pp. 177–189']] }] }],
        ['Death of Sesostris III', { short: ['About 1860.', 'inferred', { refs: [['neale', 'pp. 58–59']] }], joint: ['About 1840.', 'inferred', { refs: [['neale', 'pp. 58–59']] }], alone: ['About 1840.', 'hypothetical', { refs: [['neale', 'pp. 58–59']] }] }],
        ['Years 30 and 39 on the control notes', { short: ['Belong to Amenemhat III.', 'inferred', { refs: [['neale', 'pp. 58–59']] }], joint: ['His own.', 'inferred', { refs: [['neale', 'pp. 58–59']] }], alone: ['His own.', 'hypothetical', { refs: [['neale', 'pp. 58–59']] }] }],
        ['Why his monuments stop at year 19', { short: ['He died.', 'inferred', { refs: [['neale', 'pp. 58–59']], find: ['years'] }], joint: ['Dates were given by the son’s years.', 'inferred', { refs: [['neale', 'pp. 58–59']] }], alone: ['No explanation.', 'hypothetical', { refs: [['neale', 'pp. 58–59']], find: ['years'] }] }],
      ],
      reading: 'The first two layouts give the same date for the son’s first year. The choice between them changes the life of one king and hardly the chronology. Only the third moves everything that comes after.',
      limits: 'Year 7 = 1872 BCE makes year 1 = 1878 and year 20 = 1859. The dates are arithmetic from Parker’s figure and share its assumptions. A low chronology moves all of them together.',
    },
  ],
  gaps: [
    { title: 'One frame for Den, Djedkare and Pepi II', why: 'Three studies in two years model three reigns separately. No work quoted here joins them in one model.', limits: 'The search was confined to a few recent articles. Bronk Ramsey and colleagues published a model for the dynasties in 2010, and Erdil and colleagues [@c17] one for the Old and Middle Kingdoms in 2025. For the First Dynasty, Dee and colleagues (2013) place the accession of Aha between 3111 and 3045 BCE (68%).', next: 'Read the tables of Erdil and colleagues first. Then compare the intervals between the three modelled dates with the sums of the reigns known from the monuments.', claims: ['c14', 'c15', 'c16'], concepts: ['radiocarbon', 'reckoning'], state: 'partly-studied', known: 'Models exist for parts of the sequence.' },
    { title: 'How Egyptians equated two counts of years', why: 'Ameny writes “corresponding to” when he equates the king’s year with his own. If other texts do the same, the missing word on the double-dated stelae gains weight.', limits: 'One example is not a rule. Governors’ own years are rare, and royal stelae may follow another form.', next: 'Search the corpus for texts with two year dates and note the word between them.', claims: ['c03'], concepts: ['coregency', 'reckoning'], state: 'promising', known: 'The inscription of Ameny is well known. The comparison with the wording of the stelae was not found in the works read; Delia or Obsomer may have made it.' },
    { title: 'Two names do not make a coregency', why: 'The rule is regularly forgotten in popular accounts.', limits: 'It is settled method.', next: 'Apply it to the case of Amenhotep III and Akhenaten in the project on religion.', claims: ['c03'], concepts: ['coregency'], state: 'well-established', known: 'Murnane 1977, p. 228; Neale 2024, p. 61.' },
  ],
  notes: [{ title: 'What fifteen years depend on', body: 'The overlaps taken from the double dates are:\n\n- Amenemhat I, year 30 = Sesostris I, year 10: ten years.\n- Sesostris I, year 44 = Amenemhat II, year 2: two years to that point.\n- Amenemhat II, year 35 = Sesostris II, year 3: three years to that point.\n\nTogether at least fifteen. The sum was made for this project from the figures in Murnane and Neale.' }],
  certainty: {
    established: ['Three stelae of the Twelfth Dynasty give two kings with a year each (Murnane 1977, pp. 2–7; Neale 2024, p. 57). None of them says that the years are the same.'],
    accepted: ['The two years on these stelae are simultaneous (Neale 2024, p. 57, with the dissenting views on p. 58).'],
    disputed: ['Whether Sesostris III reigned 19 or 39 years (Neale 2024, pp. 58–59).'],
    unsupported: ['That the letter about the rising of Sothis names Sesostris III. It names no king.'],
  },
};
