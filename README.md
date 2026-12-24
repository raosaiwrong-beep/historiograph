# Historiograph

Historiograph is a research workbench for intellectual history and related fields. Its unit is the **scholarly claim**, not the publication. You record what an author asserts in the author's own words, check it against the source, relate it to other claims, and see where the evidence runs out.

Its first specialised module is for **Egyptology and ancient history**: primary sources with hieroglyphs, transliteration and parallel translations, disputed readings, names, competing chronologies, case studies with rival answers, a searchable index of 13,026 Egyptian texts, and nine demonstration projects on debates in the field.

It runs in a browser. There is no account, no server and no charge, and your work stays on your computer.

## Start

**Online.** Use it at <https://raosaiwrong-beep.github.io/historiograph/>. Your projects are still stored only in your own browser.

**As a file.** Download [`Historiograph.html`](https://raosaiwrong-beep.github.io/historiograph/Historiograph.html) and open it in a current version of Chrome, Edge, Firefox or Safari. Everything is in that one file, and it works offline. Choose *Open the demonstration* or one of the Egyptology projects to see a finished project, or *Start a project* to begin your own.

**On your own website.** Copy the contents of `dist/` to any static host. Paths are relative, so a subfolder works. No server code or database is needed. In this repository, `.github/workflows/pages.yml` does this for GitHub Pages on every push to `main`.

**From source.** You need Node.js 22.13 or later.

```bash
npm install
npm run dev          # development server
npm run build:all    # builds dist/ and dist-standalone/index.html
npm run package      # builds and writes the release files to release/
```

### Where your work is kept

Projects are stored in the browser's own database (IndexedDB), separately for each browser and each address. If you move `Historiograph.html` to another folder or open it in another browser, the projects may not appear there.

Browsers can clear this storage, for instance when you delete site data. **Download a project file from Export regularly.** You can restore it under Projects, on any computer.

## A first hour

1. **Start a project** and write down the question your sources disagree about.
2. **Library › Add publications.** Drop in PDF, TXT, Markdown, BibTeX or RIS files, or look up a DOI. A PDF or text file becomes a source you can read and quote; complete its bibliographic record before citing it.
3. **Open a publication and select a passage.** Choose *Record claim*. The quotation is copied exactly. Restate it in one neutral sentence and add the concepts, the period discussed and the evidence offered.
   *Find claims* lists sentences whose wording often introduces a claim. It copies and does not interpret.
4. **Verification.** The source and the extracted claim appear side by side, with any difference marked word by word. Record your own judgement.
5. **Genealogy › Add relation.** Say how one claim answers another, and whether a source states the connection or you infer it.
6. **Controversies › Organize from relations.** Opposing claims are sorted into draft positions for you to correct and name.
7. **Research gaps** lists questions raised by the shape of your records, each with its reasoning and its limits.
8. **Export** a report, tables, a bibliography, the graph or the whole project.

Press Ctrl K (⌘ K on a Mac) to search.

### Working with ancient sources

1. **Primary sources › Add source**, or **Import from ORAEC** to fetch a text of the *Thesaurus Linguae Aegyptiae* with its editor and licence.
2. Add translations beside the original. *Compare versions* marks the words that differ.
3. *Record a disputed place* for a reading, translation, restoration or date on which scholars disagree, with each proposal and its argument.
4. *Add event* for a find, a publication or a rereading. A relation between claims can then name the discovery that prompted it.
5. When you record a claim, link the source and the names it is about. **Interpretations** then shows how the reading of that source developed.

6. In a **case study**, choose *Write out the argument* under an answer. Link steps and evidence to **Foundations**, and use *Suppose this were wrong* to see what hangs on each. *Trace to its sources* lists everything an answer rests on.

[The Egyptology module](docs/EGYPTOLOGY.md) describes these tools and their limits.

## Rules the program enforces

| Rule | What it means in practice |
|---|---|
| No invented quotations | Quotations are copied from your sources or typed by you. A model's proposed quotation is dropped if it is not in the source word for word, and the stored text is always the source's. |
| No invented page numbers | A page number is filled in only from page labels inside the file. Otherwise the position is described as a position in the file. |
| Only a person verifies | Software can mark a claim *Source located*. Only you can mark it *Manually verified*. Editing the quotation or the restatement withdraws the review. |
| Influence needs a document | *Influences* cannot be saved without the words that state it and the work they come from. A resemblance is recorded as *Conceptually similar to* and is always marked as inferred. |
| Consensus is not proof | A controversy has a separate note on what any agreement rests on. |
| No automatic equivalence | Terms from different traditions stay *Not assessed* until you compare them and give reasons. |
| Gaps are prompts | Every suggested gap says that it describes your records, not the state of the field. |

### Verification statuses

- **Unverified**: the quotation has not been matched to a source.
- **Source located**: software found the wording in the attached text. No one has judged the reading.
- **Manually verified**: you compared the claim with the source.
- **Disputed**: the wording or the reading is contested.
- **Insufficient evidence**: it was checked, but the source does not settle it.

## Services on the internet

Nothing is sent anywhere unless you use one of these.

- **DOI lookup** sends the DOI to Crossref and, if Crossref has no record, to OpenAlex. If neither answers, the program says so and offers a record marked *incomplete*. It never fills in guesses.
- **ORAEC import** sends the number of the text to GitHub, which hosts the corpus. Searching by title first downloads the list of texts.
- **Language model (optional).** Under Preferences you can use Anthropic with your own API key, or a server that follows the OpenAI format, including a local one such as Ollama. It can propose claims and relations, which are labelled as AI-generated and are not saved until you review them. The passages you choose are sent to that provider, and the provider may charge you.
  - No key is included with the program. Yours is forgotten when you close the page unless you ask for it to be remembered. If you do, it is stored unencrypted in that browser. It is never exported.
  - The default model, Claude Opus 5.6, needs an account with 30-day data retention. If a request is declined, Anthropic may answer with another of its models, because the app turns that option on.

## Known limits

- The Egyptology projects quote recent scholarship from abstracts, and no Egyptologist has reviewed them. An AI assistant checked them against sources and specialist studies. It [listed its corrections and the unresolved questions](docs/EGYPTOLOGICAL_REVIEW.md) and [sorted the main statements by how firm they are](docs/EGYPTOLOGY_CERTAINTY.md).
- Once a newer version has opened your projects, version 1.0 can no longer show them at the same address. [Details](docs/EGYPTOLOGY.md#compatibility-with-version-10).
- The browser tests run in Chromium, Firefox and WebKit (the engine of Safari), on Linux. Safari itself and real phones have not been tested.
- Scanned PDFs without recognized text can be stored but not quoted or checked. Run them through text recognition first.
- PDFs with several columns, footnotes or complex scripts may give text in the wrong order. Compare with *Page image* in Verification.
- Project files contain the extracted text but not the original PDFs.
- Zotero is supported through its BibTeX and RIS exports. There is no direct connection yet.
- There is no shared editing. To work with someone else, exchange project files.
- In the downward graph, which phones use by default, a line can pass behind a claim it does not concern. Select the line to see which claims it joins, or use the list view.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Feature checklist](docs/FEATURES.md)
- [Test report](docs/TEST_REPORT.md)
- [Roadmap](docs/ROADMAP.md)
- [Sources of the demonstration](docs/DEMO_SOURCES.md)
- [Egyptology module](docs/EGYPTOLOGY.md), its [sources](docs/EGYPTOLOGY_SOURCES.md), the [review of its projects](docs/EGYPTOLOGICAL_REVIEW.md), the [certainty of their statements](docs/EGYPTOLOGY_CERTAINTY.md), the [research content added to them](docs/EGYPTOLOGY_EXPANSION.md), their [arguments, foundations and later results](docs/EGYPTOLOGY_ARGUMENTS.md), and the [databases examined](docs/EGYPTOLOGY_RESOURCES.md)
- [Third-party notices](THIRD_PARTY_NOTICES.md)

## Licence

Historiograph's own code is available under the [MIT License](LICENSE). The libraries, fonts, sign list, reign dates and Egyptian texts in the built files keep their own licences (the Egyptian texts are CC BY-SA 4.0), listed in the [third-party notices](THIRD_PARTY_NOTICES.md).
