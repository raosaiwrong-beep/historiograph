// A small runner on top of Playwright's library API. Each case gets its own browser context,
// so cases are independent and run side by side.
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdir, readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { cpus } from 'node:os';
import path from 'node:path';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); } catch { playwright = require(path.join(execSync('npm root -g').toString().trim(), 'playwright')); }

/** chromium, firefox or webkit (the engine of Safari). */
export const BROWSER = process.env.BROWSER || 'chromium';
const PORT = 4187;
export const HOSTED = `http://localhost:${PORT}/`;
export const STANDALONE = pathToFileURL(path.join(root, 'dist-standalone/index.html')).href;

const cases = [];
export const test = (name, options, fn) => cases.push({ name, options: fn ? options : {}, fn: fn ?? options });

export function ok(value, message) { if (!value) throw new Error(message); }
export function equal(a, b, message = '') { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${message} expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

/** A valid PDF with one text block per page. `firstLabel` sets printed page numbers. */
export function makePdf(pages, { firstLabel, title } = {}) {
  const esc = (s) => s.replace(/[\\()]/g, '\\$&');
  const objs = [];
  const kids = pages.map((_, i) => `${4 + i * 2} 0 R`).join(' ');
  objs[1] = `<< /Type /Catalog /Pages 2 0 R ${firstLabel ? `/PageLabels << /Nums [0 << /S /D /St ${firstLabel} >>] >>` : ''} >>`;
  objs[2] = `<< /Type /Pages /Kids [${kids}] /Count ${pages.length} >>`;
  objs[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman >>';
  pages.forEach((lines, i) => {
    const body = `BT /F1 12 Tf 14 TL 72 720 Td ${lines.map((l) => `(${esc(l)}) Tj T*`).join(' ')} ET`;
    objs[4 + i * 2] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + i * 2} 0 R >>`;
    objs[5 + i * 2] = `<< /Length ${body.length} >>\nstream\n${body}\nendstream`;
  });
  const info = objs.length;
  objs[info] = `<< ${title ? `/Title (${esc(title)})` : ''} >>`;
  let out = '%PDF-1.4\n';
  const at = [];
  for (let i = 1; i < objs.length; i++) { at[i] = out.length; out += `${i} 0 obj\n${objs[i]}\nendobj\n`; }
  const xref = out.length;
  out += `xref\n0 ${objs.length}\n0000000000 65535 f \n${at.slice(1).map((n) => `${String(n).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${objs.length} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(out, 'latin1');
}

export async function openDemo(page, url) {
  await page.goto(url);
  await page.getByRole('button', { name: 'Open the demonstration' }).click();
  await page.locator('.figures').waitFor();
  await page.waitForFunction(() => location.hash === '#overview');
}
export async function newProject(page, url, title = 'Test project') {
  await page.goto(url);
  await page.getByRole('button', { name: 'Start a project' }).click();
  await page.getByLabel('Title').fill(title);
  await page.getByLabel('Central question').fill('Did geometry come from Egypt?');
  await page.locator('dialog button[type=submit]').click();
  await page.locator('dialog').waitFor({ state: 'detached' });
  await page.getByRole('heading', { level: 1, name: title }).waitFor();
  await page.waitForFunction(() => location.hash === '#overview');
}
export const visit = async (page, view) => { await page.evaluate((v) => { location.hash = v; }, view); await page.waitForTimeout(80); };
export const upload = (page, ...files) => page.getByTestId('file-input').setInputFiles(files.map(([name, body]) => ({ name, mimeType: 'application/octet-stream', buffer: Buffer.isBuffer(body) ? body : Buffer.from(body) })));

/** What the page looked like when a test failed: a picture in test-results/ and its key state. */
async function describeFailure(page, name, problems) {
  const dir = path.join(root, 'test-results');
  await mkdir(dir, { recursive: true });
  await page.screenshot({ path: path.join(dir, `${BROWSER}-${name.replace(/[^a-z0-9]+/gi, '-').slice(0, 90)}.png`), timeout: 5000 });
  const state = await page.evaluate(() => ({
    hash: location.hash, focus: document.activeElement?.outerHTML.slice(0, 160), dialog: document.querySelector('dialog')?.innerText.slice(0, 500),
    notices: [...document.querySelectorAll('[role=alert], [role=status], .notice')].map((n) => n.textContent.slice(0, 200)),
  }));
  console.log(`        state: ${JSON.stringify({ ...state, problems })}`);
}

export async function run(filter) {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
  const dist = path.join(root, 'dist');
  const server = createServer(async (req, res) => {
    const file = path.join(dist, path.normalize(decodeURIComponent(new URL(req.url, HOSTED).pathname)).replace(/\/$/, '/index.html'));
    try { const body = await readFile(file); res.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream' }).end(body); }
    catch { res.writeHead(404).end(); }
  });
  await new Promise((done, fail) => server.once('error', fail).listen(PORT, done));
  // Firefox pages that share a process take the keyboard focus from one another, and typed text gets
  // lost (33 of 60 tries with a shared process, 0 of 80 with separate ones), so each worker has its own.
  const launch = () => playwright[BROWSER].launch();
  const shared = await launch();
  const queue = cases.filter((c) => !filter || c.name.includes(filter));
  const results = [];
  const worker = async (_, i) => {
    const browser = BROWSER === 'firefox' && i > 0 ? await launch() : shared;
    for (let c; (c = queue.shift());) {
      const phone = c.options.phone;
      const context = await browser.newContext({
        viewport: phone ? { width: 390, height: 844 } : { width: 1380, height: 860 }, // Firefox has no phone emulation; there the phone cases use the size and touch only.
        ...(BROWSER === 'firefox' ? {} : { isMobile: !!phone }), hasTouch: !!phone,
        colorScheme: c.options.dark ? 'dark' : 'light', acceptDownloads: true, permissions: [],
      });
      const page = await context.newPage();
      page.setDefaultTimeout(8000);
      const problems = [];
      const outside = [];
      page.on('pageerror', (e) => problems.push(e.message));
      page.on('console', (m) => { if (m.type() === 'error' && !c.options.allowConsole) problems.push(m.text()); });
      page.on('request', (r) => { if (!/^(file|blob|data):|localhost:4187/.test(r.url())) outside.push(r.url()); });
      const t = Date.now();
      try {
        await c.fn({ page, context, outside, url: c.options.standalone ? STANDALONE : HOSTED });
        if (problems.length) throw new Error(`Errors in the page: ${problems.join(' | ')}`);
        if (!c.options.network && outside.length) throw new Error(`Unexpected network requests: ${outside.join(', ')}`);
        results.push({ name: c.name, ok: true });
        console.log(`  ok    ${c.name} (${Date.now() - t} ms)`);
      } catch (e) {
        results.push({ name: c.name, ok: false });
        console.log(`  FAIL  ${c.name}\n        ${String(e.message).split('\n').slice(0, 12).join('\n        ')}`);
        await describeFailure(page, c.name, problems).catch(() => undefined);
      }
      await context.close();
    }
    if (browser !== shared) await browser.close();
  };
  await Promise.all(Array.from({ length: Math.min(4, Math.max(2, cpus().length)) }, worker));
  const version = shared.version();
  await shared.close();
  server.close();
  const bad = results.filter((r) => !r.ok).length;
  console.log(`\n${BROWSER} ${version}: ${results.length - bad} passed, ${bad} failed`);
  process.exit(bad ? 1 : 0);
}
