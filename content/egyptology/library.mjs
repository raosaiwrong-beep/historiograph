// Works quoted in the Egyptology demonstration projects.
// `text` names the transcription or scan from which quotations are cut (see scripts/source-texts.mjs).
// Bibliographic details were read from the title pages of those copies.
const p = (family, given) => ({ family, given });
const PETRIE = p('Petrie', 'W. M. Flinders'), BREASTED = p('Breasted', 'James Henry'), BUDGE = p('Budge', 'E. A. Wallis'), WEIGALL = p('Weigall', 'Arthur E. P.'), ERMAN = p('Erman', 'Adolf'), SAYCE = p('Sayce', 'Archibald Henry');

export const BOOKS = {
  // Ancient authors in public-domain translations
  herodotus: { text: 'g:2131', type: 'primary-source', title: 'An Account of Egypt (Histories, Book II)', authors: [p('Herodotus')], translators: [p('Macaulay', 'G. C.')], year: -430, yearLabel: 'c. 430 BCE', editionYear: 1890, language: 'English', originalLanguage: 'Ancient Greek' },
  timaeus: { text: 'g:1572', type: 'primary-source', title: 'Timaeus', authors: [p('Plato')], translators: [p('Jowett', 'Benjamin')], year: -360, yearLabel: 'c. 360 BCE', editionYear: 1892, language: 'English', originalLanguage: 'Ancient Greek' },
  phaedrus: { text: 'g:1636', type: 'primary-source', title: 'Phaedrus', authors: [p('Plato')], translators: [p('Jowett', 'Benjamin')], year: -370, yearLabel: 'c. 370 BCE', editionYear: 1892, language: 'English', originalLanguage: 'Ancient Greek' },
  strabo: { text: 'g:44886', type: 'primary-source', title: 'The Geography of Strabo, vol. III', authors: [p('Strabo')], translators: [p('Hamilton', 'H. C.'), p('Falconer', 'W.')], year: 20, yearLabel: 'c. 20 CE', editionYear: 1857, language: 'English', originalLanguage: 'Ancient Greek' },
  apion: { text: 'g:2849', type: 'primary-source', title: 'Against Apion', authors: [p('Josephus', 'Flavius')], translators: [p('Whiston', 'William')], year: 95, yearLabel: 'c. 95 CE', editionYear: 1737, language: 'English', originalLanguage: 'Ancient Greek' },
  diogenes: { text: 'g:57342', type: 'primary-source', title: 'The Lives and Opinions of Eminent Philosophers', authors: [p('Diogenes Laertius')], translators: [p('Yonge', 'C. D.')], year: 230, yearLabel: '3rd century CE', editionYear: 1853, language: 'English', originalLanguage: 'Ancient Greek' },
  // Nineteenth and early twentieth century
  young: { text: 'g:74347', type: 'book', title: 'An Account of Some Recent Discoveries in Hieroglyphical Literature, and Egyptian Antiquities', authors: [p('Young', 'Thomas')], year: 1823, publisher: 'John Murray', place: 'London', language: 'English' },
  champollion: { text: 'a:prcisdusystm00cham', type: 'book', title: 'Précis du système hiéroglyphique des anciens Égyptiens', authors: [p('Champollion', 'Jean-François')], year: 1824, publisher: 'Treuttel et Würtz', place: 'Paris', language: 'French' },
  tenyears: { text: 'g:52570', type: 'book', title: 'Ten Years’ Digging in Egypt, 1881–1891', authors: [PETRIE], year: 1892, place: 'London', language: 'English' },
  life: { text: 'a:lifeinancientegy00ermauoft', type: 'book', title: 'Life in Ancient Egypt', authors: [ERMAN], translators: [p('Tirard', 'H. M.')], year: 1885, editionYear: 1894, edition: 'English translation of 1894; first published in German in 1885', publisher: 'Macmillan', place: 'London', language: 'English', originalLanguage: 'German' },
  wiedemann: { text: 'g:48875', type: 'book', title: 'The Ancient Egyptian Doctrine of the Immortality of the Soul', authors: [p('Wiedemann', 'Alfred')], year: 1895, publisher: 'H. Grevel & Co.', place: 'London', language: 'English' },
  amarnaletters: { text: 'a:syriaandegyptfr00petrgoog', type: 'book', title: 'Syria and Egypt from the Tell el Amarna Letters', authors: [PETRIE], year: 1898, publisher: 'Methuen & Co.', place: 'London', language: 'English' },
  griffith: { text: 'a:collectionofhier06grif', type: 'book', title: 'A Collection of Hieroglyphs: A Contribution to the History of Egyptian Writing', authors: [p('Griffith', 'Francis Llewellyn')], year: 1898, publisher: 'Egypt Exploration Fund', place: 'London', language: 'English' },
  sayce: { text: 'g:35856', type: 'book', title: 'The Religions of Ancient Egypt and Babylonia', authors: [SAYCE], year: 1903, publisher: 'T. & T. Clark', place: 'Edinburgh', language: 'English' },
  gods: { text: 'a:godsofegyptianso00budg', type: 'book', title: 'The Gods of the Egyptians, or Studies in Egyptian Mythology', authors: [BUDGE], year: 1904, volume: 'I', publisher: 'Methuen & Co.', place: 'London', language: 'English' },
  methods: { text: 'a:methodsaimsinarc00petruoft', type: 'book', title: 'Methods & Aims in Archaeology', authors: [PETRIE], year: 1904, publisher: 'Macmillan', place: 'London', language: 'English' },
  history: { text: 'a:historyofegyptfr00brea', type: 'book', title: 'A History of Egypt from the Earliest Times to the Persian Conquest', authors: [BREASTED], year: 1905, editionYear: 1909, edition: 'Second edition, fully revised', publisher: 'Charles Scribner’s Sons', place: 'New York', language: 'English' },
  handbook: { text: 'a:handbookofegypti00erma', type: 'book', title: 'A Handbook of Egyptian Religion', authors: [ERMAN], translators: [p('Griffith', 'A. S.')], year: 1905, editionYear: 1907, edition: 'English translation of 1907; first published in German in 1905', publisher: 'Archibald Constable & Co.', place: 'London', language: 'English', originalLanguage: 'German' },
  religion: { text: 'g:29010', type: 'book', title: 'The Religion of Ancient Egypt', authors: [PETRIE], year: 1906, publisher: 'Archibald Constable & Co.', place: 'London', language: 'English' },
  gunn: { text: 'g:30508', type: 'book', title: 'The Instruction of Ptah-hotep and the Instruction of Ke’gemni', authors: [p('Gunn', 'Battiscombe G.')], year: 1906, publisher: 'John Murray', place: 'London', language: 'English' },
  sinai: { text: 'a:researchesinsina00petruoft', type: 'book', title: 'Researches in Sinai', authors: [PETRIE], year: 1906, publisher: 'John Murray', place: 'London', language: 'English' },
  kinghall: { text: 'g:17321', type: 'book', title: 'History of Egypt, Chaldea, Syria, Babylonia, and Assyria in the Light of Recent Discovery', authors: [p('King', 'L. W.'), p('Hall', 'H. R.')], year: 1906, language: 'English' },
  burnet: { text: 'g:67097', type: 'book', title: 'Early Greek Philosophy', authors: [p('Burnet', 'John')], year: 1908, edition: 'Second edition; first published in 1892', publisher: 'A. & C. Black', place: 'London', language: 'English' },
  akhnaton: { text: 'g:62434', type: 'book', title: 'The Life and Times of Akhnaton, Pharaoh of Egypt', authors: [WEIGALL], year: 1910, place: 'Edinburgh', language: 'English' },
  treasury: { text: 'g:16160', type: 'book', title: 'The Treasury of Ancient Egypt', authors: [WEIGALL], year: 1911, language: 'English' },
  reisner: { text: 'g:12255', type: 'book', title: 'The Egyptian Conception of Immortality', authors: [p('Reisner', 'George Andrew')], year: 1911, edition: 'The Ingersoll Lecture, 1911', language: 'English' },
  development: { text: 'a:developmentofrel00brea', type: 'book', title: 'Development of Religion and Thought in Ancient Egypt', authors: [BREASTED], year: 1912, publisher: 'Charles Scribner’s Sons', place: 'New York', language: 'English' },
  alphabet: { text: 'a:formationofalpha00petr', type: 'book', title: 'The Formation of the Alphabet', authors: [PETRIE], year: 1912, publisher: 'Macmillan', place: 'London', language: 'English' },
  rosetta: { text: 'g:48649', type: 'book', title: 'The Rosetta Stone', authors: [BUDGE], year: 1913, publisher: 'British Museum', place: 'London', language: 'English' },
  dubois: { text: 'g:15359', type: 'book', title: 'The Negro', authors: [p('Du Bois', 'W. E. B.')], year: 1915, publisher: 'Holt', place: 'New York', language: 'English' },
  elliotsmith: { text: 'g:62164', type: 'book', title: 'The Migrations of Early Culture', authors: [p('Smith', 'Grafton Elliot')], year: 1915, publisher: 'Manchester University Press', place: 'Manchester', language: 'English' },
  guide: { text: 'g:76000', type: 'book', title: 'A Guide to the Egyptian Collections in the British Museum', authors: [p('British Museum')], year: 1909, publisher: 'British Museum', place: 'London', language: 'English' },
  heath: { text: 'a:historyofgreekm01heat', type: 'book', title: 'A History of Greek Mathematics', authors: [p('Heath', 'Thomas')], year: 1921, volume: 'I', publisher: 'Clarendon Press', place: 'Oxford', language: 'English' },
  peet: { text: 'a:Peet_1923', type: 'book', title: 'The Rhind Mathematical Papyrus, British Museum 10057 and 10058', authors: [p('Peet', 'T. Eric')], year: 1923, editionYear: 1970, edition: 'Kraus reprint of 1970', publisher: 'University Press of Liverpool', place: 'Liverpool', language: 'English' },
  chace: { text: 'a:TheRhindPapyrusVolume1', type: 'book', title: 'The Rhind Mathematical Papyrus', authors: [p('Chace', 'Arnold Buffum')], year: 1927, volume: 'I', publisher: 'Mathematical Association of America', place: 'Oberlin, Ohio', language: 'English' },
};

/** Recent scholarship: Crossref supplies the record; only sentences of the abstract are quoted. */
export const MODERN = {
  // Mathematics and Greek thought
  imhausen: '10.23943/princeton/9780691117133.001.0001', lefkowitz: '10.4324/9780415249126-z015-1', imhausenwriting: '10.23943/princeton/9780691117133.003.0002', imhausenend: '10.23943/princeton/9780691117133.003.0019', imhausengreek: '10.1093/acrefore/9780199381135.013.8586', imhausencalc: '10.5070/g9.3928',
  katz: '10.23943/princeton/9780691149059.003.0002', anakwue: '10.25159/2413-3086/2361', reggiani: '10.30687/978-88-6969-776-0/007',
  // Maat, justice and ethics
  ikram: '10.1002/9781444338386.wbeah15249', tianxia: '10.1163/18741665-12340067', ethics: '10.5070/g9.4323',
  // Writing
  wrsigns: '10.1093/oso/9780198152507.003.0005', wrintro: '10.1093/actrade/9780198845461.003.0004', wrarnil: '10.3406/arnil.2001.1259', wrsignata: '10.4000/signata.1927', wrhandbook: '10.1093/oxfordhb/9780190604653.013.1', wrbseg: '10.54641/journals/bseg.2026.e2767',
  // Religion
  rl1: '10.1177/030751339608200112', rl2: '10.1002/9781444338386.wbeah15023', rl3: '10.1163/15692124-12341347', rl4: '10.3390/rel17121416', rl5: '10.1093/acrefore/9780199340378.013.246', rl6: '10.25159/2663-6573/7244', rl7: '10.1093/oxfordhb/9780190210007.013.11', rl8: '10.31048/1852.4826.v13.n3.26296', rl9: '10.1177/0307513317714419', rl10: '10.1177/030751331410000117',
  // Deir el-Medina
  dm1: '10.1177/030751339207800111', dm2: '10.1558/jmea.v7i2.193', dm3: '10.1163/156852003322316643', dm4: '10.1177/030751330909500111', dm5: '10.1177/030751339808400109', dm6: '10.1515/zaes-2024-0008', dm7: '10.5743/cairo/9789774167737.001.0001', dm8: '10.1093/oxfordhb/9780199935413.013.32', dm9: '10.4000/bifao.296',
  // Chronology
  kutschera: '10.1017/s0033822200047172', bietak: '10.1017/s0003598x00050389', manning2014: '10.1017/s0003598x00115388', manning2022: '10.1371/journal.pone.0274835', bruins: '10.1371/journal.pone.0330702', cn6: '10.1017/rdc.2023.94', cn7: '10.1017/rdc.2024.100', cn8: '10.1017/rdc.2023.15', bonani: '10.1017/s0033822200038558', dodson: '10.1002/9781444338386.wbeah15082.pub2',
  // Exchange
  williamsnubia: '10.2458/azu_jaei_v06i1_williams', spencernubia: '10.2458/azu_jaei_v06i1_spencer', williams: '10.1093/oxfordhb/9780190496272.013.62', bonnet: '10.1093/oxfordhb/9780190496272.013.11', stsmith: '10.13173/9783447121378.173', manzo: '10.1163/24685631-12340001', veleia: '10.1387/veleia.21024', cline: '10.1017/s0068245400003439', cole: '10.7290/pur1kgnx', ex10: '10.1002/9781444338386.wbeah15110.pub2', punt: '10.1002/9781444338386.wbeah15336', ex12: '10.5752/p.2317-773x.2018v6n2p9',
  // Historiography
  moreno: '10.1093/acrefore/9780190277734.013.1280', bednarski: '10.1093/oxfordhb/9780199271870.013.2', wengrow: '10.1093/oxfordhb/9780199271870.013.3', hg4: '10.1002/9781444338386.wbeah15139', hg5: '10.1017/9781107477360', vanhaarlem: '10.1177/0307513319885096', david: '10.62614/37rr6c84',
};
