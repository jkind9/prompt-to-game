// Proves each game's checks: the good game passes them all, and every planted fault fails the check that names it.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pool } from './driver.mjs';
import { load, score } from './score.mjs';

const games = process.argv[2] ? [process.argv[2]] : fs.readdirSync(path.join(import.meta.dirname, 'games'));
let bad = 0;
const say = (ok, text) => { if (!ok) bad++; console.log(ok ? 'ok   ' : 'WRONG', text); };

for (const game of games) {
  const good = path.join(import.meta.dirname, 'games', game, 'good'), { broken } = await load(game);
  const whole = async () => {
    const failed = (await score(game, good)).filter(r => !r.pass);
    say(!failed.length, `${game}: good game ${failed.length ? 'fails: ' + failed.map(r => `${r.name} (${r.why})`).join('; ') : 'passes every check'}`);
  };
  const html = fs.readFileSync(path.join(good, 'index.html'), 'utf8');
  const plant = ({ fault, fails, from, to }) => async () => {
    if (html.split(from).length !== 2) return say(false, `${game}: "${fault}" does not match the good game once`);
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'broken-'));
    fs.cpSync(good, folder, { recursive: true });
    fs.writeFileSync(path.join(folder, 'index.html'), html.replace(from, () => to));
    const [row] = await score(game, folder, [fails]);
    say(row && !row.pass, `${game}: ${fault} -> ${row?.pass ? 'NOT CAUGHT by' : 'caught by'} "${fails}"${row?.why ? ' (' + row.why + ')' : ''}`);
    fs.rmSync(folder, { recursive: true });
  };
  await pool(5, [whole, ...broken.map(plant)]);
}
console.log(bad ? bad + ' problems' : 'all good');
process.exit(bad ? 1 : 0);
