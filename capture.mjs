// Browser capture and input smoke checks. All JPEG bytes come directly from Chrome.
// Run: node capture.mjs. Optional: CHROME_PATH and PLAYWRIGHT_MODULE.
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('.', import.meta.url));
const gameRoot = resolve(root, 'game');
const candidates = [process.env.PLAYWRIGHT_MODULE, 'playwright', 'playwright-core',
  '/opt/muse/assets/spaces/ts-runtime/dist/node_modules/playwright-core/index.mjs'].filter(Boolean);
let playwright;
for (const candidate of candidates) {
  try { playwright = await import(candidate.startsWith('/') ? pathToFileURL(candidate).href : candidate); break; }
  catch (error) { if (candidate === process.env.PLAYWRIGHT_MODULE) throw error; }
}
if (!playwright) throw new Error('Install Playwright for this development check, or set PLAYWRIGHT_MODULE. The game itself has no dependencies.');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const server = createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  const file = resolve(gameRoot, '.' + (pathname === '/' ? '/index.html' : pathname));
  if (!file.startsWith(gameRoot + sep)) { response.writeHead(403).end(); return; }
  try {
    const content = readFileSync(file);
    response.writeHead(200, { 'Content-Type': mime[extname(file)] || 'application/octet-stream' });
    response.end(content);
  } catch { response.writeHead(404).end(); }
});

let browser;
try {
  await new Promise((yes, no) => { server.once('error', no); server.listen(3007, '127.0.0.1', yes); });
  const base = 'http://127.0.0.1:3007';
  const cached = '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell';
  const executablePath = process.env.CHROME_PATH || (existsSync(cached) ? cached : undefined);
  browser = await playwright.chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}), args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const errors = [], external = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => { if (!request.url().startsWith(base) && !request.url().startsWith('data:')) external.push(request.url()); });
  mkdirSync(resolve(root, 'screenshots'), { recursive: true });
  for (const shot of JSON.parse(readFileSync(resolve(root, 'shots.json'), 'utf8'))) {
    await page.goto(base + '/' + shot.query);
    await page.waitForFunction(() => globalThis.WARD_PIN_READY === true);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => { WARD_PIN.renderNow(); resolve(); })));
    const target = resolve(root, 'screenshots', shot.name);
    for (const quality of [89, 85, 81, 77]) {
      await page.screenshot({ path: target, type: 'jpeg', quality });
      if (statSync(target).size <= 262144) break;
    }
    assert(statSync(target).size <= 262144, `${shot.name} exceeds 256 KiB`);
    console.log(`${shot.name}: 1280×720, ${statSync(target).size} bytes`);
  }
  // These paths are deliberately sent through the actual keyboard handlers.
  for (const [name, slots, totals] of [
    ['win', [3, 5, 2, 4, 3, 2, 4, 1, 5], [4, 0]],
    ['loss', [4, 5, 1, 4, 5, 2, 4, 2, 2], [0, 6]],
  ]) {
    await page.goto(base + '/?seed=181226');
    await page.waitForFunction(() => globalThis.WARD_PIN_READY);
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => WARD_PIN.state.phase), 'duel');
    for (const slot of slots) { await page.keyboard.press(String(slot)); await page.waitForTimeout(880); }
    assert.deepEqual(await page.evaluate(() => [WARD_PIN.state.phase, WARD_PIN.state.you.teeth, WARD_PIN.state.ivo.teeth]), [name, ...totals]);
    await page.keyboard.press('r');
    assert.equal(await page.evaluate(() => WARD_PIN.state.seed), 181226);
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => WARD_PIN.ui.screen), 'title');
    await page.mouse.click(640, 643);
    assert.equal(await page.evaluate(() => WARD_PIN.ui.screen), 'duel');
    await page.mouse.move(360, 590);
    assert.equal(await page.evaluate(() => WARD_PIN.ui.selected), 0);
    await page.mouse.click(360, 590);
    assert.equal(await page.evaluate(() => WARD_PIN.state.history.length), 1);
  }
  assert.deepEqual(errors, [], 'Browser exceptions');
  assert.deepEqual(external, [], 'External network requests');
  console.log('PASS: four real browser JPEGs, keyboard win/loss/restart, mouse start/preview/play, zero external requests or page errors.');
} finally {
  if (browser) await browser.close();
  server.close();
}
