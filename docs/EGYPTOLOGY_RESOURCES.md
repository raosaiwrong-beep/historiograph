# Egyptological databases: what can be connected

Tested on 22 December 2026 from a cloud computer. "CORS" says whether a page on another site may read the answer, which an application without a server depends on.

| Resource | Reached | Interface for programs | CORS | Licence stated | What Historiograph does |
|---|---|---|---|---|---|
| [ORAEC](https://github.com/oraec/corpus_raw_data), texts of the TLA | Yes | One JSON file per text on GitHub, with a list of texts | Yes | CC BY-SA 4.0; list of Trismegistos numbers CC0 | **Imports texts and searches the list** |
| [Thesaurus Linguae Aegyptiae](https://thesaurus-linguae-aegyptiae.de), API | Yes | Web API | Yes | Dates and other thesauri CC BY 4.0; texts CC BY-SA 4.0 | **Includes its dates for 299 rulers.** No live requests |
| Thesaurus Linguae Aegyptiae, website | A check that the visitor is human | None needed | – | As above | Links to texts and words |
| [Trismegistos](https://www.trismegistos.org) | **No** (connection reset) | Not tested | Not tested | Not checked | Links by TM number |
| [Digital Egypt for Universities](https://www.ucl.ac.uk/museums-static/digitalegypt/) (UCL) | A check that the visitor is human | None found | – | Not checked | Stores a link you give |
| [Topographical Bibliography](https://topbib.griffith.ox.ac.uk) (Griffith Institute) | Home page only | None found; the address pattern tried for single entries failed | No | None found | Stores a reference and links to the home page |
| [Unikemet](https://www.unicode.org/reports/tr57/) (Unicode) | Yes | Data file | – | Unicode License | **Includes the sign list** |
| [Crossref](https://www.crossref.org) | Yes | Web API | Yes | Records free to reuse; abstracts belong to publishers | **Looks up DOIs** (since 1.0) |

## Why some are links only

- A check that the visitor is human tells programs to stay out. Historiograph does not try to get past one.
- Trismegistos could not be reached from the test computer. This says nothing about how it works elsewhere. A connection should wait until its terms and interface have been read and tested, and its editors asked.
- Links to these sites were built from their usual address patterns. Those to Trismegistos and the TLA website could not be opened from the test computer, so please report any that fail.

## Why ORAEC and not the TLA directly

ORAEC gives a whole text in one open file, with the editor and licence, and sends only the number of the text to GitHub. The TLA remains the authority. Each imported text keeps a link to it, and readings should be checked there.

## Attribution

Imported texts carry the name of the editor and "CC BY-SA 4.0" on every version, on screen and in exports. If you publish such a text or a translation made from it, name the editors and use the same licence.
