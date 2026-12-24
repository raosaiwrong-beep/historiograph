// Research part of the project on Maat: how the word is used, and who served the goddess.
export default {
  questions: [
    ['Does the use of Maat change between the Old and the New Kingdom, or does the record change?', 'partial', 'The counts in the first case separate the word from the kinds of text that carry it.'],
    ['Was the “priest of Maat” a judge?', 'partial', 'The title stands beside legal titles in most of the 62 texts that have it.'],
  ],
  concepts: {
    maat: { terms: [
      { key: 'biography', term: 'ḏd.n=j mꜣꜥ.t jm jri̯.n=j mꜣꜥ.t jm', lang: 'Egyptian', tradition: 'Tomb biographies', period: [-2450, -2200, 'Fifth and Sixth Dynasties'], means: '“I spoke maat there, I did maat there”', context: 'Part of a fixed formula: the dead man says that he left his town and his district after speaking and doing what is right. Maat is conduct, without a goddess and without a balance.' },
      { key: 'outside', term: 'rḏi̯.tw mꜣꜥ.t r-rw.tj', lang: 'Egyptian', tradition: 'Literature of complaint', period: [-1900, -1400, 'Middle Kingdom text, Eighteenth Dynasty copy'], means: '“maat is put outside”', context: 'Khakheperreseneb describes a land in disorder: maat is outside and wrong is inside the council hall. The image is one of place, not of weight.' },
    ], compare: [['biography', 'outside', 'partial', 'In the biography one person has done maat. In the complaint maat is a state of the land that all have lost.']] },
  },
  sources: {
    gizabio: {
      title: 'Biographical inscription on a north wall at Giza', cat: 'tomb', siglum: 'ORAEC 884', language: 'Old Egyptian', script: 'Hieroglyphic', genre: 'Tomb biography', findspot: 'Giza', dynasty: '5', date: [-2435, -2306, 'Fifth Dynasty'],
      about: 'A short example of the formula in which a tomb owner claims to have spoken and done what is right.',
      from: 'Transliteration and German translation from the corpus (Stefan Grunert), after Selim Hassan, Excavations at Gîza V (1944), pp. 240–242. The excavation report was not read.',
      passages: [{ key: 'formula', label: 'Line 1', or: [884, 0], has: 'ḏd.n', en: 'I came forth from my town, I went down from my district, after I had spoken maat there and done maat there.', com: [['textual', 'At least sixteen Old Kingdom texts of the corpus have the verb “to do” or “to say” directly with Maat in this kind of formula.'], ['interpretation', 'The corpus renders the first as truth and the second as justice. The Egyptian uses one word for both.']] }],
    },
    khakheper: {
      title: 'The words of Khakheperreseneb', cat: 'tablet', siglum: 'BM EA 5645', language: 'Middle Egyptian', script: 'Hieratic', genre: 'Literary complaint', holding: 'British Museum, London', dynasty: '18 (copy)', date: [-1550, -1400, 'Eighteenth Dynasty copy of a Middle Kingdom text'],
      about: 'A priest of Heliopolis looks for new words for the misery of the land.',
      from: 'Transliteration and German translation from the corpus. Gardiner’s first edition (1909), Kadish’s article (1973) and Parkinson’s translation (1997) were not read.',
      passages: [{ key: 'outside', label: 'Recto 11', or: [267, 23, 24], has: 'mꜣꜥ,t', en: 'Maat is put outside; wrong is within the council hall.', com: [['interpretation', '“Wrong” is jsf.t, the regular opposite of Maat. The pair stands in the Pyramid Texts already, where King Unas puts Maat in the place of wrong (Spell 249).']] }],
    },
    mentuhotepst: {
      title: 'Stela of the vizier Mentuhotep', cat: 'stela', siglum: 'Cairo CG 20539', language: 'Middle Egyptian', script: 'Hieroglyphic', genre: 'Biographical stela', findspot: 'Abydos', holding: 'Egyptian Museum, Cairo', dynasty: '12', reign: 'Senwosret I', date: [-1956, -1911, 'Reign of Senwosret I'],
      about: 'The vizier lists his offices and his virtues. He is “speaker of Nekhen” and “priest of Maat”, gives laws, and is compared with a balance.',
      from: 'Transliteration and English translation from the corpus.',
      passages: [{ key: 'vizier', label: 'Section I.b.2', or: [82, 66, 68], has: 'ḥm-nṯr-Mꜣꜥ,t', corpusLanguage: 'English' }],
    },
    gurobcourt: {
      title: 'Record of a lawsuit of the reign of Akhenaten', cat: 'papyrus', siglum: 'pBerlin 9785', language: 'Late Egyptian', script: 'Hieratic', genre: 'Legal record', findspot: 'Gurob', holding: 'Ägyptisches Museum, Berlin', dynasty: '18', reign: 'Akhenaten', date: [-1350, -1334, 'Reign of Akhenaten'],
      about: 'A dispute about payment ends with the verdict of a local court. Two priests and an officer sit as judges.',
      from: 'Transliteration and German translation from the corpus.',
      passages: [{ key: 'verdict', label: 'Line 17', or: [242, 10], has: 'mꜣꜥ', en: '[Spoken by the court] of judges: Mesesia is right, Hat is wrong.', com: [['textual', 'The verdict uses the adjective from the same root as Maat, mꜣꜥ, “right”, against ꜥḏꜣ, “wrong”. The goddess is not mentioned.']] }],
    },
  },
  findings: {
    verbs: {
      title: 'What people do with Maat', question: 'Which verbs take Maat, and does that change from period to period?', table: 'maat',
      queries: [['Maat', ['mꜣꜥ.t#66620']], ['wrong, jsf.t', ['jzf.t#31500']], ['falsehood, grg', ['grg#168040']]],
      reading: '“Doing maat” is common in every period. Two uses grow. In the Old Kingdom only kings and gods of the Pyramid Texts “live on maat”; in the New Kingdom the dead of the Book of the Dead and Akhenaten do so as well. “Giving” or “raising” Maat to a god is almost unknown before the New Kingdom, where it becomes a rite of the king. The two words for the opposite also spread late: {1.0} Old Kingdom text has jsf.t against {1.2} of the Middle and {1.4} of the New Kingdom.',
      limits: 'The kinds of text change too. The New Kingdom part of the corpus is full of Books of the Dead and temple texts, the Old Kingdom part of tomb inscriptions with fixed titles. A verb was counted only when it stands directly before Maat, so other constructions are missed.',
      known: 'Teeter dates the scene of presenting Maat to the reign of Thutmose III. The count of verbs was made for this project.',
      examples: [['884', '“I spoke maat there, I did maat there”, Giza, Fifth Dynasty.'], ['1248', 'Pyramid Texts, Spell 573: the sons of Horus “live on maat”.'], ['82', 'Mentuhotep: “in order to do justice for him”.'], ['1405', 'Hymn to Osiris in the Book of the Dead of Nebseni: “sole god who lives on maat”.']],
      refs: [['teeter', 'p. 7']], on: ['gizabio/formula', 'khakheper/outside'],
    },
    priests: {
      title: 'Priests of Maat', question: 'Who had the title “priest of Maat”, and what else did these men do?', queries: [['priest of Maat (ḥm-nṯr)', ['ḥm-nṯr-Mꜣꜥ.t#850020']], ['wab priest of Maat', ['wꜥb-n-Mꜣꜥ.t#853149']]],
      reading: 'The title stands in {0} texts, {0.0} of them from the Old Kingdom. The same people are “senior administrator of the province” in 22 texts, “support of the people” in 20, “pillar of Kenmut” in 18 and “great one of the ten of Upper Egypt” in 15. Six are keepers of the secrets of judgment. In all five Middle Kingdom texts “priest of Maat” follows directly on “speaker of Nekhen”, as if the two were one title.',
      limits: 'Texts were counted and not persons: one false door may give three texts. The translation of several of these titles is uncertain.',
      known: 'Teeter, following Strudwick, already says that the title belonged to legal officials. The list of accompanying titles from the whole corpus was made for this project.',
      examples: [['82', 'The vizier Mentuhotep.'], ['349', 'Wepwawet-aa, under Senwosret I and Amenemhat II.'], ['1335', 'Hor, under Senwosret I, sent to collect taxes in Upper Egypt.'], ['933', 'A Ramesside letter in which people make fun of the wab priest of Maat.']],
      refs: [['teeter', 'p. 2']], on: ['mentuhotepst/vizier'], claims: ['c09'],
    },
  },
  cases: [
    {
      title: 'Did the idea of Maat change, or only the texts that survive?', question: 'Maat is named in every period. The things done with it differ. Is that a history of an idea?',
      background: 'Breasted wrote a history of conscience in which Maat grows from personal conduct to national and cosmic order. The corpus makes it possible to count uses. Counting, however, counts texts, and the kinds of text differ from period to period.',
      answers: [
        ['The idea developed', 'From personal conduct in the tombs to cosmic order and ritual.', 'Breasted', { claims: ['c06'], refs: [['development', 'p. 166']] }],
        ['The idea was there from the start', 'The Pyramid Texts already have Maat set in the place of wrong. Later texts say more about it.', 'Supported by Unas, Spell 249'],
        ['We see different kinds of text', 'Tombs speak of conduct, temples of offerings and literature of disorder, in each period in which they survive.', 'The reading that the counts suggest'],
      ],
      evidence: [
        { t: 'Old Kingdom biographies say “I spoke maat, I did maat”.', r: '+=+', why: 'Conduct comes first in the tombs. The genre is about conduct.', on: ['gizabio/formula'], find: ['verbs'] },
        { t: 'Unas puts Maat in the place of wrong in the Island of Fire.', r: '-+=', why: 'In a royal text of the late Fifth Dynasty Maat is already order against disorder.', refs: [['development', 'p. 174, note 3', 'Breasted on § 265 of the Pyramid Texts: “truth” and “falsehood”']] },
        { t: 'The opposite word jsf.t is found in one Old Kingdom text, ten Middle Kingdom and thirty-seven New Kingdom texts.', r: '+-+', why: 'The pair becomes common with literature and the Book of the Dead. The Old Kingdom part of the corpus is the largest, but its texts are short and formulaic.', find: ['verbs'] },
        { t: '“Giving” Maat to a god is almost only New Kingdom and later.', r: '+-=', why: 'This is a real novelty in ritual. Teeter dates the scene to Thutmose III, after year 24.', refs: [['teeter', 'p. 7']], find: ['verbs'] },
        { t: 'Khakheperreseneb says that Maat has been put outside and wrong is in the council hall.', r: '+=+', why: 'Social disorder is the theme of a genre that does not survive from the Old Kingdom.', on: ['khakheper/outside'] },
        { t: 'A court of the reign of Akhenaten says “right” and “wrong” with the plain adjective.', r: '=.+', why: 'In a legal document the noun is not needed. What the word means depends on where it is written.', on: ['gurobcourt/verdict'] },
      ],
      history: [
        [1912, '1912', 'Breasted places the birth of moral ideas in the tombs and the idea of justice in the Middle Kingdom.', 'framing', 'He writes a development of religion and thought, period by period.', { refs: [['development', 'p. 166']], claims: ['c06', 'c10'] }],
        [1997, '1997', 'Teeter studies one ritual act, the presentation of Maat, from its first example.', 'new-method', 'She collects scenes and dates them, instead of tracing an idea through literature.', { refs: [['teeter', 'pp. 1–10']], claims: ['c14'] }],
        [2020, '21st century', 'Recent authors discuss Maat as ethics and as a justification of power beside other traditions.', 'framing', 'The question becomes comparative.', { claims: ['c15', 'c16'] }],
      ],
      assessment: 'One change is real: the presentation of Maat by the king is a ritual of the New Kingdom. For the rest, the counts follow the kinds of text. A growth of the idea from private conduct to cosmic order cannot be shown, because royal and private texts of the Old Kingdom already use the word differently at the same time.',
      unresolved: ['Whether a verb changes its share within one genre, for example within tomb biographies from the Sixth to the Eighteenth Dynasty.', 'Whether “living on maat” was ever said of a private person before the New Kingdom.'],
      steps: ['Open the counts of verbs and choose one genre.', 'Compare tomb biographies of the Sixth and the Eighteenth Dynasty only.', 'Read the examples of “to live on” and note who the subject is.', 'Repeat the count with jsf.t.'],
      decisive: ['The same genre in both periods with a different use.', 'An Old Kingdom scene in which a king offers Maat.'],
      inaccessible: ['Assmann, Ma’at (1990), and Karenga, Maat, the Moral Ideal in Ancient Egypt (2004), were not available.', 'Of Teeter’s book only pp. 1–10 were read.'],
    },
    {
      title: 'Was the priest of Maat a judge?', question: 'The title looks religious. The men who bore it were administrators. Was there a cult, a court, or only a title?',
      background: 'Early books inferred a cult of the goddess from the title. The project quotes a claim that she had none. The corpus makes it possible to look at the other titles of the same men.',
      answers: [
        ['A priest in the proper sense', 'He served the goddess in a cult.', 'The literal meaning'],
        ['A title of judges', 'The goddess stands for the law, and the “priest” is an official of the courts.', 'Strudwick, as reported by Teeter', { refs: [['teeter', 'p. 2']] }],
        ['A mark of rank', 'It came with a set of titles and did not name a task.', 'Considered here'],
      ],
      evidence: [
        { t: 'In 22 of 62 texts the man is also “senior administrator of the province”, in 20 “support of the people”.', r: '-++', why: 'The title comes in a fixed group with administrative and legal titles. That suits a career of judges, and also a parcel of ranks.', find: ['priests'] },
        { t: 'Six texts add “keeper of the secrets of judgment”, and four “overseer of the great hall”.', r: '.+=', why: 'These titles name courts directly. They are a minority.', find: ['priests'] },
        { t: 'In the Middle Kingdom the title follows “speaker of Nekhen”, for a vizier as well as for lesser officials.', r: '-++', why: 'Mentuhotep “gives the laws”. The others are sent to collect taxes or to look after a temple.', on: ['mentuhotepst/vizier'], find: ['priests'] },
        { t: 'No temple of Maat is known before the New Kingdom.', kind: 'archaeological', r: '-++', why: 'A priest without a temple is unlikely, though a cult could have been held elsewhere.', refs: [['pm2', 'pp. 11–13', 'the temple at Karnak-North'], ['teeter', 'p. 2']] },
        { t: 'In the New Kingdom there is a temple, and a wab priest of Maat is named in a Ramesside letter.', r: '+-.', why: 'Now the title does belong to a cult. It is a different title and a different time.', refs: [['pm2', 'pp. 11–13']], find: ['priests'] },
        { t: 'The judges of a court under Akhenaten are two wab priests and an officer. None has a title of Maat.', r: '.-=', why: 'By then judging did not depend on that title.', on: ['gurobcourt'] },
      ],
      history: [
        [1906, '1906', 'Petrie says that Maat, though a goddess, had no cult of her own.', 'criticism', 'He separates the figure in the scenes from a temple with a priesthood.', { claims: ['c09'] }],
        [1972, '1972', 'Porter and Moss record the remains of a temple of Maat at Karnak-North, with work of Amenhotep III.', 'new-evidence', 'The statement that she had no cult can no longer be general.', { refs: [['pm2', 'pp. 11–13']] }],
        [1985, '1985', 'Strudwick links the Old Kingdom title with legal officials.', 'new-method', 'He studies series of titles instead of single words. Known here through Teeter.', { refs: [['teeter', 'p. 2']] }],
      ],
      assessment: 'For the Old and Middle Kingdom the legal and administrative setting is well supported. That the title named the work of a judge is likely for some and not shown for all. The New Kingdom cult is a separate matter and should not be read back.',
      unresolved: ['How many persons stand behind the 62 texts.', 'What the men with the title did in court. No record of a trial names one of them in this function among the texts examined.'],
      steps: ['Open the finding and sort the texts by place.', 'Count persons instead of texts.', 'Compare officials with the same group of titles but without “priest of Maat”.', 'Read Strudwick, The Administration of Egypt in the Old Kingdom (1985), on the judicial titles.'],
      decisive: ['A legal document that names a priest of Maat as judge.', 'An offering list or temple inventory for a cult of Maat in the Old Kingdom.'],
      inaccessible: ['Strudwick (1985) was not available and is quoted through Teeter.'],
    },
  ],
  connections: [
    ['source:mentuhotepst', 'joins law and the priesthood of', 'name:goddess', 'attested', '“Priest of Maat, who gives the laws”: the two stand in one sequence.', { against: 'The sequence lists merits. It does not say that one follows from the other.', on: ['mentuhotepst/vizier'] }],
    ['source:mentuhotepst', 'compares the good official with', 'concept:balance', 'supported', 'The same stela and the Eloquent Peasant use the balance for the just official.', { on: ['mentuhotepst', 'peasant/balance'] }],
    ['source:khakheper', 'shares the pair Maat and wrong with', 'source:peasant', 'supported', 'Both are Middle Kingdom compositions in which Maat is missing from the place where judgment is given.', { against: 'The first survives only in an Eighteenth Dynasty copy.', on: ['khakheper/outside', 'peasant/norm'] }],
    ['source:gizabio', 'is an earlier form of the declaration in', 'source:bd125', 'inferred', 'The tomb owner says what good he has done, and the Book of the Dead lets him say before the gods what wrong he has not done.', { against: 'No text shows the step from one to the other, and the setting is different: visitors to a tomb, gods in a hall.', on: ['gizabio/formula', 'bd125/measures'] }],
    ['source:gurobcourt', 'gives its verdict with a word from the root of', 'concept:maat', 'attested', 'The verdict “is right” uses the adjective from the same root.', { on: ['gurobcourt/verdict'] }],
    ['name:rensi', 'acts, as a judge in the king’s name, for', 'concept:kingship', 'inferred', 'He passes the peasant’s speeches to the king and keeps the petitioner waiting on the king’s order.', { against: 'The tale leaves open whether this is justice or its delay.', on: ['peasant/balance'] }],
  ],
  comparisons: [
    {
      title: 'Maat in five kinds of text', question: 'What does the word refer to in each kind of text?',
      units: [['bio', 'Tomb biography', 'Fifth Dynasty'], ['wisdom', 'Teaching and tale', 'Middle Kingdom'], ['lament', 'Complaint', 'Middle Kingdom'], ['law', 'Court record', 'Eighteenth Dynasty'], ['dead', 'Book of the Dead 125', 'New Kingdom']],
      rows: [
        ['Who has or does it', { bio: ['The tomb owner.', 'attested', { on: ['gizabio/formula'] }], wisdom: ['The official, or he fails to.', 'attested', { on: ['peasant/balance'] }], lament: ['Nobody; it is outside.', 'attested', { on: ['khakheper/outside'] }], law: ['The party that wins.', 'attested', { on: ['gurobcourt/verdict'] }], dead: ['The dead person, and the gods who live on it.', 'attested', { on: ['bd125/measures'], find: ['verbs'] }] }],
        ['Opposite', { bio: ['Not named in the formula.', 'attested', { on: ['gizabio/formula'] }], wisdom: ['Falsehood and wrong.', 'supported', { on: ['peasant/eternity'] }], lament: ['Wrong, jsf.t.', 'attested', { on: ['khakheper/outside'] }], law: ['ꜥḏꜣ, “wrong”.', 'attested', { on: ['gurobcourt/verdict'] }], dead: ['jsf.t and false measures.', 'attested', { on: ['bd125/measures'] }] }],
        ['Image', { bio: ['None.', 'attested', { on: ['gizabio/formula'] }], wisdom: ['The balance and the plumb line.', 'attested', { on: ['peasant/balance'] }], lament: ['Inside and outside.', 'attested', { on: ['khakheper/outside'] }], law: ['None.', 'attested', { on: ['gurobcourt/verdict'] }], dead: ['The weighing of the heart.', 'supported', { on: ['bd125'] }] }],
      ],
      reading: 'In these five texts the image of the balance belongs to literature and to the judgment of the dead. The biography and the court record, where right conduct is claimed or decided, do without it. An account of Maat that begins with the balance would, on this evidence, begin with a literary image.',
      limits: 'One text stands for each kind. The choice follows what could be read in full.',
    },
  ],
  gaps: [
    { title: 'Accounts and Maat are seldom read together', why: 'The words for correct reckoning link the mathematical papyri with moral literature, but among the works quoted here only Peet’s one paragraph of 1923 follows the link.', limits: 'Few works are quoted, and recent studies of Maat are known here only by abstract. Of Emily Teeter’s The Presentation of Maat only the introduction was read; the books of Jan Assmann (Ma’at) and Maulana Karenga (Maat, the Moral Ideal in Ancient Egypt) were not. The connection may well have been studied elsewhere.', next: 'Start from the corpus: eight of its texts contain tp-ḥsb, and in five of them Maat is named as well. All five are copies of the Eloquent Peasant and of Ptahhotep. The Rhind Papyrus is not in the corpus. Look for further examples in tomb biographies.', claims: ['c11', 'c10'], concepts: ['norm', 'balance'], state: 'promising', known: 'Peet collected the passages for the word. Whether anyone has followed the link since could not be established.' },
    { title: 'Verbs of Maat within one genre', why: 'The counts show which verbs go with Maat in each period, but the periods differ in genre. A first step within one genre has been taken: in the biographies the receiver of maat is a god in the Old Kingdom and also the king in the Middle Kingdom.', limits: 'The corpus marks genres only in its titles. The texts would have to be sorted by hand, and the Eighteenth Dynasty biographies in it are few.', next: 'Go on with the biographies of the early Eighteenth Dynasty, and look for copies of the formula outside the corpus that name the god or the king.', claims: ['c06', 'c08'], concepts: ['maat'], state: 'partly-studied', known: 'Teeter has dated the ritual use. Biographical phrases have been collected in reference works that were not available.' },
    { title: 'The legal setting of the priest of Maat', why: 'The accompanying titles in the corpus agree with the accepted view.', limits: 'The view is Strudwick’s, of 1985. The count adds numbers and no new conclusion.', next: 'Move from texts to persons, and compare officials with the same titles who are not priests of Maat.', claims: ['c09'], concepts: ['kingship'], state: 'well-established', known: 'See Teeter 1997, p. 2, with reference to Strudwick 1985.' },
  ],
  certainty: {
    established: ['In the Old and Middle Kingdom the title “priest of Maat” stands with administrative and legal titles (62 texts of the corpus; Teeter 1997, p. 2).', 'Old Kingdom biographies use Maat of a person’s own speech and acts (ORAEC 884).'],
    disputed: ['Whether the idea of Maat developed from conduct to cosmic order. Royal and private texts of the Old Kingdom already differ in their use.'],
    unsupported: ['That every priest of Maat sat in a court. The titles show the setting and not the task.'],
  },
};
