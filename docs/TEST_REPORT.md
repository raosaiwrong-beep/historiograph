# Test report

Version 1.1.0-beta.1 (pre-release) with the corrections of the second Egyptological review, the [research content added afterwards](EGYPTOLOGY_EXPANSION.md) and the [arguments, foundations and corpus methods](EGYPTOLOGY_ARGUMENTS.md) of the round after that, 25 December 2026. Tested on Linux, using the built files.

## Results

| Check | Command | Result |
|---|---|---|
| Unit tests | `npm test` | 361 passed, 0 failed |
| Browser tests | `npm run test:e2e` | 74 passed, 0 failed in each of Chromium 153, Firefox 155 and WebKit 26.6 |
| General demonstration | `npm run verify:demo` | 28 excerpts match the files on gutenberg.org; 36 of 37 quotations exact, 1 deliberately different |
| Egyptology projects | `npm run verify:projects` | All nine give the same result when built again from the downloaded books, abstracts and corpus files. Every quotation is found word for word (406 checks) |
| Word index and corpus tables | `CORPUS=<folder> node scripts/build-corpus-index.mjs --check` and `… node scripts/corpus-tables.mjs --check` | Built again from the 13,026 corpus files with the same result |
| Moon and Sothis tables | `node scripts/lunar-dates.mjs --check` | Computed again with the same result |
| Breasted's and Petrie's dates | `npm run verify:projects` | Every date matches the scanned books |
| Type check | `npm run typecheck` | No errors |
| Known vulnerabilities in shipped packages | `npm audit --omit=dev` | None reported |

The browser tests need Playwright installed globally with its browsers, and a build (`npm run build:all`) first. Set `BROWSER=firefox` or `BROWSER=webkit` to change the browser. `.github/workflows/browser-tests.yml` runs all three on every push.

`npm run verify:projects` downloads 36 books, about 70 bibliographic records and about 50 Egyptian texts on its first run and keeps them in `.sources/`.

## What the browser tests cover

- The main path from import to claim, verification, relation and export, in both builds, on desktop and phone sizes.
- PDFs with and without page labels, scans without text, BibTeX, RIS, duplicates and damaged files.
- Refusal of undocumented influence; withdrawal of a review after an edit.
- Genealogy by mouse and keyboard, timeline filters, controversy drafts, concept comparison, dismissed gaps.
- Every export format in both builds, and restoring a project from its file.
- Saving through the viewer when the app is opened as a Claude artifact (simulated viewer).
- WCAG 2.2 A and AA rules, checked with axe in 19 views, in light and dark, on desktop and phone sizes. No violations.
- No sideways scrolling, empty projects, refused storage, two open tabs, and a project with 1,500 claims.
- Any page error or unexpected network request fails a test.

## What was added for the Egyptology module

- All nine projects open from the first screen and stay separate.
- Every quotation, page or section, documented relation, reference and classification in the nine projects; no record number occurs twice.
- Recording a source, a passage, a disputed reading, a discovery, a name and a role; filters; comparison of two translations; chronologies; sign search; ORAEC import from a file and from a simulated server.
- Deleting a source, name, claim or publication leaves no broken link, and *Undo* restores everything.
- WCAG 2.2 A and AA rules in 12 more views and 5 forms, in light and dark, on desktop and phone sizes, and no sideways scrolling down to a width of 340 pixels.

**Upgrade from 1.0.1.** The released version was used to create two projects in Chromium. The new version then opened the same database: every record was identical. Going back to 1.0.1 gave its warning about temporary storage, and the new version afterwards still had everything.

## What was added for the research content

- The word index: unpacking, search by form, meaning and number, joining of terms, counts by period. The counts stored with the 22 findings are compared with the index.
- For each of the nine projects: three cases with rival answers, evidence that separates them, a history and steps; reasons and counter-reasons for each inferred, disputed or hypothetical connection; references in comparisons; a grade and a statement of what is known for each research opening.
- The builder refuses unknown sources, dictionary numbers, pages, grades and passages, a sentence not found in the corpus, and links that a reader would see as code.
- In the browser: weighing evidence without changing the recorded judgement, keeping a search as a finding, filtering connections, comparisons, export of the new tables, and the case table on a phone.
- Project files: a project without the new records is written exactly as before.

## What was added for arguments, foundations and corpus methods

- The corpus index: codes of every length are read back; phrases, sentences, distances, periods, places and repeated sentences, on a small corpus made for the test and on the real one. Every count stored with the 43 findings is made again under its own conditions and compared.
- Dependencies: foundations that rest on foundations, a circle of them, groups of evidence, and which steps fall when one is set aside.
- Traces: the same tree in the view, in Markdown and in CSV. Every answer in the nine projects ends in something that can be looked up.
- For all 79 answers: an argument with an objection and a weakness, no step that leads nowhere, no premise without its ground. For all 68 foundations: something rests on each, and those not attested name an alternative.
- What the seven later cases say about their tables is compared with the tables, and the numbers in the documents with the projects.
- The analysis of each word agrees with the transliteration shown. Brackets that run over several words are followed.
- A new moon of January 2026 and an equation of the Egyptian and Julian calendars known from Censorinus.
- Format 4 is written only where it is needed. A database of version 3 opens with everything it held. Deleting a foundation, finding, source or publication leaves no link behind, and *Undo* restores everything.
- In the browser: laying out and editing an argument, *Suppose this were wrong*, creating and deleting a foundation, tracing and saving a conclusion, searching a phrase and keeping it, reading word by word, adding a rival date, and the new views on a phone.

## Outside services

| Service | Tested live | Tested with simulated answers |
|---|---|---|
| Crossref | Yes: an article, a book and a chapter, plus DOIs that do not exist | Yes |
| OpenAlex | **No** (blocked in the test environment) | Yes |
| ORAEC | Yes, in Chromium: searched for *Sinuhe*, read and imported a text of 355 sentences | Yes |
| Links to the TLA website, Trismegistos, Digital Egypt | **No** ([why](EGYPTOLOGY_RESOURCES.md)) | – |
| Anthropic | **No** (no API key was used) | Yes, including an invented quotation, which was discarded, and a rejected key |
| Local or OpenAI-format server | **No** | Yes |

The live test found that Crossref sometimes returns an error that a browser cannot read: once in 25 requests. The app now asks a second time before it reports a failure. It also found two punctuation faults in imported titles, now corrected.

## Not tested

- The content of the Egyptology projects by an Egyptologist. The program checks that words are where they are said to be, not that a restatement is fair or a selection balanced. An AI assistant compared the projects with their sources and with specialist studies; [its report](EGYPTOLOGICAL_REVIEW.md) lists the corrections, their references and the open questions.
- Safari itself and real phones. WebKit on Linux shares Safari's engine but is not the same product, and phone results come from emulation. Firefox offers no phone emulation, so there only the screen size and touch were tested.
- Screen readers. Automated accessibility rules do not replace a test with people who use them.
- Use by working scholars. The reviews from a researcher's and a designer's point of view were made by the developer, an AI assistant.
- PDFs in right-to-left or vertical scripts, and very large PDFs.

## Defects found in review and repaired

In the round on arguments and corpus methods:
- A finding named a first year that its own table did not show. The row was added.
- Links stood inside the headings that open a section, and some of these headings were too low to touch.
- One long text filled the list of places in a search. Every text now shows its first place before any shows its second.
- Two pages gave the evidence for and against an answer in opposite orders.

In the Egyptology module:
- Links from project notes to claims were written in a form the program did not read.
- One relation asserted that one author influenced another without a document. It is now recorded as a resemblance, and the build refuses such relations.
- Two passages set unrelated sentences by two translators side by side for comparison.
- Some records used categories the program does not know. The build now refuses them.
- Small buttons were too small to touch, letter and sign buttons had mismatched names for screen readers, and two views scrolled sideways on narrow phones. The first runs in WebKit and an older Chromium found several of these.
- Nine passages from the corpus joined sentences that do not follow each other, without marking the gap. All now have […], and the build refuses an English version without the marks.
- Editorial brackets of the corpus were not converted, because they use a different Unicode character. The live import found this.

In version 1.0:
- PDF import stopped when the single HTML file was opened from disk.
- Genealogy lines ran behind claims they did not concern, and two relations between the same claims hid each other.
- Claim text overflowed its box in exported graph images.
- The verification view did not scroll to the quotation on phones.
- The report did not count disputed claims in its summary.
- Messages covered the export buttons.
- A chosen dark theme flashed white while the page loaded, and a setting changed in that moment could have replaced the stored ones.
- A passage selected before the source view was ready was not noticed.
- Some forms closed before a save had finished, so a failed save would have lost the text just typed. A test now covers this.
