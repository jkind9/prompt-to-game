// Builds one game in a clean Claude Code session, with or without the skill, and records tokens and time.
// Usage: node run.mjs <game> <plain|skill> [--model claude-haiku-5-5] [--minutes 45] [--dry]
import { spawn, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const HERE = import.meta.dirname, SKILL = path.join(HERE, '..', 'skill', 'prompt-to-game');
const args = process.argv.slice(2), option = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const [game, arm] = args, model = option('--model', 'claude-haiku-5-5'), minutes = Number(option('--minutes', 45));
if (!game || !['plain', 'skill'].includes(arm)) throw Error('Usage: node run.mjs <game> <plain|skill> [--model id] [--minutes n] [--dry]');

// Tools that reach other sessions, schedules or devices have no place in a test build. Both groups lose them.
const OFF = ['ListAgents', 'RemoteTrigger', 'PushNotification', 'SavePlugin', 'CronCreate', 'CronDelete', 'CronList', 'ScheduleWakeup', 'EnterWorktree', 'ExitWorktree'];

function claude() {
  const root = path.join(os.homedir(), '.vscode', 'extensions');
  const newest = fs.readdirSync(root).filter(n => /^anthropic\.claude-code-.*win32-x64$/.test(n)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).at(-1);
  return path.join(root, newest, 'resources', 'native-binary', 'claude.exe');
}

/** Puts the task's files in the folder and returns the request, which is the same for both groups. */
function place(folder) {
  const own = path.join(HERE, 'games', game, 'request.md');
  if (fs.existsSync(own)) return fs.readFileSync(own, 'utf8');
  const task = path.join(HERE, 'vendor', 'gameasg', 'task', game), read = name => fs.readFileSync(path.join(task, name), 'utf8').replaceAll('/envarena/workspace/', '');
  for (const name of ['game-spec.md', 'tdd.md']) fs.writeFileSync(path.join(folder, name), read(name));
  return read('target.md') + '\nThe workspace is this folder. If you want to try the game in a browser, playwright-core is installed here and Microsoft Edge is on this PC (channel "msedge"). '
    + 'Nobody is available to answer questions, so use your own judgement.\n';
}

/** Totals from the session's own event log. Cached input is kept apart because it costs far less. */
function measure(log) {
  const events = log.split('\n').flatMap(line => { try { return [JSON.parse(line)]; } catch { return []; } });
  const end = events.filter(e => e.type === 'result').at(-1), used = Object.entries(end?.modelUsage ?? {});
  const sum = key => used.reduce((n, [, u]) => n + (u[key] || 0), 0);
  const calls = events.flatMap(e => (e.type === 'assistant' ? e.message.content.filter(c => c.type === 'tool_use') : []));
  const inputs = calls.map(c => JSON.stringify(c.input)).join('\n');
  return {
    finished: end?.subtype === 'success', turns: end?.num_turns, models: used.map(([name]) => name),
    freshInput: sum('inputTokens') + sum('cacheCreationInputTokens'), cachedInput: sum('cacheReadInputTokens'), output: sum('outputTokens'),
    listPriceUsd: end?.total_cost_usd, helpers: calls.filter(c => c.name === 'Task' || c.name === 'Agent').length,
    skillLoaded: events.some(e => e.subtype === 'init' && e.skills?.includes('prompt-to-game')),
    refused: end?.permission_denials?.length ?? null,
    // Either of these makes the run invalid.
    sawTests: /gameasg|prompt-to-game[\\/]+bench/i.test(inputs),
    usedHarness: /task-system|task\.js/i.test(inputs),
  };
}

// The folder name gives nothing away about the task or the group.
const id = randomBytes(5).toString('hex'), folder = path.join(os.tmpdir(), 'builds', id), out = path.join(HERE, 'runs', `${game}-${arm}-${id}`);
fs.mkdirSync(folder, { recursive: true });
const request = place(folder), prompt = (arm === 'skill' ? '/prompt-to-game ' : '') + request;
fs.cpSync(path.join(HERE, 'node_modules', 'playwright-core'), path.join(folder, 'node_modules', 'playwright-core'), { recursive: true });
if (arm === 'skill') fs.cpSync(SKILL, path.join(folder, '.claude', 'skills', 'prompt-to-game'), { recursive: true });
// Claude Code also reads instruction files from every folder above the build, which includes this user's own global rules.
const settings = JSON.stringify({ claudeMdExcludes: ['**/.claude/CLAUDE.md'] });
const command = ['-p', '--model', model, '--setting-sources', 'project', '--settings', settings, '--strict-mcp-config', '--permission-mode', 'auto', '--permission-prompts', 'none',
  '--no-session-persistence', '--disallowedTools', OFF.join(','), '--output-format', 'stream-json', '--verbose'];

if (args.includes('--dry')) {
  console.log(command.join(' ') + '\n\n' + prompt.slice(0, 400) + '\n...\n' + prompt.slice(-420) + '\nFiles: ' + fs.readdirSync(folder).join(', '));
  fs.rmSync(folder, { recursive: true });
} else {
  fs.mkdirSync(out, { recursive: true });
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(CLAUDE|ANTHROPIC|HARNESS)/i.test(k)));
  const child = spawn(claude(), command, { cwd: folder, env: { ...env, CLAUDE_CODE_DISABLE_AUTO_MEMORY: '1' }, windowsHide: true });
  const started = Date.now(), events = fs.createWriteStream(path.join(out, 'events.jsonl'));
  let log = '', errors = '', late = false;
  child.stdout.setEncoding('utf8').on('data', d => { log += d; events.write(d); });
  child.stderr.setEncoding('utf8').on('data', d => { errors += d; });
  child.stdin.end(prompt);
  const timer = setTimeout(() => { late = true; spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true }); }, minutes * 60000);
  const exit = await new Promise(done => child.on('close', done));
  clearTimeout(timer);
  await new Promise(done => events.end(done));
  fs.cpSync(folder, path.join(out, 'game'), { recursive: true, filter: from => !/[\\/](node_modules|\.claude)([\\/]|$)/.test(path.relative(folder, from).replace(/^/, path.sep)) });
  const record = { game, arm, model, seconds: Math.round((Date.now() - started) / 1000), late, exit, ...measure(log), errors: errors.slice(-500) };
  fs.writeFileSync(path.join(out, 'run.json'), JSON.stringify(record, null, 1) + '\n');
  console.log(JSON.stringify({ out: path.relative(HERE, out), ...record }));
}
