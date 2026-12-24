/**
 * How firm each project's main statements are, after the source review of December 2026.
 * The builder turns every entry into a note of the project and writes docs/EGYPTOLOGY_CERTAINTY.md.
 *
 * established  shown by a text, an object or a count that can be looked up
 * accepted     the reading or explanation most specialists quoted here share; it could still change
 * disputed     specialists disagree, and both sides have evidence
 * unsupported  stated in the literature quoted, but without evidence that carries it, or contradicted by it
 *
 * [@c01] cites a claim of the project. Every other reference is written out with its place.
 */
export const LEVELS = [
  ['established', 'Established'],
  ['accepted', 'Widely accepted interpretation'],
  ['disputed', 'Disputed'],
  ['unsupported', 'Without sufficient support'],
];

export const CERTAINTY = {
  maths: {
    established: [
      'The Rhind Papyrus was copied by a scribe Ahmose in year 33 of Apophis, from a roll of the reign of Amenemhat III (Peet 1923, pp. 3, 33).',
      'Fractions were written with the numerator 1, except 2/3 and a rare sign for 3/4 [@c08] (Gardiner, Egyptian Grammar, § 265).',
      'The Moscow papyrus is Pushkin Museum E 4676. It was bought about 1892–94 and published by Struve in 1930 (Hollings and Parkinson 2025, pp. 17, 35).',
    ],
    accepted: [
      'The rule for the triangle is correct, whichever kind of triangle was meant [@c12].',
      'mryt in Problem 51 is the height (Gunn 1926, p. 133; Gunn and Peet 1929, pp. 172–173, 176; Hollings and Parkinson 2025, pp. 8, 16–17). Chace read it as the side [@c14].',
      'tp-ḥsb means correct reckoning or correct method [@c16].',
      'Scribes learned mathematics in order to administer [@c19].',
    ],
    disputed: [
      'Whether some problems were set for their own sake: Chace says yes [@c03], and Katz allows it for some scribes [@c21]; Peet says no [@c04].',
      'Whether a scribe could think of 5/8 as one number. Peet and Chace draw opposite conclusions from the same missing sign [@c09] [@c10].',
      'Whether the word mryt itself means height, or an edge that is used for the height (Hollings and Parkinson 2025, pp. 16–17).',
    ],
    unsupported: [
      'That the Egyptians had no interest in any subject for its own sake [@c05] [@c18]. A few school texts cannot show it.',
      'That the methods go back to the Old Kingdom [@c20]. It is possible, but no mathematical text of that age is quoted for it.',
    ],
  },
  deirelmedina: {
    established: [
      'The workmen left their work in year 29 of Ramesses III because grain was owed to them (Eyre 1980, pp. 193–194).',
      'Naunakhte excluded four of her eight children from her own property, but not from their father’s (Théodoridès 1966, pp. 40–43) [@c11].',
      'Neferabu tells on a stela, Turin Cat. 1593, that the Peak of the West punished and then healed him [@c05] (Baines and Frood 2011, pp. 1, 11–12).',
    ],
    accepted: [
      'The number eighteen in the strike papyrus counts days of the month and not days of hunger (Eyre 1980, pp. 193–194, 246). Erman had read it as eighteen days of starving.',
      'The letter to the vizier To speaks of one and a half khar of grain, the usual monthly ration of barley (Eyre 1980, p. 203).',
      'The letter resembles the model letters with which scribes learned to write to the vizier about grain (Eyre 1980, pp. 209, 244).',
    ],
    disputed: [
      'How much land the workmen farmed, and whether it was theirs [@c06] [@c07].',
      'Whether the platforms in the front rooms were altars [@c13] or beds.',
      'Whether “we are already dying” reports hunger or belongs to the style of a petition.',
      'Whether a tattooed woman held a recognised part in healing and worship [@c15]. The tattoos are certain, the office is inferred.',
    ],
    unsupported: [
      'That the men went hungry because the wealth of the state had passed to the temples [@c02]. The papyri quoted here report late deliveries and do not name this cause.',
    ],
  },
  maat: {
    established: [
      'Maat had priests and temples, against Petrie [@c09]. The title ḥm-nṯr Mꜣꜥ.t stands in 62 texts of the corpus used here, most of them of the Old Kingdom. Her temples at Karnak are recorded by Porter and Moss (II, 1972, pp. 11–13) and Teeter (1997, p. 2).',
      'Kings are shown offering a figure of Maat from the later reign of Thutmose III on (Teeter 1997, p. 7).',
      'The corpus has eight copies of the Instruction of Ptahhotep, the oldest of the Twelfth Dynasty.',
    ],
    accepted: [
      'The Instruction of Ptahhotep was composed in the Middle Kingdom and ascribed to an older vizier. Gunn (1906, p. 24) still took the date in the text at its word.',
      'One Egyptian word covers truth, justice and right, and no English word does [@c07].',
      'Maat served kings as a claim to legitimacy [@c15] (Teeter 1997, pp. 1–2).',
    ],
    disputed: [
      'What tp-ḥsb means when it is said of an official: sum, norm, rectitude or accuracy [@c11] (Gardiner 1923, p. 11, note 2).',
      'Whether the scales as an image of justice begin with the Eloquent Peasant or in the Coffin Texts (Gardiner 1923, p. 10, note 4).',
      'Whether the weighing asked for exact balance or for more [@c13].',
      'Whether Maat was a law of the universe [@c08] or an idea made into a goddess [@c05].',
    ],
    unsupported: [
      'That the idea of Maat grew out of measuring. No author quoted here says so. The project shows a shared vocabulary and no more.',
      'That it is the oldest abstract term of the ancient world [@c06]. Breasted compares no other language.',
    ],
  },
  greeks: {
    established: [
      'Greek authors from Herodotus on say that geometry came from Egypt [@c01] [@c03].',
      'Burnet’s statement that no classical writer brings philosophy from Egypt [@c19] has an exception: Isocrates, Busiris 28.',
      'Strabo travelled in Egypt with the prefect Aelius Gallus and found the learned priests of Heliopolis gone (Geography 17, Hamilton and Falconer, p. 246).',
    ],
    accepted: [
      'The rope-stretchers were surveyors [@c13].',
      'Egyptian texts, once they could be read, showed no system of mysteries that trained philosophers [@c20].',
      'Greek mathematics developed from Egyptian and Mesopotamian knowledge [@c15].',
    ],
    disputed: [
      'Whether the Egyptians knew the right angle in the triangle of 3, 4 and 5 [@c11] [@c12]. Papyrus Berlin 6619 has the numbers 6, 8 and 10. It was read as a problem about two squares; Miatello (2012) takes it to be about a rectangle.',
      'Which king Herodotus meant by Sesostris.',
      'How much Thales and Pythagoras learned in Egypt [@c05] [@c10]. The witnesses wrote centuries later.',
    ],
    unsupported: [
      'That Pythagoras learned Egyptian [@c06]. No Egyptian document is known here that mentions him.',
      'That the priests hid the greater part of their astronomy from Plato and Eudoxus [@c04]. It is a story told to Strabo more than three centuries after the event.',
    ],
  },
  religion: {
    established: [
      'Osiris is named in private tombs of the Fifth Dynasty, for example ORAEC 10795 and 11904, already as a god of the dead.',
      'King Peribsen of the Second Dynasty wrote his name under the animal of Set (King and Hall 1906, Chapter II).',
      'The phrase “he who is in his disk” is older than the reign of Amenhotep III: it stands in the papyrus of Nu (ORAEC 67), and the spell itself is already Coffin Texts spell 335 (de Buck 1951, p. xiv).',
      'The sun’s disk was addressed as a god before Akhenaten, on the stela of Suty and Hor (Hall 1923, p. 257).',
    ],
    accepted: [
      'The cult of the Aten grew out of Egyptian worship of the sun (Hall 1923, p. 257; Gunn 1923, pp. 174–175).',
      'Other gods were still worshipped at Amarna [@c13].',
      'Amenhotep III and Akhenaten did not reign together for long [@c12]. Lull (2019, pp. 79–80) allows at most about two years, because the docket of the Amarna letter EA 27 is now read as year 2.',
    ],
    disputed: [
      'Whether the religion of Akhenaten should be called monotheism [@c04] [@c14].',
      'Whether šw in the name of the Aten is “light” or a god Shu (Gunn 1923, pp. 174–175).',
      'Whether the first Aten was Amenhotep III [@c11].',
      'Whether the fragments from Abusir are the oldest Pyramid Texts [@c17]. The authors say “may”.',
    ],
    unsupported: [
      'That Egyptian religion began with one god for each tribe [@c01]. There are no texts of that age.',
      'That the reform came from Asia through the king’s mother [@c19]. The god’s own name is made of Egyptian gods.',
      'That Osiris was a god of Busiris before he ruled the dead [@c07]. The oldest texts connect him with Busiris and with the dead at once.',
    ],
  },
  writing: {
    established: [
      'Tomb U-j at Abydos contained nearly 200 inscribed labels, 125 ink inscriptions on jars and about 250 fragments with seal impressions (MacArthur 2010, pp. 119–120).',
      'Hieroglyphs were used for sounds long before the Greek period [@c04].',
      'Two signs on labels from the tomb that Dreyer first read as Abydos are now read as Elephantine (MacArthur 2010, p. 121, note 7).',
    ],
    accepted: [
      'The labels give quantities and places, and at least some signs are used for their sound (MacArthur 2010, p. 120).',
      'Early writing did not record connected language [@c11].',
      'Some hieroglyphs are ancestors of the European alphabet, by way of the Proto-Sinaitic script [@c17].',
    ],
    disputed: [
      'The age of the tomb: about 3320 BCE by radiocarbon. Hendrickx (2006) doubted the measurements (MacArthur 2010, p. 121, note 4).',
      'Whether writing began with administration [@c13] or served accounts and display from the start [@c12].',
      'Whether the idea of writing reached Egypt from Mesopotamia [@c14].',
      'How the two signs of King Narmer were pronounced in his own time.',
    ],
    unsupported: [
      'That writing grew from arbitrary marks [@c08] and that alphabets come from an early stock of such signs [@c18]. Petrie’s pot marks are real, but nothing shows that they were a script.',
    ],
  },
  chronology: {
    established: [
      'The Illahun letter announces a rising of Sothis for month 4 of Peret, day 16. It names neither the king nor the year.',
      'The Ebers calendar sets a rising of Sothis beside month 3 of Shemu, day 9, in a year 9 (Parker 1976, pp. 185–186).',
      'Radiocarbon and archaeology differ by about 120 years at Tell el-Dab‘a [@c09].',
    ],
    accepted: [
      'The letter belongs to year 7 of Senwosret III. This rests on the handwriting and on what else was found with it (Parker 1976, pp. 178–179).',
      'The king of the Ebers calendar is Amenhotep I, as Erman showed in 1890 (Parker 1976, p. 185).',
      'The long chronology, with a further cycle of 1,460 years, was an error [@c06].',
    ],
    disputed: [
      'The year of the Illahun rising: 1872 BCE (Parker 1976, p. 184) or 1830 BCE (Krauss 1985, reported by Erdil and colleagues 2025). Radiocarbon now favours the higher date [@c17].',
      'The place of observation: for the Ebers date it makes a difference of about twenty years (Parker 1976, p. 186).',
      'The eruption of Thera: before 1560 BCE [@c12] [@c13] or in the middle of the sixteenth century [@c18]. Bietak rejects the method [@c10].',
      'The accession of Thutmose III: 1479 BCE by the usual low chronology, 1494–1483 BCE (68%) in the radiocarbon model of 2010 (Aston 2012, pp. 290, 310).',
    ],
    unsupported: [
      'That the calendar was introduced in 4241 BCE [@c05]. The year depends on an assumed cycle. Ingham’s calculation gives 4227 (Parker 1976, p. 182), and no text shows when the calendar began.',
      'That foreign kings ruled Egypt for 511 years [@c01]. The number stands in Josephus and nowhere in an Egyptian text quoted here.',
    ],
  },
  exchange: {
    established: [
      'Senwosret III set up boundary stelae in year 16 at Semna and at Uronarti (Porter and Moss VII, 1952, pp. 143, 151).',
      'The Hyksos king proposed an alliance to the ruler of Kush, according to the stela of Kamose.',
      'The story of Wenamun is known from one papyrus, bought in Cairo in the winter of 1891–92 (Sass 2002, p. 247).',
      'Two baboons of the New Kingdom had lived in the region of the southern Red Sea [@c19].',
    ],
    accepted: [
      'Punt lay on the African side of the Red Sea [@c18]. Meeks (2003) and Tallet (2013) disagree, as Dominy and colleagues report.',
      'Kush was a power in its own right before the Egyptian conquest [@c09].',
      'The abuse of foreigners in royal texts is a convention [@c13].',
      'Wenamun is a work of literature, perhaps made from a report (Sass 2002, pp. 247–248).',
    ],
    disputed: [
      'The date and the painters of the Aegean-style frescoes at Tell el-Dab‘a [@c15] [@c16].',
      'How Egyptian Nubia became under Egyptian rule [@c06] [@c10] [@c11].',
      'Whether Punt was the later Adulis [@c20].',
      'When Wenamun was composed (Sass 2002, pp. 247–248).',
    ],
    unsupported: [
      'That conquerors from Babylonia founded the Egyptian state [@c01]. The authors themselves call the early connection “very problematical”.',
      'That one culture carried embalming round the world [@c04].',
      'That Tadukhipa was Nefertiti (Petrie 1898, p. 33). Nefertiti’s nurse was the wife of the Egyptian official Ay (ORAEC 1339).',
    ],
  },
  historiography: {
    established: [
      'The Rosetta Stone was found in the summer of 1799. Budge gives August (1913, p. 1); modern reference works give July.',
      'Cairo had a school of the ancient Egyptian language from 1865 (Yehia 2017, abstract). Ahmed Kamal was trained there (Mohamed, Yehia and Abd El-Maksoud 2020, abstract).',
      'Petrie named and praised an Egyptian helper, Ali Gabri (Ten Years’ Digging in Egypt, p. 13).',
    ],
    accepted: [
      'Young prepared the ground, and Champollion took the decisive step [@c01] [@c02].',
      'The history of the subject has been told mainly as a European one [@c12], and this is now being revised [@c14].',
      'A find without a record is lost to knowledge [@c05].',
    ],
    disputed: [
      'Whether Egyptology has treated Egypt as an exception in Africa [@c15].',
      'Whether the discipline can say what it is [@c13], and whether its ideas fit its evidence [@c11].',
      'Where antiquities belong [@c08]. This is a question of value and not of fact.',
    ],
    unsupported: [
      'That all finds are lost when local overseers lead the work [@c06]. Petrie offers no comparison.',
      'That Egyptians took no interest in ancient Egypt. Yehia (2017, abstract) calls this the prevailing view and rejects it.',
    ],
  },
};
