// Grades a built game with GameASG-Bench's own browser tests, without its Docker image. Usage: node gameasg.mjs <game> <folder>
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { serve } from './driver.mjs';

const ROOT = path.join(import.meta.dirname, 'vendor', 'gameasg');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
// The same switches as the benchmark's run.sh, so graphics are drawn in software there and here.
const FLAGS = ['--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-features=TranslateUI,CalculateNativeWinOcclusion',
  '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--disable-background-timer-throttling',
  '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--window-size=1280,800'];

const freePort = () => new Promise(done => { const s = net.createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => done(port)); }); });

/** Returns the benchmark's own report: every check with its priority, status and reason. */
export async function grade(game, folder) {
  const site = await serve(folder), port = await freePort(), work = fs.mkdtempSync(path.join(os.tmpdir(), 'gameasg-'));
  const edge = spawn(EDGE, [...FLAGS, `--remote-debugging-port=${port}`, `--user-data-dir=${path.join(work, 'profile')}`, 'about:blank'], { stdio: 'ignore' });
  try {
    for (let i = 0; ; i++) {
      if (await fetch(`http://localhost:${port}/json/version`).then(r => r.ok, () => false)) break;
      if (i > 60) throw Error('Edge did not open its control port');
      await new Promise(r => setTimeout(r, 250));
    }
    const report = path.join(work, 'report.json');
    const runner = spawn(process.execPath, [path.join(ROOT, 'scripts/l2/run.js'), '--url', site.url + 'index.html', '--cdp-port', String(port),
      '--role', 'target', '--checks', path.join(ROOT, 'tests', game, 'checks.js'), '-o', report], { stdio: ['ignore', 'ignore', 'pipe'] });
    let log = '';
    runner.stderr.on('data', d => { log += d; });
    await new Promise(done => runner.on('close', done));
    if (!fs.existsSync(report)) throw Error('The benchmark wrote no report: ' + log.slice(-300));
    return JSON.parse(fs.readFileSync(report, 'utf8'));
  } finally {
    const gone = new Promise(done => edge.on('close', done));
    edge.kill(); site.close();
    await gone;
    // Edge's helper processes can hold the profile for a moment. A failed clean-up must not hide the grading error.
    await fs.promises.rm(work, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }).catch(e => console.error('Left behind: ' + work + ' (' + e.code + ')'));
  }
}

if (process.argv[1] === import.meta.filename) {
  const report = await grade(...process.argv.slice(2));
  for (const c of report.checks) console.log(c.status.padEnd(14), c.level, c.name, c.status === 'PASS' ? '' : '- ' + (c.detail || '').slice(0, 160));
  console.log(JSON.stringify(report.summary));
}
