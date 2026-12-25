// Third case of the project on chronology: what the Ebers calendar dates.
export default {
  findings: {
    ebersplace: {
      title: 'The rising in the Ebers calendar, computed for three places', weight: 'supported', table: 'ebersplace', queries: [], question: 'In which years did Sirius rise on III Shemu 9, and how much does the place matter?',
      how: { steps: ['Turn III Shemu 9 of each civil year into a Julian day.', 'Compute the height of the Sun when Sirius stands on the horizon, for the latitude of each place.', 'Keep the years in which the star is seen on that day and not on the day before.', 'Repeat with a darker sky, and with day 6 in place of day 9.'], set: [['Places', 'Memphis 29.9° N, Thebes 25.7° N, Elephantine 24.1° N'], ['Sun below the horizon', '8.6° and 9.4°'], ['Years', '1600 to 1481 BCE']], covers: 'One date in one papyrus.', run: 'scripts/lunar-dates.mjs, table “ebersplace”', vary: 'A sky one degree darker moves every range by about four years. Three days in the reading of the sign move it by about twelve.' },
      reading: 'Year 9 falls in 1541–1534 from Memphis, in 1523–1516 from Thebes and in 1517–1510 from Elephantine. The king’s first year is eight years earlier. Between Memphis and Thebes lie about eighteen years, more than any doubt about the sky or the sign for the day would bring in.',
      limits: 'Dust, haze and the eye of the observer are represented by one number. The calculation assumes that the date was seen. If it was foretold or taken from a list, the range means nothing.',
      known: 'Hornung gives 1544–1537 for Heliopolis and 1525–1517 for Thebes (reported by Parker 1976, p. 186). The figures here were computed independently and lie within three years of his.',
      examples: [['439', 'The calendar, lines 1–13.']], on: ['ebers/year9'], refs: [['parker', 'pp. 185–186']],
    },
    ebersmoon: {
      title: 'Did a lunar month begin on the day of the rising?', weight: 'negative', table: 'ebersmoon', queries: [], question: 'Parker holds that on III Shemu 9 both Sothis rose and a lunar month began. Can that choose between the years?',
      how: { steps: ['Compute the first morning without a visible old moon for each month.', 'Count the days from it to III Shemu 9 in each year.', 'Do the same for the twelve entries “day 9”.', 'Ask how often any eight years running contain such a coincidence.'], set: [['Place', 'Thebes'], ['Tolerance', 'one day'], ['Years', '1600 to 1481 BCE']], covers: 'All years in the range.', run: 'scripts/lunar-dates.mjs, table “ebersmoon”', vary: 'With a tolerance of two days, almost every range would contain a fitting year.' },
      reading: 'Between 1550 and 1500 a lunar month began within a day of III Shemu 9 in 1542, 1531, 1517 and 1506. The year 1517 lies in the range for Thebes, and 1542 one year outside the range for Memphis. That looks like support for Thebes, but it is not: about two spans of eight years in three contain such a year, as the last row shows. The twelve entries drift by up to eleven days from the real moon within one year. They were not observed one by one.',
      limits: 'The rule for the last visible crescent is modern. A cloudy morning shifts a month by a day.',
      known: 'Parker named 1542 himself, with a month that began one day earlier (1950, note 85). He took the list as a scheme with months of thirty days (§ 218).',
      examples: [['439', 'Twelve entries, each with day 9.']], on: ['ebers/year9', 'ebers/list'], refs: [['parkercal', '§§ 217–219 and note 85']],
    },
  },
  sources: {
    ebers: {
      passages: [{ key: 'list', label: 'Lines 3 and 13', or: [439, 2, 12], has: 'tḫj ꜣbd 4', en: '“Drunkenness”: month 4 of Shemu, day 9, the same (?). […] “Ipet-hemet”: month 2 of Shemu, day 9, the same (?).',
        com: [['textual', 'The first and the last of the eleven entries that follow the rising. Between them every month has day 9.'], ['textual', 'Four seasons of thirty days a month leave out the five days at the end of the year.']],
        cruxes: [{ kind: 'reading', at: 'sw 9', q: 'Is the repeated sign the number nine or an abbreviation for “new-moon day”?', certainty: 'probable', note: 'Borchardt’s reading would make every entry the first day of a lunar month. That is impossible in a calendar with months of equal length, unless the scribe wrote a scheme.', options: [
          { text: 'Day 9', by: 'Edgerton (1937), followed by Parker', why: 'The group has the exact form used for “ninth day of the month” at that time, and no parallel for the abbreviation was cited.', src: 'parkercal', at: '§ 190' },
          { text: 'New-moon day (psḏntyw)', by: 'Borchardt, as reported by Parker', why: 'The first column seems to name lunar months.', src: 'parkercal', at: '§ 189' }] }, { kind: 'interpretation', at: 'tḫj', q: 'To which year do the names in the first column belong?', certainty: 'uncertain', options: [
          { text: 'To an old lunar year', by: 'Parker (1950)', why: 'The names return as feasts of the moon calendar, and a table is only needed if two calendars differ.', src: 'parkercal', at: '§§ 191–193 and 217–219' },
          { text: 'To a fixed year that began with the rising of Sothis', by: 'Older chronologers down to Sethe and Weill, as reported by Parker', why: 'The list begins with “Opener of the year” beside the rising.', src: 'parkercal', at: '§ 193' }] }] }],
    },
  },
  cases: [{
    title: 'What does the Ebers calendar date?', question: 'A table on the back of a medical papyrus puts the rising of Sothis on a day of year 9 of Amenhotep I. Does it fix the beginning of the New Kingdom?',
    background: 'The calendar is the only document that ties a king of the early Eighteenth Dynasty to the star Sirius. Almost every table of dates for the New Kingdom leans on it. It names a king, a year, a month and a day. It does not say where the star was seen, and the eleven lines below repeat the same day of the month.',
    answers: [
      ['Year 9 is about 1520: seen at Thebes', 'The rising was watched where the papyrus was found.', 'Hornung, as reported by Parker, who says that this date “has been attracting much support”', { refs: [['parker', 'p. 186']] }],
      ['Year 9 is about 1540: seen in the north', 'Memphis or Heliopolis was the old place of observation, and its date served the whole country.', 'Higher chronologies. Parker’s date in 1950', { refs: [['parkercal', '§ 218 and note 85'], ['parker', 'p. 186']] }],
      ['It gives no year at all', 'The day belongs to a scheme and was never observed in year 9.', 'Considered here, from the doubt of Edgerton that Parker reports', { refs: [['parker', 'pp. 185–186']] }],
    ],
    evidence: [
      { t: 'Beside “Opener of the year” stands “III Shemu 9, going forth of Sothis”, under a heading with year 9.', r: '++=', why: 'It reads as a date. Whether it was seen, foretold or copied is not said.', on: ['ebers/year9'] },
      { t: 'The king’s name is read Djeserkare, the throne name of Amenhotep I.', r: '++=', why: 'Erman compared the sign with other hieratic hands in 1890, and Möller confirmed the name and the number nine. A dissent of 1974 is known here through Parker’s reply.', refs: [['parker', 'pp. 185–186']], on: ['ebers/year9'] },
      { t: 'All twelve months have day 9, and the five extra days of the year are passed over.', r: '==+', why: 'A list of observations would not look like this. Parker answers that the first line is a date and the rest a scheme projected from it.', refs: [['parkercal', '§ 218'], ['parker', 'pp. 185–186']], on: ['ebers/list'] },
      { t: 'The papyrus was found at Thebes, then the capital.', r: '+-.', why: 'It speaks for Thebes as long as the calendar was made there. Parker notes that the text never names Amun and that its recipes are old, so it may have come from elsewhere.', refs: [['parker', 'p. 186'], ['parkercal', '§ 192']] },
      { t: 'From Memphis the date falls in 1541–1534, from Thebes in 1523–1516.', kind: 'scientific', r: '==.', why: 'The calculation gives a year for each place. It cannot choose the place.', find: ['ebersplace'] },
      { t: 'A lunar month began within a day of the rising in 1517, and in 1542.', kind: 'scientific', r: '===', why: 'Parker’s reading asks for such a year. Both ranges have one in or beside them, and chance would often provide one.', find: ['ebersmoon'], refs: [['parkercal', '§ 218 and note 85']] },
      { t: 'A radiocarbon model puts the accession of Ahmose, the king before, in 1564–1528.', kind: 'scientific', r: '==.', why: 'Manetho, as quoted by Josephus, gives twenty-five years and four months to the king who drove out the shepherds. If that is Ahmose, Amenhotep I would begin in about 1539–1503. Thebes needs 1531–1524, Memphis 1549–1542. The first lies inside and the second just outside, but the number of years comes from a late list and the edge of the range is soft.', refs: [['aston', 'p. 291'], ['apion', 'Book I, extract from Manetho']], find: ['ebersplace'] },
    ],
    history: [
      [1870, '1870–1890', 'Brugsch publishes the calendar. For twenty years the king’s name is read in different ways.', 'new-evidence', 'The cartouche is written in a cursive hand.', { refs: [['parkercal', '§ 189'], ['parker', 'p. 185']] }],
      [1890, '1890', 'Erman establishes the name of Amenhotep I.', 'new-method', 'He compares the sign with dated hieratic hands.', { refs: [['parker', 'p. 185']] }],
      [1935, 'Before 1937', 'Borchardt reads the sign for the day as “new-moon day”.', 'rereading', 'He sees that the first column has names of lunar months.', { refs: [['parkercal', '§ 189']] }],
      [1937, '1937', 'Edgerton shows that the sign is an ordinary nine.', 'criticism', 'No parallel for the abbreviation had been given.', { refs: [['parkercal', '§ 190']] }],
      [1950, '1950', 'Parker takes the list as a guide to lunar months for the physician.', 'framing', 'Some recipes of the papyrus are for certain months only, and so a table was needed.', { refs: [['parkercal', '§§ 191 and 217–219']] }],
      [1976, '1976', 'Parker calls the place of observation the one uncertainty.', 'criticism', 'He answers Long, who had doubted name, year and rising.', { refs: [['parker', 'pp. 185–186']] }],
    ],
    assessment: 'King, year and day are as well read as a hieratic text allows. The repeated day nine is no argument against the first line, because Parker’s explanation accounts for it and no better one was found. The date therefore holds, but only together with a place, and no line of the papyrus gives one. Thebes is the simpler answer and agrees a little better with radiocarbon. The moon, which seemed to offer a second test, does not decide. Any table of kings that begins the reign of Amenhotep I in one fixed year has chosen a place without saying so.',
    unresolved: ['Where the star was watched, and whether there was one official place.', 'Whether a rising was recorded after it was seen or computed in advance, as the letter from Lahun suggests.', 'For whom the table was made.'],
    steps: ['Read ORAEC 439 line by line and mark what is written out and what is a ditto sign.', 'Open the two computed tables and change the place.', 'Set the ranges beside the reign of Amenhotep I in three handbooks and ask which place each has chosen.'],
    decisive: ['A second rising of the early Eighteenth Dynasty with a king, a year and a place.', 'Radiocarbon dates from a sealed context of Amenhotep I with an error below ten years.'],
    inaccessible: ['Long’s article (Orientalia 43, 1974), Edgerton’s (1937) and Hornung’s study are known only through Parker.', 'More recent work on the calendar, for example by Krauss and by Depuydt, was not available.'],
  }],
  foundations: {
    ebersking: { kind: 'reading', title: 'The king of the Ebers calendar is Amenhotep I', says: 'The cartouche reads Djeserkare, and the year is 9.', standing: 'supported', on: ['ebers/year9'], refs: [['parker', 'pp. 185–186']], else: [['The name remains doubtful.', [['parker', 'p. 185, reporting Long 1974']]]], wrong: 'The rising would date another king, and the beginning of the Eighteenth Dynasty would lose its Sothic date.' },
    eberswhere: { kind: 'assumption', title: 'The place where the star of year 9 was seen', says: 'A calendar found at Thebes gives the day of the rising at Thebes.', standing: 'inferred', refs: [['parker', 'p. 186']], find: ['ebersplace'], else: [['The day was set in the north and used everywhere.', [['parker', 'p. 186']]]], wrong: 'The reign begins about eighteen years earlier.' },
    ebersseen: { kind: 'assumption', title: 'The rising was an event of that year', says: 'Year 9 is the year in which the star rose on III Shemu 9.', standing: 'inferred', on: ['ebers/year9'], else: ['The date was copied from an older table under a new king.'], wrong: 'No year can be drawn from the calendar.' },
  },
  rests: { 3: { 1: ['ebersseen'], 2: ['ebersking'], 4: ['eberswhere'], 5: ['ebersseen'], 7: ['ebersking'] } },
  arguments: {
    3: [
      { steps: [
        ['Sothis rose on III Shemu 9 of year 9 of Amenhotep I.', 'supported', [], { ev: [1, 2], rests: ['ebersking', 'ebersseen'] }],
        ['The star was seen at Thebes.', 'inferred', [], { ev: [4], rests: ['eberswhere'] }],
        ['From Thebes this happened only in 1523–1516.', 'supported', [], { find: ['ebersplace'] }],
        ['Year 9 fell in 1523–1516, and the reign began in 1531–1524.', 'follows', [1, 2, 3]],
      ],
        against: [[2, 'The place where a papyrus was found is not the place where a star was watched.', 'True. The rival places have no document either.', { refs: [['parkercal', '§ 192']] }], [3, 'Dust and haze can delay the first sight by days, and each day is worth four years.', undefined, { find: ['ebersplace'] }]],
        weak: ['The second premise carries the whole difference between the chronologies and has the weakest support.'] },
      { steps: [
        ['Sothis rose on III Shemu 9 of year 9 of Amenhotep I.', 'supported', [], { ev: [1, 2], rests: ['ebersking', 'ebersseen'] }],
        ['The day of the rising was set in the north for the whole country.', 'hypothetical', [], { refs: [['parker', 'p. 186']] }],
        ['From Memphis this happened only in 1541–1534.', 'supported', [], { find: ['ebersplace'] }],
        ['Year 9 fell in 1541–1534.', 'follows', [1, 2, 3]],
      ],
        against: [[2, 'No text of the New Kingdom that was found here says so.', undefined, { on: ['ebers/year9'] }], [4, 'With the usual length for Ahmose it falls just outside the radiocarbon range.', 'The range is a statement of probability and not a wall.', { refs: [['aston', 'p. 291']] }]],
        weak: ['It needs a national calendar office, for which the papyrus gives no sign.'] },
      { steps: [
        ['Twelve months have the same day, and five days are missing.', 'attested', [], { ev: [3] }],
        ['The entries do not follow the real moon.', 'supported', [], { find: ['ebersmoon'] }],
        ['The list is a scheme.', 'probable', [1, 2]],
        ['The first line is a part of the scheme and no observation.', 'leap', [3]],
      ],
        against: [[4, 'Only the first line has the words “going forth of Sothis”. A scheme needs a starting point, and this is it.', undefined, { refs: [['parkercal', '§ 218']], on: ['ebers/year9'] }]],
        weak: ['It proves that eleven lines are schematic and says nothing about the first.'] },
    ],
  },
  literal: { 'ebers/list': 'Drunkenness, month 4 (of) Shemu, day 9, ditto. […] Ipet-hemet, month 2 (of) Shemu, day 9, ditto.' },
  language: { 'ebers/list': [['lexicon', 'tḫj', 'Name of a feast, “drunkenness”. As the name of a month it is also known from later lists.'], ['grammar', '(šm,w)', 'The season is not written. The editors supply it from the first line.']] },
  gaps: [{ title: 'Whose place does a Sothic date assume?', why: 'Two Sothic dates of this project, from Lahun and from Papyrus Ebers, name no place. Handbooks print one year for each.', limits: 'Specialists on chronology know the problem, and Parker states it in one sentence.', next: 'Take five handbooks, note the first year of Amenhotep I in each, and work out from the table which place it presupposes.', claims: [], concepts: ['sothic'], state: 'well-established', known: 'Parker (1976, p. 186) calls it “the one element of uncertainty”. Hornung computed both places.' }],
  certainty: {
    established: ['Papyrus Ebers names no place of observation (ORAEC 439).'],
    accepted: ['The king of the Ebers calendar is Amenhotep I (Parker 1976, pp. 185–186, after Erman and Möller).'],
    disputed: ['Whether year 9 of Amenhotep I is to be counted from a rising at Thebes, about 1520, or in the north, about 1540 (Parker 1976, p. 186).'],
    unsupported: ['That the moon confirms one of the two dates. A fitting year is found in or beside both ranges.'],
  },
};
