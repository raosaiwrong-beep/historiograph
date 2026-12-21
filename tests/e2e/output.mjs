import { readFile } from 'node:fs/promises';
import { equal, newProject, ok, openDemo, test, visit } from './harness.mjs';

const grab = async (page, click, what = '') => { const [d] = await Promise.all([page.waitForEvent('download').catch(() => { throw new Error(`No download ${what}`); }), click()]); return { name: d.suggestedFilename(), body: await readFile(await d.path()) }; };

for (const standalone of [false, true]) test(`every export downloads with real content [${standalone ? 'standalone file' : 'hosted'}]`, { standalone }, async ({ page, url }) => {
  await openDemo(page, url);
  await visit(page, 'export');
  const md = await grab(page, () => page.getByRole('button', { name: 'Download Markdown' }).click());
  ok(/\.md$/.test(md.name) && /Rawlinson/.test(md.body) && /Inferred/i.test(md.body), 'markdown');
  const html = await grab(page, () => page.getByRole('button', { name: 'Download HTML' }).click());
  ok(/<!doctype html>/i.test(html.body.subarray(0, 40)), 'html');
  const expect = { 'Claims as CSV': 'Manually verified', 'Bibliography as BibTeX': '@book{', 'Bibliography as RIS': 'TY  - ', 'Timeline as CSV': 'Herodotus', 'Controversies as Markdown': 'Independent origin', 'Controversies as CSV': 'Independent origin', 'Relations as CSV': 'ocumented', 'Relations as GraphML': '<graphml', 'Relations as JSON': '"basis"' };
  for (const [name, text] of Object.entries(expect)) {
    const button = page.getByRole('button', { name: `Download ${name}` });
    await button.evaluate((b) => b.scrollIntoView({ block: 'center' }));
    const f = await grab(page, () => button.click(), name);
    await page.waitForTimeout(120); // Chromium drops downloads beyond ten a second.
    ok(f.body.toString().includes(text), `${name} contains ${text}`);
  }
  const svg = await grab(page, () => page.getByRole('button', { name: 'Download SVG' }).click());
  ok(/^(<\?xml|<svg)/.test(svg.body) && !/var\(--/.test(svg.body) && !/light-dark/.test(svg.body), 'svg stands alone');
  const png = await grab(page, () => page.getByRole('button', { name: 'Download PNG' }).click());
  ok(png.body.subarray(1, 4).toString() === 'PNG' && png.body.length > 50_000, `png (${png.body.length} bytes)`);
});

test('a project file restores a complete, separate copy', async ({ page, url }) => {
  await openDemo(page, url);
  await visit(page, 'export');
  const f = await grab(page, () => page.getByRole('button', { name: 'Download project file' }).click());
  equal(JSON.parse(f.body).format, 'historiograph-project', 'format');
  await visit(page, 'projects');
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Restore from a file' }).click()]);
  await chooser.setFiles({ name: 'p.json', mimeType: 'application/json', buffer: f.body });
  await page.waitForFunction(() => document.querySelectorAll('.index-button').length === 2 || document.querySelector('dialog') || document.querySelector('.figures'));
  if (await page.locator('dialog').count()) await page.locator('dialog').getByRole('button', { name: /copy/i }).click();
  await page.waitForTimeout(400);
  await visit(page, 'projects');
  equal(await page.locator('.index-button').count(), 2, 'projects');
  await visit(page, 'overview');
  await page.locator('.figures').getByText('37').waitFor();
});

test('notebook: autosave, claim citation and live reference', async ({ page, url }) => {
  await openDemo(page, url);
  await visit(page, 'notebook');
  await page.getByRole('button', { name: 'New note' }).click();
  await page.getByLabel('Title').fill('Draft');
  await page.getByLabel('Note', { exact: true }).fill('## Argument\n\nHerodotus says so ');
  await page.getByRole('button', { name: 'Cite a claim' }).click();
  await page.locator('dialog .picker input').fill('Herodotus');
  await page.locator('dialog .picker li button').first().click();
  await page.getByText('Saved', { exact: true }).waitFor();
  await page.getByRole('button', { name: 'Read', exact: true }).click();
  await page.locator('.prose a', { hasText: 'Herodotus' }).waitFor();
  await page.reload();
  await page.locator('.prose a', { hasText: 'Herodotus' }).waitFor();
});

const BODY = JSON.stringify({ claims: [
  { quotation: 'the rival explanations are based on nothing stronger than superficial analogies and accidental coincidences', restatement: 'A model’s restatement.', type: 'historiographical', confidence: 'high', concepts: ['Transmission'], attributed_to: '' },
  { quotation: 'Thales studied for seven years with the priests of Memphis', restatement: 'Invented.', type: 'historical', confidence: 'high', concepts: [], attributed_to: '' },
] });
const setProvider = async (page, provider, model, key) => {
  await visit(page, 'preferences');
  await page.getByLabel('Provider').selectOption(provider);
  if (model) await page.getByLabel('Model').fill(model);
  if (key) { await page.getByLabel(/API key/).first().fill(key); await page.getByLabel(/API key/).first().blur(); }
};
const extract = async (page) => {
  await visit(page, 'library-dbbenn');
  await page.getByRole('button', { name: 'Find claims' }).click();
  await page.getByRole('button', { name: 'Propose claims' }).click();
  await page.getByText('1 proposal discarded because the quotation is not in the source').waitFor();
  ok(await page.getByText('AI-generated restatement').count() === 1, 'labelled');
  ok(await page.getByText('Thales studied for seven years').count() === 0, 'invented quotation is not shown as a proposal');
};
test('language model (simulated Anthropic answer): invented quotations are discarded, key stays out of exports', { network: true }, async ({ page, url }) => {
  let sent;
  await page.route('https://api.anthropic.com/**', async (r) => {
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
    sent = r.request();
    const ev = (type, data) => `event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`;
    await r.fulfill({ status: 200, headers: { 'content-type': 'text/event-stream', 'access-control-allow-origin': '*' }, body:
      ev('message_start', { message: { id: 'm', type: 'message', role: 'assistant', model: 'x', content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } } })
      + ev('content_block_start', { index: 0, content_block: { type: 'text', text: '' } }) + ev('content_block_delta', { index: 0, delta: { type: 'text_delta', text: BODY } }) + ev('content_block_stop', { index: 0 })
      + ev('message_delta', { delta: { stop_reason: 'end_turn', stop_sequence: null }, usage: { output_tokens: 5 } }) + ev('message_stop', {}) });
  });
  await openDemo(page, url);
  await setProvider(page, 'anthropic', '', 'test-key-123');
  await extract(page);
  const headers = await sent.allHeaders();
  ok([headers['x-api-key'], headers.authorization].some((h) => h?.includes('test-key-123')), 'key goes to the provider');
  await visit(page, 'export');
  const f = await grab(page, () => page.getByRole('button', { name: 'Download project file' }).click());
  ok(!f.body.includes('test-key-123'), 'key not exported');
  await page.reload();
  await visit(page, 'preferences');
  equal(await page.getByLabel('Your API key').inputValue(), '', 'key forgotten by default');
});
test('language model (simulated local server)', { network: true }, async ({ page, url }) => {
  await page.route('http://localhost:11434/**', (r) => r.fulfill({ json: { choices: [{ message: { content: BODY }, finish_reason: 'stop' }] }, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } }));
  await openDemo(page, url);
  await setProvider(page, 'openai-compatible', 'any-model');
  await extract(page);
});
test('language model errors are reported plainly', { network: true, allowConsole: true }, async ({ page, url }) => {
  await page.route('https://api.anthropic.com/**', (r) => r.fulfill({ status: 401, json: { type: 'error', error: { type: 'authentication_error', message: 'invalid' } }, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } }));
  await newProject(page, url);
  await setProvider(page, 'anthropic', '', 'bad');
  await page.getByRole('button', { name: 'Test the connection' }).click();
  await page.getByText('The API key was rejected').waitFor();
});

test('inside an artifact viewer, files are saved through the viewer', { allowConsole: true }, async ({ page, url }) => {
  await page.addInitScript(() => { window.saved = []; window.claude = { use: async () => (window.noSaves ? null : { save: async (f) => { if (window.decline) throw { code: 'declined', message: '' }; window.saved.push(f.filename); return { status: 'saved' }; } }) }; });
  await openDemo(page, url);
  await visit(page, 'export');
  await page.getByRole('button', { name: 'Download Markdown' }).click();
  await page.getByText(/report\.md was saved/).waitFor();
  await page.getByRole('button', { name: 'Download Bibliography as BibTeX' }).click();
  await page.getByText(/does not allow the original ending/).waitFor();
  const saved = await page.evaluate(() => window.saved);
  ok(saved.length === 2 && saved[0].endsWith('.md') && saved[1].endsWith('.bib.txt'), saved.join());
  await page.evaluate(() => { window.decline = true; });
  await page.getByRole('button', { name: 'Download Markdown' }).click();
  await page.getByText('The file was not saved.').waitFor();
  await page.evaluate(() => { window.noSaves = true; });
  await page.getByRole('button', { name: 'Download Markdown' }).click();
  await page.getByText(/This viewer cannot save files/).waitFor();
});
