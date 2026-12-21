import { equal, newProject, ok, openDemo, test, upload, visit } from './harness.mjs';

const TEXT = 'Herodotus reports that geometry was invented in Egypt.\n\nThere is no evidence that philosophy came with it. The Greeks derived their method from practice.';

const select = (page, words) => page.evaluate((w) => {
  const spans = [...document.querySelectorAll('.source-text [data-start]')];
  const span = spans.find((s) => s.textContent.includes(w));
  const node = span.firstChild, at = node.textContent.indexOf(w);
  const r = document.createRange(); r.setStart(node, at); r.setEnd(node, at + w.length);
  const s = getSelection(); s.removeAllRanges(); s.addRange(r);
}, words);

for (const standalone of [false, true]) for (const phone of [false, true])
  test(`core workflow: import, select, record, compare, verify, edit [${standalone ? 'standalone file' : 'hosted'}, ${phone ? 'phone' : 'desktop'}]`, { standalone, phone }, async ({ page, url }) => {
    await newProject(page, url);
    await visit(page, 'library');
    await page.getByRole('button', { name: 'Add publications' }).first().click();
    await upload(page, ['essay.txt', TEXT]);
    await page.getByText('Complete the record before citing it').waitFor();
    await page.getByRole('button', { name: 'Done' }).click();
    await page.getByRole('link', { name: /essay/ }).click();
    await page.locator('.source-text').waitFor();
    await select(page, 'There is no evidence that philosophy came with it.');
    await page.locator('.pick button').first().click();
    const quote = page.getByLabel('Original quotation');
    equal(await quote.inputValue(), 'There is no evidence that philosophy came with it.', 'selected wording');
    await page.getByLabel('Claim, restated in one sentence').fill('Philosophy did not come from Egypt.');
    equal(await page.getByLabel('Printed page').inputValue(), '', 'no page is invented');
    await page.getByRole('button', { name: 'Record claim', exact: true }).last().click();
    await page.locator('dialog').waitFor({ state: 'detached' });

    await visit(page, 'claims');
    await page.getByRole('link', { name: /Philosophy did not come from Egypt/ }).click();
    await page.locator('.detail .status', { hasText: 'Source located' }).first().waitFor();
    await page.getByRole('link', { name: /Compare|Review|Verify/ }).first().click();
    await page.locator('.h-claim').waitFor();
    await page.getByLabel('Reason or remark').fill('Compared with the printed edition.');
    await page.getByRole('button', { name: 'I have checked it' }).click();
    await page.getByText('Current status: manually verified').waitFor();

    // Changing the wording must withdraw the review.
    await page.getByRole('button', { name: 'Edit' }).click();
    await quote.fill('There is some evidence that philosophy came with it.');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await page.getByText('Current status: unverified').waitFor();
    await page.getByText('Differs from the source').waitFor();

    await page.reload();
    await page.getByText('Current status: unverified').waitFor();
  });

test('a claim cannot be saved without a publication and a restatement', async ({ page, url }) => {
  await openDemo(page, url);
  await visit(page, 'claims');
  await page.getByRole('button', { name: 'Record a claim' }).click();
  await page.getByRole('button', { name: 'Record claim' }).click();
  await page.getByRole('alert').filter({ hasText: 'not saved' }).waitFor();
});

test('the demonstration shows the misquotation found in Williams', async ({ page, url }) => {
  await openDemo(page, url);
  await visit(page, 'verification-dc25');
  await page.getByText('Differs from the source').waitFor();
  equal(await page.locator('.diff ins').innerText(), 'even', 'missing word');
  // The highlighted passage must be inside the visible part of the pane.
  await page.waitForTimeout(400);
  ok(await page.evaluate(() => { const a = document.querySelector('.source-text').getBoundingClientRect(), b = document.querySelector('.h-active').getBoundingClientRect(); return b.top >= a.top && b.top < a.bottom - 40; }), 'passage in view');
});
test('the passage is scrolled into view on a phone', { phone: true }, async ({ page, url }) => {
  await openDemo(page, url);
  await visit(page, 'verification-dc25');
  await page.locator('.h-active').first().waitFor();
  await page.waitForTimeout(500);
  ok(await page.evaluate(() => { const a = document.querySelector('.source-text').getBoundingClientRect(), b = document.querySelector('.h-active').getBoundingClientRect(); return b.top >= a.top && b.top < a.bottom - 40; }), 'passage in view');
});

test('claims can be filtered, deleted and restored with undo', async ({ page, url }) => {
  await openDemo(page, url);
  await visit(page, 'claims');
  await page.getByPlaceholder('Search wording, author or title').fill('Benn');
  const count = page.locator('.split-list .count');
  await page.waitForFunction(() => !/^37/.test(document.querySelector('.split-list .count').textContent));
  const n = parseInt(await count.innerText(), 10);
  ok(n > 0 && n < 37, 'filtered');
  await page.locator('.claim-line').first().click();
  await page.getByRole('button', { name: /Delete/ }).last().click();
  await count.getByText(`${n - 1} of 36 claims`).waitFor();
  await page.getByRole('button', { name: 'Undo' }).click();
  await count.getByText(`${n} of 37 claims`).waitFor();
});

test('influence without evidence is refused; with evidence it is recorded', async ({ page, url }) => {
  await openDemo(page, url);
  await visit(page, 'genealogy');
  await page.getByRole('button', { name: 'Add relation' }).click();
  const d = page.locator('dialog');
  await d.getByLabel('This claim').fill('Benn');
  await d.locator('.picker li button').first().click();
  await d.getByLabel('That claim').fill('Burnet');
  await d.locator('.picker li button').first().click();
  await d.getByLabel('Relation', { exact: true }).selectOption('influences');
  ok(await d.getByRole('radio', { name: /Inferred/ }).isDisabled(), 'inferred is not offered');
  await d.getByLabel('Why do you relate them?').fill('A test.');
  await d.getByRole('button', { name: 'Record relation' }).click();
  await d.getByRole('alert').filter({ hasText: 'needs the words' }).waitFor();
  await d.getByLabel('Words that state the connection').fill('Dr. Zeller in his wonderfully learned, clear, and sagacious work');
  await d.getByLabel('Found in').selectOption('dbbenn');
  await d.getByRole('button', { name: 'Check against the attached text' }).click();
  await d.locator('[role=status]').filter({ hasText: /match|found/i }).waitFor();
  await d.getByRole('button', { name: 'Record relation' }).click();
  await d.waitFor({ state: 'detached' });
  await page.getByText(/33 relations/).waitFor();
});
