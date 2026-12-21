import { equal, ok, openDemo, test, visit } from './harness.mjs';

test('genealogy: every line opens its evidence; filters keep documented apart from inferred', async ({ page, url }) => {
  await openDemo(page, url);
  await visit(page, 'genealogy');
  equal(await page.locator('.g-edge').count(), 32, 'relations');
  await page.locator('.g-edge.rel-documented').first().focus();
  await page.keyboard.press('Enter');
  await page.locator('.inspector').getByText(/Documented/).first().waitFor();
  ok(await page.locator('.inspector blockquote').count() > 0, 'evidence is quoted');
  await page.getByLabel('Basis').selectOption('documented');
  equal(await page.locator('.g-edge').count(), 6, 'documented');
  equal(await page.locator('.g-edge.rel-inferred').count(), 0, 'inferred');
  await page.getByLabel('Basis').selectOption('');
  await page.getByRole('button', { name: /Opposition/ }).click();
  equal(await page.locator('.g-edge.rel-opposition').count(), 0, 'opposition hidden');
  await page.getByRole('button', { name: 'List', exact: true }).click();
  await page.locator('.relation').first().waitFor();
});

test('genealogy: click, focus on a claim, drag and zoom', async ({ page, url }) => {
  await openDemo(page, url);
  await visit(page, 'genealogy');
  await page.locator('.g-node').first().click();
  await page.locator('.inspector-title').waitFor();
  await page.getByRole('button', { name: 'Focus here' }).click();
  await page.waitForFunction(() => document.querySelectorAll('.g-node').length < 36);
  const view = () => page.evaluate(() => document.querySelector('.canvas svg > g').getAttribute('transform'));
  const a = await view();
  const b = await page.locator('.canvas').boundingBox();
  await page.mouse.move(b.x + 300, b.y + b.height - 90); await page.mouse.down(); await page.mouse.move(b.x + 380, b.y + b.height - 60, { steps: 4 }); await page.mouse.up();
  ok((await view()) !== a, 'moved');
  const c = await view();
  await page.getByRole('button', { name: 'Zoom in' }).click();
  ok((await view()) !== c, 'zoomed');
});

test('suggested links are proposed as inferred similarity only', async ({ page, url }) => {
  await openDemo(page, url);
  await visit(page, 'genealogy');
  await page.getByRole('button', { name: 'Suggest links' }).click();
  await page.locator('dialog .proposal').first().getByRole('button').first().click();
  equal(await page.locator('dialog').last().getByLabel('Relation', { exact: true }).inputValue(), 'similar', 'type');
  ok(await page.getByRole('radio', { name: /Inferred/ }).isChecked(), 'inferred');
});

test('timeline: six filters, grouping, scale, and period kept apart from date', async ({ page, url }) => {
  await openDemo(page, url);
  await visit(page, 'timeline');
  const rows = page.locator('.tl-row');
  equal(await rows.count(), 37, 'rows');
  for (const label of ['Any author', 'Any publication', 'Any concept', 'Any discipline', 'Any type of claim', 'Any controversy']) {
    const s = page.getByLabel(label);
    await s.selectOption({ index: 1 });
    const n = await rows.count();
    ok(n > 0 && n < 37, `${label} narrows the list (${n})`);
    await s.selectOption({ index: 0 });
  }
  await page.getByLabel('Group by').selectOption('controversy');
  ok(await page.locator('.tl-group').count() >= 3, 'groups');
  await page.getByLabel('Group by').selectOption('none');
  ok(await page.locator('.tl-break').count() > 0, 'intervals left out');
  await page.getByRole('button', { name: 'True scale' }).click();
  equal(await page.locator('.tl-break').count(), 0, 'true scale');
  ok(await page.locator('.tl-bar').count() > 5, 'periods');
  await page.getByLabel('Show period discussed').uncheck();
  equal(await page.locator('.tl-row .tl-bar').count(), 0, 'periods hidden');
});

test('controversies are organized from relations and kept as editable drafts', async ({ page, url }) => {
  await openDemo(page, url);
  await visit(page, 'controversies');
  await page.getByRole('button', { name: 'Organize from relations' }).click();
  await page.locator('.drafts .machine').first().waitFor();
  await page.locator('.drafts').getByRole('button', { name: 'Save and edit' }).first().click();
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await page.locator('dialog').getByLabel('Title').fill('A drafted controversy');
  await page.locator('dialog').getByRole('button', { name: 'Save' }).click();
  await page.locator('dialog').waitFor({ state: 'detached' });
  await page.getByText('A drafted controversy').first().waitFor();
});
test('a controversy page has every required part', async ({ page, url }) => {
  await openDemo(page, url);
  await visit(page, 'controversies-dvphilosophy');
  for (const t of ['Proponents', 'Claims', 'Evidence', 'Counterarguments', 'Disagreements of method', 'Unresolved', 'On consensus']) await page.getByRole('heading', { name: t, exact: true }).first().waitFor();
});

test('concepts: a new attestation is never equated automatically', async ({ page, url }) => {
  await openDemo(page, url);
  await visit(page, 'concepts-dkwater');
  const before = await page.locator('.eq-not-assessed').count();
  await page.getByRole('button', { name: 'Add attestation' }).first().click();
  await page.getByLabel('Term').fill('āpaḥ');
  await page.getByLabel('Civilization or tradition').fill('Vedic');
  await page.getByLabel('Meaning in context').fill('The waters, addressed as goddesses.');
  await page.locator('dialog button[type=submit]').click();
  await page.locator('dialog').waitFor({ state: 'detached' });
  equal(await page.locator('.eq-not-assessed').count(), before + 3, 'new pairs');
  await page.getByRole('button', { name: 'Assess' }).first().click();
  await page.getByLabel('Judgement').selectOption('distinct');
  await page.locator('dialog button[type=submit]').click();
  await page.locator('dialog').getByText('Give the reasons for this judgement').waitFor();
  await page.getByLabel('Reasons').fill('One is a deity, the other a material principle.');
  await page.locator('dialog button[type=submit]').click();
  await page.locator('.eq-distinct').waitFor();
});

const breakStorage = (page) => page.evaluate(() => { const put = IDBObjectStore.prototype.put; window.restorePut = () => { IDBObjectStore.prototype.put = put; }; IDBObjectStore.prototype.put = () => { throw new DOMException('Storage is full', 'QuotaExceededError'); }; });

test('a failed save never discards what was typed', { allowConsole: true }, async ({ page, url }) => {
  await openDemo(page, url);
  const cases = [
    { view: 'concepts-dkwater', open: () => page.getByRole('button', { name: 'Add attestation' }).first().click(), field: 'Meaning in context', also: { Term: 'āpaḥ', 'Civilization or tradition': 'Vedic' }, save: 'dialog button[type=submit]' },
    { view: 'gaps', open: () => page.getByRole('button', { name: 'Record a gap' }).click(), field: null, save: 'dialog button[type=submit]' },
    { view: 'overview', open: async () => {}, field: 'New research question', save: '.inline-form button[type=submit]' },
    { view: 'library-dbbenn', open: async () => {
      await page.locator('.source-text').waitFor();
      await page.evaluate(() => { const s = document.querySelector('.source-text [data-start]'); const r = document.createRange(); r.selectNodeContents(s); getSelection().removeAllRanges(); getSelection().addRange(r); });
      await page.locator('.pick button', { hasText: /Annotate/ }).click();
    }, field: 'Annotation', save: 'button:has-text("Save annotation")' },
  ];
  for (const c of cases) {
    await visit(page, c.view);
    await c.open();
    for (const [label, value] of Object.entries(c.also ?? {})) await page.getByLabel(label).fill(value);
    const areas = c.field ? [page.getByLabel(c.field, { exact: true })] : await page.locator('dialog textarea').all();
    for (const area of areas) await area.fill(`Typed in ${c.view}`);
    await breakStorage(page);
    await page.locator(c.save).click();
    await page.waitForTimeout(250);
    equal(await areas[0].inputValue(), `Typed in ${c.view}`, c.view);
    await page.evaluate(() => window.restorePut());
    await page.locator(c.save).click();
    await page.locator('p, h2, h3, dd, td').filter({ hasText: `Typed in ${c.view}` }).first().waitFor();
  }
});

test('research gaps explain themselves; pursuing and dismissing persist', async ({ page, url }) => {
  await openDemo(page, url);
  await visit(page, 'gaps');
  await page.getByText('None of them shows that a question is new').waitFor();
  const first = page.locator('.gap').first();
  for (const h of ['Why it is raised', 'What it cannot show', 'Next step']) await first.getByText(h).waitFor();
  const title = await first.locator('h2').innerText();
  await first.getByRole('button', { name: 'Dismiss' }).click();
  await page.getByRole('button', { name: 'Dismissed 1' }).waitFor();
  await page.locator('.gap').first().getByRole('button', { name: 'Pursue' }).click();
  await page.getByRole('button', { name: 'Pursuing 2' }).waitFor();
  await page.reload();
  await page.getByRole('button', { name: 'Dismissed 1' }).click();
  equal(await page.locator('.gap h2').first().innerText(), title, 'dismissed gap');
});
