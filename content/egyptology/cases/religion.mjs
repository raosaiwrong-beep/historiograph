// Third case of the project on religion: when Set became an enemy.
const R = 'History of religion', NU = [-1425, -1397, 'Reign of Amenhotep II'], TURIN = [-332, -30, 'Ptolemaic Period'];
export default {
  claims: [
    { id: 'c21', src: 'negating', q: 'was not done with malicious intent, but to highlight this god’s role, which was important for the context of the image', say: 'Damage to images of Set marks his part in the scene. It is no sign that his cult was being abolished.', t: 'interpretive', k: ['role'], disc: R, conf: 'moderate', n: ['seth'], note: 'Only the abstract was read. The examples on which the article rests are not known here.' },
  ],
  relations: [
    ['c21', 'c06', 'challenges-assumption', 'Petrie speaks of a time when Set was suppressed. If damage to an image can mark his part in the scene, it is no proof of suppression.'],
  ],
  sources: {
    pyramid: {
      passages: [
        { key: 'ladder', label: 'Spell 478, pyramid of Pepi I', or: [2156, 2, 4], has: 'mꜣq,t Stš', en: 'Hail to you, ladder of Set! […] Stand, ladder of Set!', com: [['textual', 'Set’s ladder takes the dead king to heaven. The same spell names a “ladder of the god” beside it.']] },
        { key: 'bound', label: 'Spell 357, pyramid of Pepi I', or: [2818, 12], has: 'Stš qꜣs', en: 'He has struck Set for you, so that he is bound.', com: [['textual', 'Horus is the one who strikes. The king is here Osiris.'], ['interpretation', 'Both spells stand in one pyramid. The king needed the ladder of the god whom another spell shows in bonds.']] }],
    },
    nubook: {
      title: 'Book of the Dead of Nu', aliases: ['pNu', 'pLondon BM EA 10477'], cat: 'papyrus', siglum: 'pLondon BM EA 10477', language: 'Middle Egyptian', script: 'Cursive hieroglyphs', genre: 'Funerary texts', findspot: 'Thebes', holding: 'British Museum, London', dynasty: '18', reign: 'Amenhotep II', date: NU,
      about: 'One of the fullest copies of the New Kingdom. It is set here beside a copy more than a thousand years later.', from: 'Transliteration from the corpus. English after its German translation.',
      passages: [
        { key: 'eye', label: 'Spell 112, line 6', or: [715, 13], has: 'jri̯.n Swtj r jr,t', en: 'See, my eye is like that wound which Set gave to my eye.', com: [['textual', 'Horus is speaking.']] },
        { key: 'bowl', label: 'Spell 134, line 14', or: [1005, 18], has: 'Ꜣs,t Swtj Nb,t-ḥw,t', en: 'To be recited over a falcon that stands with the White Crown on its head, with Atum, Shu, Tefnut, Geb, Nut, Osiris, Isis, Set and Nephthys drawn in ochre on a new bowl and put into this boat, together with an image of this transfigured one whose excellence you wish, anointed with heknu oil.', com: [['textual', 'An instruction for a rite. Set has his place among the nine gods of Heliopolis.']] }],
    },
    turinbook: {
      title: 'Book of the Dead of Iufankh', aliases: ['pTurin 1791'], cat: 'papyrus', siglum: 'pTurin Museo Egizio 1791', language: 'Middle Egyptian', script: 'Hieroglyphic', genre: 'Funerary texts', findspot: 'Thebes', holding: 'Museo Egizio, Turin', dynasty: 'Ptolemaic', date: TURIN,
      about: 'The long copy from which modern scholars took the numbers of the spells. It exchanges the name of Set in some places and keeps it in many more.', from: 'Transliteration from the corpus. English after its German translation.',
      passages: [
        { key: 'eye', label: 'Spell 112, line 4', or: [1037, 11], has: 'jri̯.tn Jnp,w r jr,t', en: 'See, my eye is like this blow that Anubis gave to my eye.', com: [['textual', 'The wound is the same and the culprit is another.']],
          cruxes: [{ kind: 'interpretation', at: 'Jnp,w', q: 'Why does Anubis stand where the older copy has Set?', certainty: 'uncertain', options: [
            { text: 'The scribe avoided the name of an enemy', why: 'In spell 134 and spell 96 of the same papyrus the name is also missing where the copy of Nu has it.', find: ['setcopies'] },
            { text: 'A slip, or a different model', why: 'Four sentences later the older copy has Set turn into a pig. A scribe who wished to avoid him would have to rewrite the story.', on: ['nubook/eye'] }] }] },
        { key: 'bowl', label: 'Spell 134, line 8', or: [2352, 14], has: 'Wsjr Ḥr,w ꜣs,t Nb,t-ḥw,t', en: 'To be recited over a falcon in the boat, with the White Crown on its head, and an image of Atum, Shu, Tefnut, Geb, Nut, Osiris, Horus, Isis and Nephthys, drawn in Nubian ochre on a new bowl and put into this boat, together with an image of this transfigured one, whose body is of cedar wood, anointed with ointment of the god’s flesh and with heknu oil. It is put at the back of these gods.', com: [['textual', 'Horus fills the empty place, and there are nine again. Three sentences earlier the same spell still speaks of the “gang of Set”.']] },
        { key: 'iam', label: 'Spell 8, line 3', or: [12974, 9], has: 'jnk Swtj', en: 'I am Set, who is among the gods.', com: [['textual', 'The dead man speaks. The New Kingdom copy ORAEC 4004 has the same sentence.']] }],
    },
    bremner: {
      title: 'Papyrus Bremner-Rhind', aliases: ['pBM EA 10188'], cat: 'papyrus', siglum: 'pBM EA 10188', language: 'Middle Egyptian', script: 'Hieratic', genre: 'Temple rituals', findspot: 'Thebes', holding: 'British Museum, London', date: [-325, -300, 'Last quarter of the 4th century BCE'],
      about: 'One roll with songs for Osiris and rites against the serpent Apophis. Set is an enemy in the first and a weapon in the second.', from: 'Transliteration from the corpus. English after its German translation.',
      passages: [
        { key: 'punished', label: 'Songs of Isis and Nephthys, 2,19', or: [11, 42], has: 'ḏw nb jri̯.n', en: 'Set ⟨is punished (?)⟩ for all the evil that he has done.', com: [['textual', 'The verb is supplied by the editors.']] },
        { key: 'lance', label: 'Book of overthrowing Apophis, 23,22', or: [3, 158], has: 'mtꜣ n Stš', en: 'The lance of Set is in your neck!', com: [['textual', 'The words are spoken to Apophis. Set fights on the side of the sun.']] }],
    },
  },
  findings: {
    setcopies: {
      title: 'Does a late copy leave out the name of Set?', question: 'Was Set removed from the Book of the Dead when he became an enemy?', table: 'setcopies', weight: 'supported', queries: [['Set by period', ['Stẖ#148520']]],
      how: { steps: ['Take the spells that the corpus has both from the New Kingdom and from the papyrus Turin 1791.', 'Mark each copy that has the name.', 'Read the two versions of every spell in which only one has it.', 'Keep apart a name that was exchanged and a spell that is simply shorter.'], set: [['Name', 'all spellings of Set, one lemma'], ['Copies', 'one Ptolemaic papyrus against all New Kingdom copies']], covers: '138 spells.', run: 'scripts/corpus-tables.mjs, table “setcopies”; the readings were made by hand', vary: 'The table alone would suggest six omissions. Reading leaves two of them, and finds a third in a spell that the table counts as unchanged.' },
      reading: 'No. Twenty-four spells have the name in both ages. Of the six that have it only in the older copies, two show another god in the same sentence: Anubis in spell 112 and Thoth in spell 96. The other four, 65, 137, 151 and 153, are shorter or different versions in Turin, so the missing name proves nothing there. A third exchange is hidden among the twenty-four: in the list of spell 134 Horus stands where Set stood, while the name is kept elsewhere in the spell. In spell 42 “variant: Thoth” is added and Set is kept.',
      limits: 'One late papyrus stands for a whole age. Its model is unknown, and an exchange may be much older than the copy.', known: 'The proscription of Set in the first millennium is an old subject of research. Arp-Neumann (2021) disputes what it means. Whether these three places have been discussed was not established.',
      examples: [['1037', 'Spell 112 with Anubis.'], ['3976', 'Spell 96 with Thoth, and “variant: the king”.'], ['816', 'Spell 42: “Set, variant: Thoth”.'], ['455', 'Spell 39: “I am Set”, unchanged.']],
      on: ['nubook/eye', 'turinbook/eye', 'nubook/bowl', 'turinbook/bowl', 'turinbook/iam'], refs: [['negating', 'Abstract']],
    },
  },
  cases: [{
    title: 'When did Set become an enemy?', question: 'Was Set once a respected god who fell, or was he dangerous and useful from the beginning?',
    background: 'Set kills Osiris and wounds the eye of Horus. He also gives strength to kings and defends the boat of the sun. Older histories set these sides one after the other and looked for the moment of his fall. Breasted wrote in 1912 that the sources do not disclose it.',
    answers: [
      ['He fell once, early', 'Set stood level with Horus until he was drawn into the myth of Osiris.', 'Breasted, and in part Petrie', { refs: [['development', 'p. 41']], claims: ['c05', 'c06'] }],
      ['Both sides were there throughout', 'The occasion decides. In a rite for Osiris he is the murderer, in a fight against chaos he is wanted.', 'Arp-Neumann (2021) for the late images', { claims: ['c21'] }],
      ['The first millennium turned against him', 'His name and images were suppressed when he had come to stand for foreign enemies.', 'The older account of a “proscription”, as reported by Arp-Neumann', { refs: [['negating', 'Abstract']] }],
    ],
    evidence: [
      { t: 'In the pyramid of Pepi I one spell greets the ladder of Set and another shows him bound.', r: '-+-', why: 'The two attitudes stand in one monument of about 2300 BCE. If there was a fall, it lies before the first long texts.', on: ['pyramid/ladder', 'pyramid/bound'] },
      { t: 'The Pyramid Texts contain sentences in which he and Horus act together for the king.', r: '+=.', why: 'Breasted took them for the older layer. That one is older is his inference, for both kinds were cut at the same time.', claims: ['c05', 'c06'], on: ['pyramid/ladder'] },
      { t: 'In the tale of Horus and Set the sun god wants to give him the office of Osiris.', r: '-+=', why: 'He is strong, comic and in the wrong, and he remains one of the gods.', on: ['contendings/office'] },
      { t: 'Poets of Ramesses II address the king with the words “You are Set, Baal in person”.', r: '-+=', why: 'No one flatters a king with the name of an outlaw. The occasion is war (ORAEC 112, sentence 239).', refs: [[null, 'ORAEC 112, Poem of the Battle of Qadesh, § 298']] },
      { t: 'In a Ptolemaic Book of the Dead three spells have another god where a copy of the New Kingdom has Set.', r: '.=+', why: 'This is what suppression would look like. It touches three places.', find: ['setcopies'], on: ['turinbook/eye', 'turinbook/bowl'] },
      { t: 'The same papyrus keeps his name in twenty-four spells, also where the dead man says “I am Set”.', r: '.+-', why: 'A scribe with orders to remove him would have begun here.', find: ['setcopies'], on: ['turinbook/iam'] },
      { t: 'A roll of about 300 BCE punishes Set in one text and uses his lance against Apophis in the next.', r: '-+-', why: 'The double role is as clear at the end as it was in the pyramids.', on: ['bremner/punished', 'bremner/lance'] },
      { t: 'Many of his images and names were damaged.', kind: 'archaeological', r: '.=+', why: 'The damage is a fact. Hatred is one explanation, and marking his part in the scene is another.', refs: [['negating', 'Abstract']], claims: ['c21'] },
    ],
    history: [
      [1912, '1912', 'Breasted separates a solar Set, equal to Horus, from the murderer of Osiris.', 'framing', 'He reads the Pyramid Texts as layers of two religions.', { claims: ['c05'], refs: [['development', 'p. 41']] }],
      [1967, '1967', 'Herman te Velde publishes the standard monograph, Seth, God of Confusion.', 'rereading', 'Its argument is not reported here, because it was not read.', { refs: [[null, 'H. te Velde, Seth, God of Confusion, 1967, not read']] }],
      [2021, '2021', 'Arp-Neumann denies that damage to his images shows malice.', 'criticism', 'The author asks how an intention can be read from a damaged surface.', { claims: ['c21'] }],
    ],
    assessment: 'The question looks for a date and the texts do not give one. In the pyramid of Pepi I and in a papyrus two thousand years younger, Set is enemy and helper in the same collection. What changed is the share of the two and the care taken with his name. The Turin papyrus shows such care in three places and none in twenty-four. An early fall, as Breasted supposed, cannot be excluded, but it would lie before the first long texts and nothing read here requires it.',
    unresolved: ['Whether the exchanges in the Turin papyrus were made by its scribe or were already in his model.', 'How the cult of Set fared in his own towns in the first millennium. Funerary papyri do not say.', 'Whether damage to his images can be dated at all.'],
    steps: ['Read spells 112 and 134 in the copies of Nu and of Turin side by side.', 'Search the corpus for Set and sort the texts by kind, before looking at their dates.', 'For each hostile sentence, note who speaks and on what occasion.'],
    decisive: ['Several dated papyri between Nu and Turin that show when a name was exchanged.', 'A decree or temple account that ends a cult of Set.'],
    inaccessible: ['Te Velde (1967) was not available. Arp-Neumann (2021) was read in the abstract only.'],
  }],
  foundations: {
    setlayers: { kind: 'assumption', title: 'The friendly spells are the older ones', says: 'Pyramid Texts that honour Set come from a time before the myth of Osiris took him in.', standing: 'inferred', refs: [['development', 'p. 41']], on: ['pyramid/ladder', 'pyramid/bound'], else: ['Both kinds belong to one time and to different rites.'], wrong: 'There is no trace of a fall.' },
    turinmodel: { kind: 'assumption', title: 'The Ptolemaic scribe changed the name himself', says: 'Where Turin 1791 has another god, the change belongs to its own age.', standing: 'hypothetical', find: ['setcopies'], else: ['He copied an older roll that already had the other name.'], wrong: 'The three exchanges say nothing about the Ptolemaic Period.' },
  },
  rests: { 3: { 2: ['setlayers'], 5: ['turinmodel'] } },
  arguments: {
    3: [
      { steps: [
        ['Some Pyramid Texts let Set help the king, and others treat him as an enemy.', 'attested', [], { ev: [1] }],
        ['The friendly ones are older.', 'inferred', [], { ev: [2], rests: ['setlayers'] }],
        ['Set became an enemy before the pyramids were inscribed.', 'possible', [1, 2]],
      ],
        against: [[2, 'All were carved at the same time, and no dated text shows the supposed earlier state.', undefined, { on: ['pyramid/ladder', 'pyramid/bound'] }]],
        weak: ['The age of a spell is judged from the view of Set that it is then used to prove.'] },
      { steps: [
        ['Helper and enemy stand together in one pyramid.', 'attested', [], { ev: [1] }],
        ['They stand together in one roll of about 300 BCE.', 'attested', [], { ev: [7] }],
        ['Between them he is honoured in war and judged in tales.', 'attested', [], { ev: [3, 4] }],
        ['His part depends on the occasion and not on the date.', 'probable', [1, 2, 3]],
      ],
        against: [[4, 'A god can keep old roles in copied rituals after people have ceased to worship him.', 'True, and so temple and private documents are needed. They were not studied here.', { on: ['bremner/lance'] }]],
        weak: ['The texts are nearly all religious. They show what could be recited and not what people felt.'] },
      { steps: [
        ['Three Ptolemaic spells have another god in his place.', 'attested', [], { ev: [5] }],
        ['The scribe or his age made the change.', 'hypothetical', [], { rests: ['turinmodel'] }],
        ['His images were damaged.', 'supported', [], { ev: [8] }],
        ['The first millennium turned against him as a whole.', 'leap', [1, 2, 3]],
      ],
        against: [[4, 'The same papyrus writes his name in twenty-four other spells.', undefined, { find: ['setcopies'], on: ['turinbook/iam'] }], [3, 'Damage can have a purpose within the rite.', undefined, { claims: ['c21'] }]],
        weak: ['Three places in one papyrus are too few for a movement.'] },
    ],
  },
  literal: {
    'pyramid/ladder': 'Greeting to you, ladder (of) Set! […] Stand, ladder (of) Set!',
    'pyramid/bound': 'He has struck for you Set, (he being) bound.',
    'nubook/eye': 'Look you, my eye (is) like that wound that Set did against my eye.',
    'turinbook/eye': 'Look you, my eye (is) like this wound that Anubis did against my eye.',
    'turinbook/iam': 'I (am) Set who-is-in (the) gods.',
    'bremner/punished': 'Set ⟨is punished (?)⟩ as (for) every evil that he did.',
    'bremner/lance': '(The) lance of Set (is) upon your neck.',
  },
  language: {
    'pyramid/bound': [['grammar', 'qꜣs', 'Taken by the editors as a stative, “being bound”. It describes the state that follows the blow.']],
    'nubook/eye': [['grammar', 'jri̯.n Swtj', 'Relative form of the past: “that Set did”.']],
    'turinbook/eye': [['grammar', 'jri̯.tn', 'Late spelling of the same relative form. The verb has not changed. Only its subject has.']],
    'turinbook/iam': [['grammar', '(j)m(,j)', 'Adjective from the preposition m, “being in”. Read by the editors. The group could also be the plain preposition, “I am Set among the gods”.']],
    'bremner/lance': [['lexicon', 'mtꜣ', 'A lance. It is the weapon with which Set stands at the prow of the sun boat.']],
  },
  gaps: [{ title: 'Where exactly late scribes avoided the name of Set', why: 'Comparison of two copies shows three exchanged names among some thirty spells.', limits: 'The result depends on one Ptolemaic papyrus.', next: 'Add dated copies from the Twenty-first Dynasty to the Saite Period and record, spell by spell, whether the name is kept, exchanged or damaged.', claims: ['c21'], concepts: ['role'], state: 'partly-studied', known: 'The proscription is much discussed (Arp-Neumann 2021, abstract). A comparison spell by spell was not found in the works read. The Totenbuch-Projekt may already hold the data.' }],
  connections: [
    ['source:turinbook', 'has other gods where Set stood in', 'source:nubook', 'attested', 'Spells 112 and 134 differ in this point (ORAEC 715 and 1037, 1005 and 2352).', { against: 'The Turin papyrus was not copied from that of Nu. Many hands lie between them.', on: ['nubook/eye', 'turinbook/eye', 'nubook/bowl', 'turinbook/bowl'] }],
    ['source:bremner', 'keeps both roles of', 'name:seth', 'attested', 'He is punished in one text of the roll and fights Apophis in another.', { on: ['bremner/punished', 'bremner/lance'] }],
  ],
  certainty: {
    established: ['Set is both helper and enemy in the pyramid of Pepi I (ORAEC 2156, 2818) and in a papyrus of about 300 BCE (ORAEC 11, 3).'],
    accepted: ['Set was honoured by kings of the Nineteenth Dynasty (ORAEC 46, 112).'],
    disputed: ['Whether damage to his images shows hostility (against it Arp-Neumann 2021, abstract).'],
    unsupported: ['That Set was removed from the Book of the Dead. The Turin papyrus names him in twenty-four of the spells compared.'],
  },
};
