import { equal, ok, openDemo, test, visit } from './harness.mjs';

export const openEgyptology = async (page, url, title) => {
  await page.goto(url);
  await page.getByRole('button', { name: `Open the project “${title}”` }).click();
  await page.locator('.figures').waitFor();
  await page.waitForFunction(() => location.hash === '#overview');
};
const newEgyptProject = async (page, url) => {
  await page.goto(url);
  await page.getByRole('button', { name: 'Start a project' }).click();
  await page.getByLabel('Title').fill('Test project');
  await page.getByLabel('Central question').fill('Who read this?');
  await page.getByLabel('Discipline').fill('Egyptology');
  ok(await page.getByRole('checkbox', { name: /^Egyptology/ }).isChecked(), 'the module is suggested by the discipline');
  await page.locator('dialog button[type=submit]').click(); await saved(page);
  await page.waitForFunction(() => location.hash === '#overview');
};
const RELIGION = 'One god or many? Gods whose roles changed';
const saved = (page) => page.locator('dialog').waitFor({ state: 'detached' });

test('all nine Egyptology projects open from the first screen and stay separate', async ({ page, url }) => {
  await page.goto(url);
  await page.locator('.demos').waitFor();
  const titles = await page.locator('.demos button').evaluateAll((b) => b.map((x) => x.getAttribute('aria-label').match(/“(.+)”/)[1]));
  equal(titles.length, 9, 'projects offered');
  for (const [i, title] of titles.entries()) {
    if (i) await visit(page, 'projects');
    await page.getByRole('button', { name: `Open the project “${title}”` }).click();
    await page.waitForFunction((t) => location.hash === '#overview' && document.querySelector('h1')?.textContent === t, title);
  }
  await visit(page, 'projects');
  equal(await page.getByRole('button', { name: /^Reset the project/ }).count(), 9, 'projects stored');
});

test('a primary source shows signs, transliteration, translations, commentary and a disputed place', async ({ page, url }) => {
  await openEgyptology(page, url, 'Egypt and its neighbours: Nubia, Mesopotamia and the Mediterranean');
  await visit(page, 'sources');
  await page.getByLabel('Search primary sources').fill('Wenamun');
  await page.getByText('1 source', { exact: true }).waitFor();
  await page.getByRole('link', { name: 'The story of Wenamun' }).click();
  const passage = page.getByRole('article', { name: /^Passage Column 2/ });
  for (const h of ['Transliteration', 'Translation, German', 'Translation, English', 'Commentary']) await passage.getByRole('heading', { name: h }).waitFor();
  ok(/\p{Script=Egyptian_Hieroglyphs}/u.test(await passage.locator('.glyphs').innerText()), 'signs');
  ok(await page.evaluate(() => document.fonts.check('20px "Noto Sans Egyptian Hieroglyphs"', '𓀀')), 'the sign font is part of the application');
  ok((await passage.innerText()).includes('CC BY-SA 4.0'), 'licence');
  await passage.getByText('Disputed interpretation').waitFor();
});

test('sources are filtered by kind and by the evidence they offer', async ({ page, url }) => {
  await openEgyptology(page, url, RELIGION);
  await visit(page, 'sources');
  await page.getByText('20 sources').waitFor();
  await page.getByLabel('Kind of source').selectOption('papyrus');
  await page.getByText('10 sources').waitFor();
  await page.getByLabel('Kind of source').selectOption('');
  await page.getByLabel('Evidence it offers').selectOption('archaeological');
  await page.getByRole('link', { name: /Cult objects/ }).waitFor();
});

test('record a source, a passage, a disputed reading and a discovery; reload keeps them', async ({ page, url }) => {
  await newEgyptProject(page, url);
  await visit(page, 'sources');
  await page.getByRole('button', { name: 'Add source' }).first().click();
  await page.getByLabel('Name', { exact: true }).fill('Ostracon Test 1');
  await page.getByLabel('Kind of source').last().selectOption('ostracon');
  await page.locator('dialog button[type=submit]').click(); await saved(page);
  await page.getByRole('heading', { level: 1, name: 'Ostracon Test 1' }).waitFor();
  await page.getByRole('button', { name: 'Add passage' }).click();
  await page.getByLabel('Passage', { exact: true }).fill('Line 1');
  await page.getByLabel('Signs by Gardiner number').fill('i-mn:n');
  await page.getByRole('button', { name: 'Convert to signs' }).click();
  await page.waitForFunction(() => [...document.querySelectorAll('dialog textarea, dialog input')].some((x) => x.value === '𓇋𓏠𓈖'));
  await page.getByRole('button', { name: 'Add a version' }).click();
  await page.locator('dialog .version-edit textarea').first().fill('imn m mAat');
  await page.locator('dialog .version-edit [placeholder="Made by"]').fill('Test editor');
  await page.getByRole('button', { name: 'Turn mAat into mꜣꜥt' }).click();
  await page.locator('dialog button[type=submit]').click(); await saved(page);
  await page.getByText('ꞽmn m mꜣꜥt').waitFor();
  await page.getByRole('button', { name: 'Record a disputed place in Line 1' }).click();
  await page.getByLabel('Words, signs or object').fill('mꜣꜥt');
  await page.getByLabel('Question').fill('Goddess or idea?');
  while ((await page.locator('dialog input[placeholder="Proposed reading or meaning"], dialog textarea[placeholder="Proposed reading or meaning"]').count()) < 2) await page.getByRole('button', { name: 'Add a proposal' }).click();
  const readings = page.locator('dialog [placeholder="Proposed reading or meaning"]');
  await readings.nth(0).fill('The goddess'); await readings.nth(1).fill('The idea');
  await page.locator('dialog button[type=submit]').click(); await saved(page);
  await page.getByRole('button', { name: 'Add event' }).click();
  await page.getByLabel('Year').fill('1922');
  await page.getByLabel('What happened').fill('Found in a rubbish heap');
  await page.locator('dialog button[type=submit]').click(); await saved(page);
  await page.waitForTimeout(150);
  await page.reload();
  for (const t of ['Goddess or idea?', 'Found in a rubbish heap', 'ꞽmn m mꜣꜥt']) await page.getByText(t).first().waitFor();
});

test('a name keeps its spellings, is found by plain letters and gains a role', async ({ page, url }) => {
  await openEgyptology(page, url, RELIGION);
  await visit(page, 'names');
  await page.getByLabel('Search names').fill('sutekh');
  await page.getByText('1 name', { exact: true }).waitFor();
  await page.getByRole('link', { name: /^Set/ }).click();
  await page.getByRole('heading', { name: 'Roles through time' }).waitFor();
  const before = await page.getByRole('button', { name: /^Edit role/ }).count();
  await page.getByRole('button', { name: 'Add role' }).click();
  await page.getByLabel('Period', { exact: true }).fill('New Kingdom');
  await page.getByLabel(/^Role/).fill('Protector of the sun boat');
  await page.locator('dialog button[type=submit]').click(); await saved(page);
  await page.getByText('Protector of the sun boat').waitFor();
  equal(await page.getByRole('button', { name: /^Edit role/ }).count(), before + 1, 'roles');
});

test('an interpretation is traced through publications and discoveries', async ({ page, url }) => {
  await openEgyptology(page, url, 'Was Egyptian mathematics only practical?');
  await visit(page, 'interpretations');
  await page.getByRole('heading', { name: 'Primary sources' }).waitFor();
  await page.locator('section', { hasText: 'Primary sources' }).last().getByRole('link').first().click();
  await page.getByRole('heading', { name: 'History' }).waitFor();
  const years = (await page.locator('.history > li, .trace > li, ol li').evaluateAll((l) => l.map((x) => Number(x.innerText.trim().match(/^\d{4}/)?.[0])))).filter(Boolean);
  ok(years.length > 2 && years.every((y, i) => !i || y >= years[i - 1]), `in order of date: ${years}`);
});

test('chronologies are compared, and a chronology of one’s own is added and exported', async ({ page, url }) => {
  await openEgyptology(page, url, 'Which year was it? Competing chronologies of ancient Egypt');
  await visit(page, 'reigns-12');
  await page.getByRole('heading', { name: 'Dynasty 12' }).waitFor();
  const row = page.locator('tbody tr', { has: page.getByRole('link', { name: '12', exact: true }) }).first();
  ok(/1939–1760/.test(await row.innerText()) && /3459–3246/.test(await row.innerText()) && /1,520 years/.test(await row.innerText()), await row.innerText());
  await page.getByRole('button', { name: 'Add a chronology' }).click();
  await page.locator('dialog input').first().fill('My scheme');
  await page.locator('dialog textarea').last().fill('12: 2000-1800 BCE\nnot a date');
  await page.locator('dialog').getByText('not a date').last().waitFor();
});

test('signs: a sound finds signs, and codes become hieroglyphs', async ({ page, url }) => {
  await openEgyptology(page, url, RELIGION);
  await visit(page, 'signs');
  await page.getByLabel(/^Type in keyboard letters/).fill('Htp');
  await page.getByText('ḥtp', { exact: true }).first().waitFor();
  await page.getByLabel(/^Gardiner numbers/).fill('A1-Q999');
  await page.getByText(/Q999/).first().waitFor();
  await page.getByPlaceholder('Number, sound or description').fill('nfr');
  await page.getByText('F35', { exact: true }).first().waitFor();
});

test('a text file from ORAEC is read, credited and added once', async ({ page, url }) => {
  const file = JSON.stringify({ oraec9999: { title: 'Teststele', objecttype: [{ objecttype: 'Stele' }], credits: { author: 'A. Editor' }, sentences: [{ translation: 'Ein Satz.', token: [{ written_form: 'Ptḥ', lemma_form: 'Ptḥ', lemmaID: '62980', hiero: '𓊪𓏏𓎛', lineCount: '1', pos: 'entity_name', name: 'gods_name' }] }] } });
  await newEgyptProject(page, url);
  const pick = async () => { await visit(page, 'sources'); await page.getByRole('button', { name: 'Import from ORAEC' }).click(); await page.getByTestId('oraec-input').setInputFiles({ name: 'oraec9999.json', mimeType: 'application/json', buffer: Buffer.from(file) }); await page.locator('dialog h3', { hasText: 'Teststele' }).waitFor(); };
  await pick();
  await page.locator('dialog input[type=checkbox]').first().check();
  await page.locator('dialog button[type=submit]').click(); await saved(page);
  await page.getByText(/A\. Editor, in the Thesaurus Linguae Aegyptiae/).first().waitFor();
  await visit(page, 'names');
  await page.getByRole('link', { name: /Ptḥ/ }).waitFor();
  await pick();
  await page.getByText('This text is in the project already.').waitFor();
  ok(await page.locator('dialog button[type=submit]').isDisabled(), 'no second copy');
});

test('import from ORAEC (simulated answer) sends only the number; failure is explained', { network: true, allowConsole: true }, async ({ page, url, outside }) => {
  await newEgyptProject(page, url);
  await page.route('https://raw.githubusercontent.com/**', (r) => (r.request().url().endsWith('oraec7.json') ? r.fulfill({ json: { oraec7: { title: 'Sieben', sentences: [{ translation: 'Satz', token: [] }] } }, headers: { 'access-control-allow-origin': '*' } }) : r.abort()));
  await visit(page, 'sources');
  await page.getByRole('button', { name: 'Import from ORAEC' }).click();
  await page.getByLabel('Title, museum number or ORAEC number').fill('8');
  await page.getByRole('button', { name: 'Open text' }).click();
  await page.getByText(/could not be reached/).waitFor();
  await page.getByLabel('Title, museum number or ORAEC number').fill('7');
  await page.getByRole('button', { name: 'Open text' }).click();
  await page.locator('dialog h3', { hasText: 'Sieben' }).waitFor();
  equal(outside, ['https://raw.githubusercontent.com/oraec/corpus_raw_data/main/oraec8.json', 'https://raw.githubusercontent.com/oraec/corpus_raw_data/main/oraec7.json'], 'requests');
});

test('an Egyptology project survives export and restore with its sources and names', async ({ page, url }) => {
  await openEgyptology(page, url, RELIGION);
  await visit(page, 'export');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /project file|Historiograph/i }).first().click()]);
  const body = await (await import('node:fs/promises')).readFile(await download.path(), 'utf8');
  equal(JSON.parse(body).version, 4, 'format');
  await visit(page, 'projects');
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Restore from a file' }).click()]);
  await chooser.setFiles({ name: 'copy.json', mimeType: 'application/json', buffer: Buffer.from(body) });
  await page.getByRole('heading', { level: 1, name: `${RELIGION} (copy)` }).waitFor();
  await page.waitForFunction(() => location.hash === '#overview');
  await visit(page, 'sources');
  await page.getByText('20 sources').waitFor();
});

test('the general demonstration shows no Egyptology tools', async ({ page, url }) => {
  await openDemo(page, url);
  equal(await page.getByRole('link', { name: 'Signs and transliteration' }).count(), 0, 'sign tools');
  await visit(page, 'sources');
  await page.getByText('No primary sources yet').waitFor();
});

test('two published translations of one papyrus are compared word by word', async ({ page, url }) => {
  await openEgyptology(page, url, 'Was Egyptian mathematics only practical?');
  await visit(page, 'sources-mtorhind');
  await page.getByRole('button', { name: 'Compare versions' }).click();
  const title = page.getByRole('article', { name: 'Passage Title' });
  ok(/Peet/.test(await title.innerText()) && /Chace/.test(await title.innerText()), 'both translators');
  ok(await title.locator('u, mark, ins, .only').count() > 1, 'differences are marked');
});

const EXCHANGE = 'Egypt and its neighbours: Nubia, Mesopotamia and the Mediterranean';

test('a case weighs evidence against rival answers and keeps the reader’s own judgement', async ({ page, url }) => {
  await openEgyptology(page, url, EXCHANGE);
  await visit(page, 'cases');
  equal(await page.locator('.index li').count(), 3, 'cases');
  await page.locator('.index a').first().click();
  await page.getByRole('heading', { name: 'Rival answers' }).waitFor();
  const totals = () => page.locator('.weigh tfoot td').allTextContents();
  const recorded = await totals();
  await page.getByRole('button', { name: 'Your judgement' }).click();
  const cell = page.getByRole('combobox', { name: /^Answer A, evidence/ }).first();
  await cell.selectOption('against');
  await page.getByText('You have judged 1 cell.').waitFor();
  await page.getByLabel('Your conclusion').fill('Open for me.');
  await page.getByRole('button', { name: 'Save conclusion' }).click();
  await page.getByText('Conclusion saved.').waitFor();
  await page.reload();
  await page.getByText('You have judged 1 cell.').waitFor();
  equal(await page.getByLabel('Your conclusion').inputValue(), 'Open for me.');
  equal(await totals(), recorded, 'the recorded judgement is not changed by the reader’s');
});

test('on a phone every answer is visible below its piece of evidence', { phone: true }, async ({ page, url }) => {
  await openEgyptology(page, url, EXCHANGE);
  await visit(page, 'cases-exb1');
  await page.getByRole('heading', { name: 'Rival answers' }).waitFor();
  const table = page.getByRole('table'); equal(await table.count(), 1, 'still a table for screen readers');
  equal(await table.getByRole('columnheader').count(), 4, 'headings');
  const outside = await page.locator('.weigh td').evaluateAll((all) => all.filter((x) => { const r = x.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth; }).length);
  equal(outside, 0, 'cells outside the screen');
});

test('the corpus is searched by word, and a result is kept as a finding with its limits', async ({ page, url }) => {
  await openEgyptology(page, url, EXCHANGE);
  await visit(page, 'corpus-exfwretched');
  await page.getByText('These counts were compared with the word index just now and agree.').waitFor();
  await visit(page, 'corpus-search');
  await page.getByRole('searchbox', { name: 'Word' }).fill('Punt');
  await page.locator('.picker button').first().click();
  await page.getByRole('heading', { name: 'Companions' }).waitFor();
  ok(/^\d+ texts with/.test(await page.locator('.view [role=status]').filter({ hasText: 'texts with' }).textContent()), 'number of texts');
  await page.getByRole('button', { name: 'Keep as a finding' }).click();
  await page.getByLabel('Finding', { exact: true }).fill('Texts that name Punt');
  await page.getByLabel('What it shows').fill('Few.');
  await page.locator('dialog button[type=submit]').click();
  await page.getByText('A finding needs a title, a reading, and its limits.').waitFor();
  await page.getByLabel('How far it carries').fill('Only what the corpus holds.');
  await page.locator('dialog button[type=submit]').click(); await saved(page);
  await page.getByRole('heading', { level: 1, name: 'Texts that name Punt' }).waitFor();
});

test('connections are sorted by how they are known and can be centred on one record', async ({ page, url }) => {
  await openEgyptology(page, url, EXCHANGE);
  await visit(page, 'connections');
  const count = async () => parseInt(await page.locator('.count').textContent(), 10);
  const whole = await count();
  await page.getByLabel('How it is known').selectOption('attested');
  const attested = await count();
  ok(attested > 0 && attested < whole, `attested ${attested} of ${whole}`);
  await page.getByLabel('How it is known').selectOption('');
  await page.getByLabel('Centre on').selectOption('exosepedher');
  await page.waitForFunction(() => location.hash === '#connections-exosepedher');
  ok(await count() > 0 && await count() < whole, 'only the ties of one record');
});

test('comparisons and graded research openings are shown, and the case table is exported', async ({ page, url }) => {
  await openEgyptology(page, url, EXCHANGE);
  await visit(page, 'comparisons');
  equal(await page.locator('.index li').count(), 2, 'comparisons');
  await page.locator('.index a').first().click();
  await page.getByRole('heading', { name: 'What it cannot show' }).waitFor();
  await visit(page, 'gaps');
  await page.getByRole('heading', { name: 'What is known already' }).first().waitFor();
  await visit(page, 'export');
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download Case studies as CSV' }).click()]);
  ok(/\.csv$/.test(file.suggestedFilename()), file.suggestedFilename());
});

const MAAT = 'Maat: truth, justice and the balance';

test('an argument is laid out in steps, and falls where its foundation is taken away', async ({ page, url }) => {
  await openEgyptology(page, url, MAAT);
  await visit(page, 'cases-mmb3');
  await page.getByText('The argument in 4 steps').click();
  const steps = page.locator('.hypotheses > li').first().locator('.argument-steps > li');
  await steps.first().waitFor();
  equal(await steps.count(), 4, 'steps');
  await page.getByRole('heading', { name: 'Objections' }).first().waitFor();
  equal(await page.getByText('No longer carried').count(), 0, 'nothing has fallen yet');
  const totals = () => page.locator('.weigh tfoot td').allTextContents(), before = await totals();
  await page.getByLabel('Suppose this were wrong').selectOption({ label: 'The lord in the formula is the god' });
  await page.getByText('No longer carried').first().waitFor();
  ok(await page.locator('.weigh tr.dropped').count() > 0, 'evidence set aside');
  ok(String(await totals()) !== String(before), 'the count has changed');
  await page.getByRole('button', { name: 'Count The lord in the formula is the god again' }).click();
  equal(String(await totals()), String(before), 'nothing was changed in the project');
});

test('a reader writes out an argument, and unfinished steps are not kept', async ({ page, url }) => {
  await openEgyptology(page, url, MAAT);
  await visit(page, 'cases-mmb3');
  await page.getByRole('button', { name: 'Edit argument for The lord of the town' }).click();
  const dialog = page.locator('dialog'); await dialog.locator('.step-edit').first().waitFor();
  const n = await dialog.locator('.step-edit').count();
  await dialog.getByRole('button', { name: 'Add a step' }).click();
  await dialog.getByLabel(`Step ${n + 1}`, { exact: true }).fill('So the town had a lord of its own.');
  await dialog.getByLabel('How firmly it follows').last().selectOption('leap');
  await dialog.getByRole('button', { name: 'Add a step' }).click();
  await dialog.getByRole('button', { name: 'Save' }).click(); await saved(page);
  await page.reload();
  await page.locator('.hypotheses > li').nth(2).locator('summary').click();
  const steps = page.locator('.hypotheses > li').nth(2).locator('.argument-steps > li');
  await steps.first().waitFor();
  equal(await steps.count(), n + 1, 'the empty step is left out');
  ok((await steps.last().textContent()).includes('So the town had a lord of its own.'), 'the new step');
});

test('a foundation shows what rests on it, and a new one is linked and deleted without a trace', async ({ page, url }) => {
  await openEgyptology(page, url, MAAT);
  await visit(page, 'foundations-mmjlordgod');
  await page.getByRole('heading', { name: 'If it were wrong' }).waitFor();
  ok(await page.getByRole('table').locator('tbody tr').count() > 2, 'effect on the answers');
  await visit(page, 'foundations');
  await page.locator('.index li').first().waitFor();
  const before = await page.locator('.index li').count();
  await page.getByRole('button', { name: 'New foundation' }).click();
  await page.locator('dialog').getByRole('button', { name: 'Save' }).click();
  await page.getByText('A foundation needs a name and a statement.').waitFor();
  await page.getByLabel('Name').fill('The copies are faithful');
  await page.getByLabel('What is taken for granted').fill('The published copies give the signs as they stand.');
  await page.locator('dialog').getByRole('button', { name: 'Save' }).click(); await saved(page);
  await page.getByRole('heading', { level: 1, name: 'The copies are faithful' }).waitFor();
  await page.getByRole('button', { name: 'Delete foundation' }).click();
  await page.locator('dialog').getByRole('button', { name: 'Delete foundation' }).click();
  // The list opens first and the record goes a moment later.
  await page.getByText('Foundation deleted.').waitFor();
  await page.getByText(`${before} foundations, those that carry most first`).waitFor();
  equal(await page.locator('.index li').count(), before);
});

test('a conclusion is traced to passages and searches, and saved as a file', async ({ page, url }) => {
  await openEgyptology(page, url, MAAT);
  await visit(page, 'cases-mmb3');
  await page.getByRole('link', { name: 'Trace to its sources' }).first().click();
  await page.getByRole('heading', { level: 1, name: 'Trace a conclusion' }).waitFor();
  ok(/^Ends in \d+ passages/.test(await page.locator('.view p[role=status]').textContent()), 'where it ends');
  await page.locator('.trace').getByRole('link', { name: /ORAEC 754/ }).first().waitFor();
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download Markdown' }).click()]);
  ok(/^trace-a-god.*\.md$/.test(file.suggestedFilename()), file.suggestedFilename());
  await page.getByLabel('Answer to trace').selectOption('mmb3.mmb3h1');
  await page.getByRole('heading', { level: 2, name: 'The king' }).waitFor();
});

test('words are searched as a phrase, shown in their sentences and with their neighbours', async ({ page, url }) => {
  await openEgyptology(page, url, MAAT);
  await visit(page, 'corpus-search');
  const add = async (number) => { await page.getByRole('searchbox').first().fill(number); await page.locator('.picker button').filter({ hasText: `lemma ${number}` }).first().click(); };
  await add('851809'); await add('66620');
  const found = async () => parseInt((await page.locator('.view [role=status]').filter({ hasText: 'texts with' }).textContent()).replace(/,/g, ''), 10);
  const anywhere = await found();
  await page.locator('.limits summary').click();
  await page.getByLabel('The words stand').selectOption('phrase');
  await page.locator('.limits summary').getByText('side by side in this order').waitFor();
  await page.waitForFunction((n) => { const t = [...document.querySelectorAll('.view [role=status]')].find((x) => x.textContent.includes('texts with')); return t && parseInt(t.textContent.replace(/,/g, ''), 10) !== n; }, anywhere);
  const phrase = await found();
  ok(phrase > 0 && phrase < anywhere, `phrase ${phrase}, anywhere ${anywhere}`);
  equal(await page.locator('.concordance li').first().locator('mark').count(), 2, 'both words are marked');
  await page.getByRole('heading', { name: 'Neighbours' }).waitFor();
  await page.getByLabel('Place contains').fill('Gisa');
  await page.getByText(/among [\d,]+ texts searched/).waitFor();
  await page.getByRole('button', { name: 'Keep as a finding' }).click();
  await page.getByLabel('Finding', { exact: true }).fill('A phrase at Giza');
  await page.getByLabel('What it shows').fill('Something.');
  await page.getByLabel('How far it carries').fill('Giza only.');
  await page.locator('dialog button[type=submit]').click(); await saved(page);
  await page.getByRole('heading', { level: 1, name: 'A phrase at Giza' }).waitFor();
  await page.getByText('place “Gisa”').first().waitFor();
});

test('a passage is read word by word, and rival dates of a source stand side by side', async ({ page, url }) => {
  await openEgyptology(page, url, 'Which year was it? Competing chronologies of ancient Egypt');
  await visit(page, 'sources-cnoberlin10016');
  await page.getByText('Word by word').first().click();
  const table = page.getByRole('region', { name: 'Analysis of each word' }).first();
  await table.waitFor();
  ok(await table.locator('tbody tr').count() > 10, 'words');
  await page.getByRole('button', { name: 'Add a proposal' }).click();
  await page.locator('dialog input:not([type=checkbox]):not([type=radio])').first().fill('Under Senwosret III');
  await page.locator('dialog button[type=submit]').click(); await saved(page);
  await page.locator('.proposals').getByText('Under Senwosret III').waitFor();
});

test('on a phone arguments, traces and foundations stay within the screen', { phone: true }, async ({ page, url }) => {
  await openEgyptology(page, url, MAAT);
  for (const view of ['cases-mmb3', 'trace-mmb3.mmb3h0', 'foundations', 'foundations-mmjlordgod', 'corpus-search']) {
    await visit(page, view); await page.locator('.view h1').waitFor();
    for (const s of await page.locator('.argument-open summary').all()) await s.click();
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(over <= 0, `${view} is ${over} px too wide`);
  }
});

test('foundations and traced conclusions are exported', async ({ page, url }) => {
  await openEgyptology(page, url, MAAT);
  await visit(page, 'export');
  for (const name of ['Traced conclusions', 'Foundations']) {
    const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: `Download ${name} as CSV` }).click()]);
    ok(/\.csv$/.test(file.suggestedFilename()), file.suggestedFilename());
  }
});

test('two copies of one sentence stand in a case with their words, and the case fits a phone', { phone: true }, async ({ page, url }) => {
  await openEgyptology(page, url, RELIGION);
  await visit(page, 'cases-rlb3');
  await page.getByRole('heading', { level: 1, name: 'When did Set become an enemy?' }).waitFor();
  equal(await page.locator('.hypotheses > li').count(), 3, 'answers');
  await page.getByRole('link', { name: /Iufankh/ }).first().click();
  await page.getByText('See, my eye is like this blow that Anubis gave to my eye.').first().waitFor();
  await visit(page, 'sources');
  await page.getByRole('link', { name: /Book of the Dead of Nu/ }).first().click();
  await page.getByText('See, my eye is like that wound which Set gave to my eye.').first().waitFor();
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scrolling');
});
