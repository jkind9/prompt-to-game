// Plays a built game against its hidden checks. Usage: node score.mjs <game> <folder>
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { launch, open, pool, serve } from './driver.mjs';

export const load = game => import(pathToFileURL(path.join(import.meta.dirname, 'games', game, 'checks.mjs')));

/** Returns one row per check. `only` limits the run to the named checks. */
export async function score(game, folder, only) {
  const { checks, journeys } = await load(game), site = await serve(folder), browser = await launch();
  const kept = {}, names = Object.keys(checks).filter(name => !only || only.includes(name));
  const one = name => async () => {
    const pages = [];
    const play = async options => { const page = await open(browser, site.url, options); pages.push(page); return page; };
    const once = id => (kept[id] ??= journeys[id](play));
    try { await checks[name]({ play, once }); return { name, pass: true }; }
    catch (e) { return { name, pass: false, why: e.message.split('\n')[0].slice(0, 300) }; }
    finally { for (const page of pages) await page.close().catch(() => {}); }
  };
  try { return await pool(4, names.map(one)); }
  finally { await browser.close(); site.close(); }
}

if (process.argv[1] === import.meta.filename) {
  const [game, folder] = process.argv.slice(2), rows = await score(game, folder);
  for (const r of rows) console.log(r.pass ? 'pass ' : 'FAIL ', r.name, r.why ? '- ' + r.why : '');
  console.log(rows.filter(r => r.pass).length + ' of ' + rows.length + ' passed');
}
