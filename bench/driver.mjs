// Opens a built game in Edge and plays it with real key events. Time is controlled, so a check gives the same answer every run.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright-core';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.glb': 'model/gltf-binary' };

export async function serve(folder) {
  const root = path.resolve(folder);
  const server = createServer(async (req, res) => {
    const name = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = path.join(root, name.endsWith('/') ? name + 'index.html' : name);
    if (path.relative(root, file).startsWith('..')) return res.writeHead(403).end();
    try {
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream' }).end(body);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  return { url: `http://127.0.0.1:${server.address().port}/`, close: () => server.close() };
}

export const launch = () => chromium.launch({ channel: 'msedge' });

// Runs in the page before the game: repeatable random numbers and a list of every sound the game starts.
function prepare(seed) {
  let a = seed >>> 0;
  Math.random = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const sounds = [];
  Object.defineProperty(window, '__sounds', { value: sounds });
  for (const type of [window.AudioScheduledSourceNode, window.AudioBufferSourceNode, window.HTMLMediaElement]) {
    const name = type === window.HTMLMediaElement ? 'play' : 'start';
    if (!type || !Object.hasOwn(type.prototype, name)) continue;
    const original = type.prototype[name];
    type.prototype[name] = function (...args) { sounds.push(performance.now()); return original.apply(this, args); };
  }
}

/** One fresh page on the game. With `real: true` the clock runs normally at the screen's own frame rate. */
export async function open(browser, url, { seed = 1, real = false } = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } }), page = await context.newPage(), errors = [];
  page.setDefaultTimeout(20000);
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.location().url)) errors.push(m.text()); });
  page.on('request', r => { if (!r.url().startsWith(url) && /^https?:/.test(r.url())) errors.push('asked the internet for ' + r.url()); });
  await page.addInitScript(prepare, seed);
  if (!real) await page.clock.install({ time: 0 });
  await page.goto(url);
  await page.waitForTimeout(400);
  // A wide margin: on a busy machine the page clock runs on while this call is on its way.
  if (!real) await page.clock.pauseAt(await page.evaluate(() => Date.now()) + 2000);
  const run = ms => real ? page.waitForTimeout(ms) : page.clock.runFor(ms);
  return {
    page, errors, run,
    state: () => page.evaluate(() => window.gameState()),
    sounds: () => page.evaluate(() => window.__sounds.length),
    down: code => page.keyboard.down(code),
    up: code => page.keyboard.up(code),
    async hold(code, ms) { await page.keyboard.down(code); await run(ms); await page.keyboard.up(code); },
    async tap(code) { await page.keyboard.down(code); await run(50); await page.keyboard.up(code); await run(50); },
    shot: file => page.screenshot(file ? { path: file } : {}),
    close: () => context.close(),
  };
}

export const overlaps = (a, b, grow = 0) => a.x < b.x + b.w + grow && a.x + a.w > b.x - grow && a.y < b.y + b.h + grow && a.y + a.h > b.y - grow;

/** Runs the jobs side by side, at most `limit` at once, and returns their results in order. */
export async function pool(limit, jobs) {
  const results = [];
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(limit, jobs.length) }, async () => {
    while (next < jobs.length) { const i = next++; results[i] = await jobs[i](); }
  }));
  return results;
}
