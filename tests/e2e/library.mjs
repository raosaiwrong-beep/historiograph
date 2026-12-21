import { equal, makePdf, newProject, ok, test, upload, visit } from './harness.mjs';

const start = async (page, url) => { await newProject(page, url); await visit(page, 'library'); await page.getByRole('button', { name: 'Add publications' }).first().click(); };
const PAGES = [['Philosophy, it is said, was derived from Egypt.', 'This opinion has no witness.'], ['The oldest authorities knew nothing of such a derivation.']];

for (const standalone of [false, true]) test(`PDF with printed page numbers [${standalone ? 'standalone file' : 'hosted'}]`, { standalone }, async ({ page, url }) => {
  await start(page, url);
  await upload(page, ['study.pdf', makePdf(PAGES, { firstLabel: 147, title: 'On Derivation' })]);
  await page.getByText('Complete the record').waitFor();
  await page.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('link', { name: /On Derivation/ }).click();
  await page.getByText('Page numbers are taken from the file').waitFor();
  await page.getByRole('button', { name: 'Find claims' }).click();
  await page.getByRole('button', { name: 'Find passages' }).click();
  await page.locator('.proposal').filter({ hasText: 'derived from Egypt' }).getByRole('button', { name: 'Record claim' }).click();
  equal(await page.getByLabel('Printed page').inputValue(), '147', 'printed page');
  await page.getByLabel('Claim, restated in one sentence').fill('Philosophy was said to come from Egypt.');
  await page.locator('dialog button[type=submit]').click();
  await page.locator('dialog').waitFor({ state: 'detached' });
  await visit(page, 'verification');
  await page.getByRole('link', { name: /Philosophy was said/ }).first().click();
  await page.getByRole('button', { name: 'Page image' }).click();
  await page.waitForFunction(() => { const c = document.querySelector('.page-image canvas'); if (!c || !c.width) return false; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 0; i < d.length; i += 4) if (d[i] < 100 && d[i + 3] > 0) return true; return false; });
});

test('PDF without page labels never yields a page number; a scan is reported', async ({ page, url }) => {
  await start(page, url);
  await upload(page, ['plain.pdf', makePdf(PAGES)], ['scan.pdf', makePdf([[], []])]);
  await page.getByText(/contains no readable text/).waitFor();
  await page.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('link', { name: /plain/ }).click();
  await page.getByText('They are not printed page numbers').waitFor();
  await page.getByRole('button', { name: 'Find claims' }).click();
  await page.getByRole('button', { name: 'Find passages' }).click();
  await page.getByRole('button', { name: 'Record claim' }).first().click();
  equal(await page.getByLabel('Printed page').inputValue(), '', 'page');
  ok(/not a printed page/.test(await page.getByLabel('Other locator').inputValue()), 'locator says so');
});

test('BibTeX and RIS import; duplicates and broken files are reported', async ({ page, url }) => {
  await start(page, url);
  const bib = '@book{a,title={The Greek Philosophers},author={Benn, Alfred William},year={1882}}\n@article{b,title={Second},author={M{\\"u}ller, K.},year={1900},journal={Isis}}';
  await upload(page, ['refs.bib', bib], ['refs.ris', 'TY  - BOOK\nTI  - Third\nAU  - Heath, T.\nPY  - 1921\nER  - \nTY  - BOOK\nTI  - The Greek philosophers\nPY  - 1882\nER  - '], ['broken.pdf', 'not a pdf'], ['a.docx', 'x']);
  await page.getByText('refs.bib: 2 records').waitFor();
  await page.getByText(/1 record already in the library/).waitFor();
  await page.getByText(/could not be read as a PDF/).waitFor();
  await page.getByText(/not a supported type/).waitFor();
  await page.getByRole('button', { name: 'Done' }).click();
  await page.getByText('3 publications', { exact: true }).waitFor();
  await page.getByText('Müller').waitFor();
});

test('DOI lookup with a simulated Crossref answer', { network: true }, async ({ page, url, outside }) => {
  await page.route('https://api.crossref.org/**', (r) => r.fulfill({ json: { message: { type: 'journal-article', title: ['A Simulated Record'], author: [{ family: 'Doe', given: 'J.' }], issued: { 'date-parts': [[1999]] }, 'container-title': ['Test Journal'], DOI: '10.5555/test' } }, headers: { 'access-control-allow-origin': '*' } }));
  await start(page, url);
  await page.getByRole('button', { name: 'By DOI' }).click();
  await page.getByLabel('DOI').fill('https://doi.org/10.5555/test');
  await page.getByRole('button', { name: 'Look up' }).click();
  await page.getByText('Record supplied by Crossref').waitFor();
  await page.getByRole('button', { name: 'Add to library' }).click();
  await page.getByRole('heading', { name: 'A Simulated Record' }).waitFor();
  equal(outside.length, 1, 'requests');
});

test('DOI lookup that fails says so and offers a labelled placeholder', { network: true, allowConsole: true }, async ({ page, url }) => {
  await page.route(/crossref|openalex/, (r) => r.abort());
  await start(page, url);
  await page.getByRole('button', { name: 'By DOI' }).click();
  await page.getByLabel('DOI').fill('nonsense');
  await page.getByRole('button', { name: 'Look up' }).click();
  await page.getByText(/does not look like a DOI/).waitFor();
  await page.getByLabel('DOI').fill('10.5555/test');
  await page.getByRole('button', { name: 'Look up' }).click();
  await page.getByText('No record was retrieved').waitFor();
  await page.getByRole('button', { name: 'Save as incomplete record' }).click();
  await page.getByRole('heading', { name: /Unidentified work/ }).waitFor();
  await page.getByRole('button', { name: 'Complete the record' }).waitFor();
});

test('annotations are kept with their passage', async ({ page, url }) => {
  await start(page, url);
  await upload(page, ['n.md', '# A Study\n\n## One\n\nGeometry is older than Thales.\n\n## Two\n\nNothing more.']);
  await page.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('link', { name: /A Study/ }).click();
  await page.locator('.source-text').waitFor();
  await page.evaluate(() => { const s = [...document.querySelectorAll('.source-text [data-start]')].find((x) => x.textContent.includes('Geometry is older')); const r = document.createRange(); r.selectNodeContents(s); getSelection().removeAllRanges(); getSelection().addRange(r); });
  await page.locator('.pick button', { hasText: /Annotate/ }).click();
  await page.getByLabel('Annotation').fill('Compare Herodotus 2.109.');
  await page.getByRole('button', { name: 'Save annotation' }).click();
  await page.getByText('Annotation saved.').waitFor();
  await page.reload();
  await page.getByRole('button', { name: /Annotations/ }).click();
  await page.getByText('Compare Herodotus 2.109.').waitFor();
});
