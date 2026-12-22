# Test report

Release 1.0.1, 22 December 2026. Tested on Linux, using the built files.

## Results

| Check | Command | Result |
|---|---|---|
| Unit tests | `npm test` | 79 passed, 0 failed |
| Browser tests | `npm run test:e2e` | 43 passed, 0 failed in each of Chromium 153, Firefox 155 and WebKit 26.6, three rounds each |
| Demonstration sources | `npm run verify:demo` | 28 excerpts match the files on gutenberg.org; 36 of 37 quotations exact, 1 deliberately different |
| Type check | `npm run typecheck` | No errors |
| Known vulnerabilities in shipped packages | `npm audit --omit=dev` | None reported |

The browser tests need Playwright installed globally with its browsers, and a build (`npm run build:all`) first. Set `BROWSER=firefox` or `BROWSER=webkit` to change the browser. `.github/workflows/browser-tests.yml` runs all three on every push.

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

## Outside services

| Service | Tested live | Tested with simulated answers |
|---|---|---|
| Crossref | Yes: an article, a book and a chapter, plus DOIs that do not exist | Yes |
| OpenAlex | **No** (blocked in the test environment) | Yes |
| Anthropic | **No** (no API key was used) | Yes, including an invented quotation, which was discarded, and a rejected key |
| Local or OpenAI-format server | **No** | Yes |

The live test found that Crossref sometimes returns an error that a browser cannot read: once in 25 requests. The app now asks a second time before it reports a failure. It also found two punctuation faults in imported titles, now corrected.

## Not tested

- Safari itself and real phones. WebKit on Linux shares Safari's engine but is not the same product, and phone results come from emulation. Firefox offers no phone emulation, so there only the screen size and touch were tested.
- Screen readers. Automated accessibility rules do not replace a test with people who use them.
- Use by working scholars. The reviews from a researcher's and a designer's point of view were made by the developer, an AI assistant.
- PDFs in right-to-left or vertical scripts, and very large PDFs.

## Defects found in review and repaired

- PDF import stopped when the single HTML file was opened from disk.
- Genealogy lines ran behind claims they did not concern, and two relations between the same claims hid each other.
- Claim text overflowed its box in exported graph images.
- The verification view did not scroll to the quotation on phones.
- The report did not count disputed claims in its summary.
- Messages covered the export buttons.
- A chosen dark theme flashed white while the page loaded, and a setting changed in that moment could have replaced the stored ones.
- A passage selected before the source view was ready was not noticed.
- Some forms closed before a save had finished, so a failed save would have lost the text just typed. A test now covers this.
