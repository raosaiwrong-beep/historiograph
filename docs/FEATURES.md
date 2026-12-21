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
