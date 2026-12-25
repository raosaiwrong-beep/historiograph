# Architecture

Historiograph is a static single-page application in TypeScript and React. It has no server. Two builds come from the same source: `dist/` for hosting, split into parts that load on demand, and one self-contained HTML file.

## Layers

```
src/ui          views, components, router, React state
   │
src/storage     Store (in-memory project, undo, integrity) ── StorageAdapter ── IndexedDB or memory
src/importers   BibTeX, RIS, text, Markdown, PDF, DOI registries, ORAEC
src/analysis    quotation matching, candidates, similarity, genealogy, controversies, gaps, time scale, interpretations,
                dependencies, traces
src/export      Markdown, HTML, CSV, BibTeX, RIS, JSON, GraphML, SVG, PNG
src/ai          optional providers and tasks
src/egyptology  transliteration, sign list, chronologies
   │
src/domain      types, vocabularies, citation, dates, editorial rules (no dependencies)
```

Only `src/ui` knows about React. Everything below it can be tested in Node or reused elsewhere.

## Data model

`src/domain/types.ts` is the reference. A `Project` owns:

| Record | Purpose |
|---|---|
| `Publication` | Bibliographic record. `year` is when the argument was made; `editionYear` is the edition used. |
| `SourceMeta`, `SourceText`, `StoredFile` | An attached text: light metadata, extracted pages, original file. Text and files are loaded only when needed. |
| `Claim` | Quotation, anchor in the source, restatement, holder, page or locator, period discussed, concepts, evidence, confidence, status and status history. |
| `Relation` | A typed link from one claim to another, `documented` or `inferred`, with a rationale. |
| `Concept` | Attestations by tradition, language and period, and reasoned comparisons between them. |
| `Controversy` | Central question, positions, disagreements of method, unresolved issues, note on consensus. |
| `AncientSource` | An original source: category, kinds of evidence, date, dynasty, numbers in databases, `events` (found, published, reread, dated) and `passages`. A passage has signs, `versions`, `commentary`, `cruxes` (disputed places with their proposals), `words` (the analysis of each word) and `language` notes. A source can have rival `proposals` for its date or attribution. |
| `NameEntry` | A person, ruler, deity, place, title or institution, with spellings, `roles` by period and `links` to other names. |
| `ResearchCase` | A question with rival answers (`hypotheses`), `evidence` rated for each answer (`ratings`, and the reader's `own`), a history of the answer, open points and steps. A hypothesis can have an `argument`: steps drawn from each other, objections and weaknesses. |
| `Foundation` | What several arguments take for granted, with alternatives and what would follow if it were wrong. Evidence, steps and other foundations point to it through `restsOn`. |
| `Connection` | A tie between two records or names, with a `standing` from attested to hypothetical, reasons, and what speaks against it. |
| `ComparisonTable` | Units, headings and cells, each with its standing and references. |
| `CorpusFinding` | Searches in the word index with their conditions (`scope`) and counts, a reading and its limits, a `weight`, and the `procedure` that repeats it. |
| `Gap`, `Note`, `Annotation` | Pursued or dismissed prompts, notebook entries, comments on passages. |

- **Origin.** Statements carry an `origin`: `researcher`, `ai`, `heuristic`, `demo` and so on. The interface labels anything made by a machine.
- **Years** are signed integers; negative means BCE. Approximate dates keep a display label such as "c. 430 BCE".
- **Page labels** record how they were obtained: `printed`, `section` or `sequence`. Only `printed` labels may be cited as pages.

Claims point to sources, passages and names through `sourceRefs` and `nameIds`; a relation can point to a discovery through `promptedBy`. These fields are optional, so records from version 1.0 are valid as they are.

A project lists its specialised tools in `modules`. Primary sources, names and interpretations belong to the general platform; chronology, signs and the ORAEC import appear only with the `egyptology` module. Another field would add an entry to `MODULES` in `src/domain/vocab.ts` and its own views.

## Editorial rules

`src/domain/rules.ts` holds the rules that every form goes through:

- `relationProblems` refuses undocumented influence and documented similarity.
- `applyEdit` matches the quotation again and withdraws a review when the wording changes.
- `judge` is the only function that can produce `verified`.
- `placeFor` never turns a position in a file into a page number.

`src/analysis/quoteMatch.ts` compares a quotation with a source after normalizing quotation marks, dashes, spacing and line-end hyphens. The result is `exact`, `elided` (omissions marked by the writer), `near` with a word-level difference, or `none`.

`gateQuotations` in `src/ai/tasks.ts` applies the same matcher to model output, accepts only `exact`, and stores the source's wording.

## Storage

`Store.commit` applies a set of changes in one transaction and returns a function that reverses it, which is what *Undo* calls. Deleting a record also removes or repairs everything that pointed to it. Open tabs tell each other about changes through `BroadcastChannel` and reload the project; if two tabs edit the same record at once, the later save wins.

`StorageAdapter` is a small interface. The app ships with IndexedDB and an in-memory fallback, used with a warning when the browser refuses storage. A synchronizing or institutional back end would implement the same interface.

Project files are JSON with a format name and version (`src/storage/backup.ts`). Format 2 adds primary sources, names, chronologies and modules; format 3 adds case studies, connections, comparisons and corpus findings; format 4 adds foundations, arguments, proposals, analysed words and conditions of searches. A project is written in the oldest format that can hold it. The browser database is at version 4; each step only added empty collections. Newer versions, foreign files and damaged sections are refused with a reason.

## Analysis

All analysis is deterministic and local.

- **Candidates**: cue phrases score sentences, which are returned as exact slices of the source.
- **Similarity**: TF-IDF cosine over restatements and quotations. It returns the shared terms and can only suggest *similar*.
- **Genealogy**: columns by publication date. A relation that skips publications gets a lane of its own in each column it passes, so a line never runs behind a claim it does not concern (horizontal layout). Lines sharing a claim end at separate points, so none hides another.
- **Controversies**: supporting relations join claims, opposing relations separate them. The result is a draft that states how each group was formed.
- **Interpretations**: collects the claims about one subject, orders their publications, and places the recorded discoveries between them. It shows only recorded relations.
- **Versions compared**: longest common subsequence of words, offered for versions in one language.
- **Dependencies** (`dependencies.ts`): follows `restsOn` through all foundations, joins the pieces of evidence that share a foundation or a passage, and works out which steps fall when a foundation is set aside. A step stands as long as one of its pieces of evidence does.
- **Traces** (`trace.ts`): the tree from an answer to passages, pages and searches, and the branches that end in nothing.
- **Corpus** (`src/egyptology/corpus.ts`): phrases, sentences, neighbours and distributions over an index that holds the order of the words. `scripts/corpus-code.mjs` describes the encoding.
- **Gaps**: eight rules, each producing reasoning, limitations and a next step, with a stable key so that dismissals last.

## Extending it

- **Another bibliographic service**: implement `Registry` in `src/importers/registries.ts` and add it to `REGISTRIES`. Crossref and OpenAlex are written this way.
- **Another file format**: return `Draft` records or `ParsedText` from a parser and add the extension in `src/importers/index.ts`.
- **Another model provider**: add a branch to `requestJson` in `src/ai/providers.ts`. Tasks and the quotation gate stay the same.

- **A demonstration project**: write a file in `content/egyptology/` and run `npm run build:projects`. Files of the same name in `research/`, `arguments/` and `cases/` are laid over it in this order; a later one adds and does not replace, except that `research/` rewrites the list of research openings. The build stops if a quotation is not found word for word in the scan, transcription, abstract or corpus file it is attributed to, if its page number is uncertain, if influence is asserted without a document, or if an earlier work is made to answer a later one. `npm run verify:projects` repeats the build and compares the results.

## Security and privacy

- No API key is present in the source or the builds. The Anthropic SDK is called with `dangerouslyAllowBrowser` because the key belongs to the person using that browser and is sent only to the provider they chose. A hosted product that supplies its own key must not do this. It needs a server that holds the key.
- Keys are kept in memory by default, never enter project data and are never exported.
- Note and report rendering builds elements from parsed Markdown. No HTML from user content is inserted, and exported HTML is escaped.
- CSV cells that a spreadsheet would run as formulas are neutralized.
- The page contacts no outside service until the user asks for a DOI, an ORAEC text or a model.

## Interface

Styles are plain CSS in `src/ui/styles/app.css`, with colours as custom properties and `light-dark()` for the two themes. Hue is reserved for the stance of a relation and is always paired with a text label. Source wording is set in a serif (Literata), everything else in a sans (Hanken Grotesk). Machine output has a dashed outline and a label.

## Browser support

The styles rely on `light-dark()`, available from Chrome and Edge 123, Firefox 120 and Safari 17.5. Automated tests run in Chromium, Firefox and WebKit.
