import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { equal, newProject, ok, openDemo, root, test, visit } from './harness.mjs';
import { openEgyptology } from './egyptology.mjs';

const VIEWS = ['overview', 'library', 'library-dbbenn', 'claims', 'claims-dc11', 'verification', 'verification-dc25', 'genealogy', 'timeline', 'controversies', 'controversies-dvphilosophy', 'concepts', 'concepts-dkwater', 'gaps', 'notebook', 'notebook-dn01', 'export', 'preferences', 'projects'];
const axe = await readFile(path.join(root, 'node_modules/axe-core/axe.min.js'), 'utf8');

const audit = async (page, where) => {
  const found = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })).violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => `${n.target.join(' ')} ${n.any[0]?.message ?? ''}`).join(' ; ')}`));
  ok(!found.length, `${where}: ${found.join('\n')}`);
};
for (const [label, options] of [['desktop, light', {}], ['desktop, dark', { dark: true }], ['phone, light', { phone: true }], ['phone, dark', { phone: true, dark: true }]])
  test(`accessibility and overflow in all views [${label}]`, options, async ({ page, url }) => {
    await page.addInitScript(axe);
    await page.goto(url);
    await page.locator('.welcome').waitFor();
    await audit(page, 'welcome');
    await openDemo(page, url);
    for (const v of VIEWS) {
      await visit(page, v);
      await page.waitForTimeout(150);
      await audit(page, v);
      equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, `${v} sideways overflow`);
      const small = options.phone ? await page.evaluate(() => [...document.querySelectorAll('.btn:not(.btn-quiet), .tabbar a, .tabbar button, select')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height < 28; }).map((e) => e.textContent)) : [];
      equal(small, [], `${v} small targets`);
    }
    await visit(page, 'claims');
    await page.getByRole('button', { name: 'Record a claim' }).click();
    await audit(page, 'claim editor');
    ok(await page.evaluate(() => { const d = document.querySelector('dialog').getBoundingClientRect(); return d.left >= 0 && d.right <= innerWidth && d.bottom <= innerHeight + 1; }), 'dialog fits');
  });

const ANCIENT = ['overview', 'sources', 'sources-exowenamun', 'names', 'names-exnkush', 'interpretations', 'interpretations-exowenamun', 'reigns', 'reigns-18', 'signs', 'claims-exc06', 'cases', 'cases-exb1', 'foundations', 'trace', 'trace-exb1', 'comparisons', 'connections', 'connections-exosepedher', 'corpus', 'corpus-exfwretched', 'corpus-search', 'gaps', 'projects'];
for (const [label, options] of [['desktop, light', {}], ['desktop, dark', { dark: true }], ['phone, light', { phone: true }], ['phone, dark', { phone: true, dark: true }]])
  test(`accessibility and overflow in the Egyptology views [${label}]`, options, async ({ page, url }) => {
    await page.addInitScript(axe);
    await openEgyptology(page, url, 'Egypt and its neighbours: Nubia, Mesopotamia and the Mediterranean');
    for (const v of ANCIENT) {
      await visit(page, v);
      await page.waitForTimeout(150);
      await audit(page, v);
      equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, `${v} sideways overflow`);
    }
    if (options.phone) for (const v of ANCIENT) {
      await page.setViewportSize({ width: 340, height: 700 });
      await visit(page, v);
      equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, `${v} sideways overflow on a narrow phone`);
    }
    await visit(page, 'sources-exowenamun');
    for (const name of ['Edit', 'Add passage', 'Add event', 'Record a disputed place in Column 2, lines 19–22', 'Edit passage Column 2, lines 19–22']) {
      await page.getByRole('button', { name, exact: true }).first().click();
      await page.locator('dialog').waitFor();
      await audit(page, `dialog: ${name}`);
      await page.keyboard.press('Escape');
      await page.locator('dialog').waitFor({ state: 'detached' });
    }
    await page.locator('.words summary').first().click();
    await audit(page, 'words of a passage');
    await visit(page, 'cases-exb1');
    for (const x of await page.locator('.argument-open summary').all()) await x.click();
    await audit(page, 'arguments laid open');
    for (const [v, name] of [['cases-exb1', /^Edit argument for/], ['foundations', 'New foundation'], ['sources-exowenamun', 'Add a proposal']]) {
      await visit(page, v);
      await page.getByRole('button', { name }).first().click();
      await page.locator('dialog').waitFor();
      await audit(page, `dialog: ${name}`);
      await page.keyboard.press('Escape');
      await page.locator('dialog').waitFor({ state: 'detached' });
    }
  });

test('keyboard: search opens, finds and goes to a claim; Escape closes', async ({ page, url }) => {
  await openDemo(page, url);
  await page.keyboard.press('Control+k');
  await page.getByLabel('Search', { exact: true }).fill('superficial resemblances');
  await page.keyboard.press('Enter');
  await page.getByRole('heading', { name: /superficial resemblances/ }).first().waitFor();
  await page.keyboard.press('Control+k');
  await page.locator('dialog').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('dialog').waitFor({ state: 'detached' });
});

test('theme preference is applied and remembered', async ({ page, url }) => {
  await openDemo(page, url);
  await visit(page, 'preferences');
  await page.getByRole('button', { name: 'Dark', exact: true }).click();
  const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  equal(await bg(), 'rgb(19, 21, 23)', 'dark');
  await page.waitForTimeout(150);
  // Watch every colour the page passes through while it loads: it must never flash white.
  await page.addInitScript(() => { window.colours = new Set(); const look = () => { if (document.querySelector('#root')?.childElementCount) window.colours.add(getComputedStyle(document.body).backgroundColor); requestAnimationFrame(look); }; look(); });
  await page.reload();
  await page.locator('.switch').first().waitFor();
  equal(await bg(), 'rgb(19, 21, 23)', 'after reload');
  await page.waitForTimeout(100);
  equal(await page.evaluate(() => [...window.colours]), ['rgb(19, 21, 23)'], 'colours while loading');
});

test('empty project: every view explains itself', async ({ page, url }) => {
  await newProject(page, url);
  for (const v of ['overview', 'library', 'claims', 'verification', 'genealogy', 'timeline', 'controversies', 'concepts', 'gaps', 'notebook', 'export']) {
    await visit(page, v);
    ok((await page.locator('main').innerText()).length > 40, v);
  }
  await visit(page, 'claims-doesnotexist');
  await page.getByText('no longer exists').waitFor();
});

test('without storage the app still works and warns', async ({ page, url }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'indexedDB', { get() { throw new DOMException('denied', 'SecurityError'); } }));
  await openDemo(page, url);
  await page.locator('.banner').waitFor();
  await visit(page, 'claims');
  await page.getByText('37 claims').waitFor();
});

test('two tabs stay in step', async ({ page, context, url }) => {
  await openDemo(page, url);
  const other = await context.newPage();
  await other.goto(url);
  await other.locator('.figures').waitFor();
  await page.getByLabel('New research question').fill('A question from the first tab?');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await other.getByText('A question from the first tab?').waitFor({ timeout: 8000 });
});

test('a large project stays usable (1,500 claims)', async ({ page, url }) => {
  await openDemo(page, url);
  await page.evaluate(async () => {
    const dbs = await indexedDB.databases();
    const db = await new Promise((r, j) => { const q = indexedDB.open(dbs[0].name); q.onsuccess = () => r(q.result); q.onerror = j; });
    const tx = db.transaction('claims', 'readwrite'), s = tx.objectStore('claims');
    const one = await new Promise((r) => { const q = s.get('dc11'); q.onsuccess = () => r(q.result); });
    for (let i = 0; i < 1463; i++) s.put({ ...one, id: `bulk${i}`, normalized: `Bulk claim ${i} about water and origins` });
    await new Promise((r) => { tx.oncomplete = r; });
    db.close();
  });
  await page.reload();
  await visit(page, 'claims');
  await page.getByText('1,500 claims').waitFor();
  const t = Date.now();
  await page.getByPlaceholder('Search wording, author or title').fill('Bulk claim 77 ');
  await page.getByText('Bulk claim 77 about').waitFor();
  ok(Date.now() - t < 1500, `search took ${Date.now() - t} ms`);
  for (const v of ['timeline', 'gaps', 'genealogy', 'overview']) { const a = Date.now(); await visit(page, v); await page.locator('h1').waitFor(); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); ok(Date.now() - a < 5000, `${v} took ${Date.now() - a} ms`); }
});
