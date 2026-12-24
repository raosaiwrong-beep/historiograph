# The Egyptology module

Egyptology is the first specialised module. The general platform does not depend on it: a project shows the module's tools only if they are switched on under *Overview › Edit project › Specialised tools*. They are suggested when the discipline of a new project is Egyptology.

## What it adds

Three parts are useful in any field that works with original sources, so they are available in every project.

| View | What it does |
|---|---|
| **Primary sources** | Papyri, ostraca, stelae, tombs, temples, objects, sites and datasets, recorded apart from the modern works that discuss them. A passage can hold original signs, transliterations, several translations and a commentary side by side. Two versions can be compared word by word. Rival dates and attributions stand side by side. Texts from ORAEC show the analysis of each word and what is damaged or restored. |
| **Names** | People, rulers, deities, places, titles and institutions, with spellings, dictionary numbers, ties to each other and the roles they had at different times. |
| **Case studies** | Open problems with rival answers. Each piece of evidence is weighed against every answer, and readers can enter their own judgement beside the recorded one. Each answer can have its argument written out in steps, with objections. *Trace to its sources* follows it down to passages, pages and searches. |
| **Foundations** | What several arguments take for granted. A foundation shows what rests on it, what else could be the case, and what would change if it were wrong. |
| **Connections** | Ties between records, graded from directly attested to hypothetical, with what speaks against them. |
| **Comparisons** | Periods, regions, genres or practices under the same headings, with a grade and a reference in each cell. |
| **Interpretations** | Every publication that discusses one source, name, concept or controversy, in order of date, with the finds and rereadings between them. *Trace its history* on a claim follows its answers in both directions. |

Three are specific to Egyptology.

| View | What it does |
|---|---|
| **Egyptian corpus** | A word index of the 13,026 texts of the ORAEC edition, built into the program. It finds words, phrases and words of one sentence, by period, place and kind of object, shows them in their sentences and lists their neighbours. A search can be kept as a finding with its conditions, its reading and its limits. |
| **Chronology** | Dynasties and reigns under competing reconstructions, with the size of the disagreement. You can add your own scheme. The page for a dynasty lists the sources, rulers and claims of your project that belong to it. |
| **Signs and transliteration** | Keyboard letters become transliteration (`mAat` → `mꜣꜥt`) in the house style you choose. Gardiner numbers and Manuel de Codage become hieroglyphs, and hieroglyphs give their numbers. 1,072 signs can be searched by number, sound or description. |

**Import from ORAEC**, under *Primary sources*, fetches one of about 13,000 texts of the *Thesaurus Linguae Aegyptiae*, with its editor and licence.

## How certainty is recorded

- **Kinds of evidence.** *Textual*, *archaeological*, *scientific* and *modern interpretation* are separate labels. They are given to sources, to the evidence for a claim, to each comment on a passage and to each role of a name.
- **Disputed places.** A passage can carry disputed readings, alternative translations, uncertain restorations, identifications, dates and interpretations. Each lists the proposals, who made them, the argument and the publication, and stays open until you settle it. Open ones are collected under *Interpretations*.
- **Discoveries.** A source keeps the dates on which it was found, published, reread or dated. A relation between two claims can name the discovery that prompted it.

## The demonstration projects

Nine projects show the tools on real debates. Each has at least two case studies, corpus findings, graded connections, a comparison and research openings; the [record of the expansion](EGYPTOLOGY_EXPANSION.md) describes them, and the [record of the following round](EGYPTOLOGY_ARGUMENTS.md) the arguments, foundations and later results. Their [sources](EGYPTOLOGY_SOURCES.md) are listed. An [AI review](EGYPTOLOGICAL_REVIEW.md) records every correction with its reference and the questions that remain open. Each project has a note, *How firm is the ground?*, that separates what is established, widely accepted, disputed and without sufficient support; [all nine are collected here](EGYPTOLOGY_CERTAINTY.md). 

## Limits

- Searches find dictionary words, not spellings. Three quarters of the texts are from the Old Kingdom, royal inscriptions of the Eighteenth Dynasty are few, and Demotic is missing. Compare shares, not totals. That a word is not found does not show that it did not exist.
- Signs are shown in a line. Grouping marks (`:`, `*`) are read, but quadrats are not drawn. For typeset hieroglyphs, use JSesh or a similar program.
- The sign list covers the basic Unicode block. The extended block of Unicode 16 has no entries, and the bundled font may not draw all of it.
- A sign that a corpus could not encode appears as ⯑. A few signs in the list have no description in the Unicode data.
- The reference dates follow the *Thesaurus Linguae Aegyptiae*. They are a convention, and early dates in particular are uncertain. The dates of Breasted (1905) and Petrie (1906) are superseded and are shown for the history of the debate.
- Texts from ORAEC have German translations. The program does not translate them.
- Coptic, Demotic and cuneiform can be typed or pasted into any text field, but there is no sign list or keyboard for them.

## Compatibility with version 1.0

- Projects made with earlier versions open unchanged. The browser's database gains empty collections and nothing else.
- A project file has the oldest format that can hold its records: format 1 without any of the new records, which version 1.0 can open; format 2 with primary sources, names or chronologies, for version 1.1.0-beta.1; format 3 with case studies, connections, comparisons or corpus findings; format 4 with foundations, arguments, analysed words, proposals or conditions of a search. An older version refuses a newer format with a message.
- **Going back.** Once this version has opened the database, version 1.0 at the same address cannot read it. It warns and works in temporary memory. Nothing is deleted, and the projects reappear in the newer version. Download project files before trying a new version if you may want to return.
