# Sources of the demonstration

This page is about the general demonstration. The nine Egyptology projects have [their own list](EGYPTOLOGY_SOURCES.md).

The demonstration asks whether Greek philosophy and science were imported from Egypt and Babylonia, and follows the argument from Herodotus to 1921.

## What is genuine

Every quotation comes from a public-domain work in a Project Gutenberg transcription. The attached excerpts contain each quotation in its context.

| Author | Work | Translator | Ebook | Excerpts |
|---|---|---|---|---|
| Herodotus | *The Histories* | Macaulay | [2707](https://www.gutenberg.org/ebooks/2707) | 1 |
| Plato | *Republic* | Jowett | [1497](https://www.gutenberg.org/ebooks/1497) | 1 |
| Diogenes Laertius | *The Lives and Opinions of Eminent Philosophers* | Yonge | [57342](https://www.gutenberg.org/ebooks/57342) | 3 |
| Grote | *A History of Greece* | – | [56342](https://www.gutenberg.org/ebooks/56342) | 3 |
| Schwegler | *A History of Philosophy in Epitome* | Seelye | [41412](https://www.gutenberg.org/ebooks/41412) | 2 |
| Cocker | *Christianity and Greek Philosophy* | – | [27571](https://www.gutenberg.org/ebooks/27571) | 1 |
| Rawlinson | *The Seven Great Monarchies of the Ancient Eastern World* | – | [16164](https://www.gutenberg.org/ebooks/16164) | 1 |
| Nietzsche | *Philosophy during the Tragic Age of the Greeks* in *Early Greek Philosophy and Other Essays* | Mügge | [51548](https://www.gutenberg.org/ebooks/51548) | 1 |
| Benn | *The Greek Philosophers* | – | [57126](https://www.gutenberg.org/ebooks/57126) | 2 |
| Sayce | *The Religions of Ancient Egypt and Babylonia* | – | [35856](https://www.gutenberg.org/ebooks/35856) | 1 |
| Williams | *A History of Science* | – | [1705](https://www.gutenberg.org/ebooks/1705) | 4 |
| Libby | *An Introduction to the History of Science* | – | [40706](https://www.gutenberg.org/ebooks/40706) | 2 |
| Burnet | *Philosophy* in *The Legacy of Greece* | – | [22259](https://www.gutenberg.org/ebooks/22259) | 2 |
| Heath | *Mathematics and Astronomy* in *The Legacy of Greece* | – | [22259](https://www.gutenberg.org/ebooks/22259) | 4 |

The excerpts were cut from the plain-text files on gutenberg.org on 21 December 2026. Lines were reflowed, and italic marks and note numbers removed. The transcriptions do not record printed page numbers, so the demonstration gives none and uses books, chapters and sections instead.

## One deliberate discrepancy

Williams (1904) quotes Rawlinson. The attached text of Rawlinson reads "might not **even** yet have dawned", but "even" is missing in Williams. The claim records Williams's wording and is marked *Disputed*, so that the comparison panel has something real to show. Which edition Williams used has not been checked.

## What is illustrative

The restatements, relations, comparisons, positions, statuses and notes were written for this demonstration and are labelled that way in the app. "Manually verified" there shows how a completed check is recorded. It does not mean that a specialist reviewed the claim.

## Reading list

West (1971), Bernal (1987) and Burkert (1992) are real publications, listed as further reading and tagged *not consulted*. No claim is attributed to them.

## Checking it again

`npm run verify:demo` matches every quotation and every documented relation against the attached excerpts. It downloads the transcriptions from gutenberg.org to compare the excerpts with those as well. Behind a proxy, set `NODE_USE_ENV_PROXY=1`. To avoid the download, give it a folder of files named by ebook number: `npm run verify:demo -- <folder>`.

Several of these authors explain ideas by the supposed character of nations or races. The sample keeps their words because that habit of explanation is part of the history being studied.
