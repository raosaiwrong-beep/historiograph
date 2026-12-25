# Feature checklist

Each item was checked against the original brief. **Done** means it works in the app and is covered by a test. **Partial** says what is missing.

| | Requirement | State | Notes |
|---|---|---|---|
| A | Workspace: questions, publications, claims, evidence, counterarguments, concepts, notes | Done | Several projects, search across the project, undo |
| B | Import PDF, TXT, Markdown, BibTeX, RIS | Done | Scanned PDFs are stored and labelled as having no readable text |
| B | DOI records | Done | Crossref, then OpenAlex, with a labelled fallback. See the test report for how far this was tested |
| B | Bibliographic data, dates, authors, pages, annotations | Done | |
| B | Ready for Crossref, OpenAlex and Zotero | Partial | Crossref and OpenAlex are connected. Zotero works through BibTeX and RIS files only |
| C | Claim record with quotation, restatement, author, publication, date, page, evidence, concepts, confidence, status | Done | |
| C | Nothing invented; source, machine and reviewed material kept apart | Done | Enforced in `src/domain/rules.ts` and `src/ai/tasks.ts` |
| D | Interactive genealogy with the nine relation types | Done | Plus *conceptually similar to*, which is always inferred |
| D | Evidence behind each relation can be inspected | Done | Quotation, citation and reason |
| D | Documented influence kept apart from similarity | Done | Solid and broken lines; the form refuses undocumented influence |
| E | Timeline with filters for author, publication, concept, discipline, claim type, controversy | Done | |
| E | Date argued distinguished from period discussed | Done | |
| F | Controversy maps organized automatically | Done | Drafts from relations, for the researcher to correct |
| F | Question, positions, proponents, evidence, counterarguments, methods, unresolved issues | Done | With a separate note on consensus |
| G | Research gaps with reasoning and limitations | Done | Eight rules. Never described as original findings |
| H | Comparative concepts across civilizations, disciplines, languages and periods | Done | Equivalence stays *Not assessed* until someone gives a reason |
| I | Five verification statuses and a side-by-side view | Done | Differences marked word by word |
| J | Markdown, CSV, JSON, BibTeX, reports, graphs, controversy tables, timelines | Done | Also RIS, HTML, GraphML, SVG and PNG |
| UI | Dashboard, library, claims, genealogy, timeline, controversies, notebook, verification, settings, export | Done | |
| UI | Light and dark, desktop and phone | Done | |
| Tech | Local-first, IndexedDB, portable, works without AI | Done | Memory-only mode with a warning if storage is refused |
| Tech | Optional AI providers, no embedded keys | Done | Anthropic and OpenAI-format servers. See the test report for how far this was tested |
| Demo | Real public-domain sources, illustrative work labelled | Done | See [DEMO_SOURCES.md](DEMO_SOURCES.md) |
| Commercial | No registration or payment | Done | No payment code exists |
| Commercial | Later use by groups and libraries | Partial | The storage interface allows it. Nothing is built yet |

## Egyptology and ancient history

| Requirement | State | Notes |
|---|---|---|
| Hieroglyphic Unicode and Gardiner numbers | Done | 1,072 signs of the basic block. Signs are shown in a line, not in quadrats |
| Transliteration with special characters | Done | Keyboard input, conversion both ways, four choices of house style |
| Original, transliteration, translations and commentary in parallel | Done | |
| Comparing editions of one text | Done | Word by word within one language |
| Personal names, titles, deities, places, institutions | Done | With roles by period and ties to other names |
| Chronology by dynasty and reign, competing schemes | Done | Three schemes included; own schemes can be added |
| Classes of primary source | Done | Thirteen, with several kinds of evidence for each |
| Archaeological, textual and scientific evidence apart from interpretation | Done | On sources, evidence, comments and roles |
| Disputed readings, alternative translations, uncertain restorations | Done | |
| Comparing publications on the same source, object, event or concept | Done | *Interpretations*, and *Publications that argue from it* on each source |
| Tracing how an interpretation arose, was adopted or challenged, and what discoveries changed | Done | From the relations and events recorded in the project |
| Case studies with rival answers and weighed evidence | Done | *Case studies*. Readers can enter their own judgement; the recorded one is kept |
| Arguments with premises, inferences, objections and weaknesses | Done | Each inference says how firmly it follows. No probability is calculated |
| Dependence of evidence on shared foundations | Done | *Foundations*, groups of evidence that are not independent, and *Suppose this were wrong* |
| Tracing a conclusion to passages, pages and searches | Done | With export as Markdown and CSV |
| Analysis word by word, language notes, literal and readable translations | Done | Meanings from the corpus are in German |
| Rival dates and attributions | Done | On the source, with the one followed marked |
| Relationships graded by how they are known | Done | *Connections*: attested, supported, inferred, disputed, hypothetical |
| Comparison of periods, regions, genres and practices | Done | *Comparisons*, with a grade and a reference in each cell |
| Searching the Egyptian corpus | Done | Index of 18,733 words in 13,026 texts, offline. Words, phrases, neighbours and sentences, by period, place and kind of object. By dictionary form, not by spelling |
| Research openings, graded | Done | *Promising* means not found in the works read |
| Integrations with databases | Partial | Texts from ORAEC and dates from the TLA. Trismegistos, Digital Egypt and the Griffith Institute are links only. [Reasons](EGYPTOLOGY_RESOURCES.md) |
| Nine demonstration projects | Done | 184 claims, 120 primary sources, 27 case studies with 79 reconstructed arguments, 68 foundations, 43 findings, 63 connections, 12 comparisons ([first record](EGYPTOLOGY_EXPANSION.md), [second](EGYPTOLOGY_ARGUMENTS.md)). Most recent works through their abstracts only. Checked against sources and specialist studies by an AI assistant ([report](EGYPTOLOGICAL_REVIEW.md), [certainty of the statements](EGYPTOLOGY_CERTAINTY.md)), not reviewed by an Egyptologist |
