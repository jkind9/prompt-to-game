// Hidden checks for Rockfall, written from request.md alone. Builders never see this file.
import { overlaps } from '../../driver.mjs';

const WIDTH = 800;
const must = (ok, why) => { if (!ok) throw Error(why); };
const near = (value, target, slack) => Math.abs(value - target) <= slack;
const fixed = n => Number(n).toFixed(2);

async function begin(game) {
  await game.tap('Enter');
  const s = await game.state();
  must(s.phase === 'playing', 'Enter left the phase at ' + s.phase);
  return s;
}

/** Steers toward the x that `choose` returns until the round ends, and records what happened at each step. */
async function steer(game, choose, limit = 60) {
  const trace = [];
  let held = null, clock = 0;
  const press = async code => {
    if (code === held) return;
    if (held) await game.up(held);
    if (code) await game.down(code);
    held = code;
  };
  while (clock < limit * 1000) {
    const s = await game.state();
    trace.push({ ...s, at: clock, sounds: await game.sounds() });
    if (s.phase !== 'playing') break;
    const gap = choose(s) - s.player.x;
    await press(Math.abs(gap) < 8 ? null : gap > 0 ? 'ArrowRight' : 'ArrowLeft');
    const close = s.rocks.some(r => r.y + r.h > s.player.y - 70);
    const ms = close ? 17 : 50;
    await game.run(ms); clock += ms;
  }
  await press(null);
  return trace;
}

/** Stands where the fewest rocks will land, with a preference for not running far. */
function safest(s) {
  const p = s.player;
  let best = p.x, cost = Infinity;
  for (let x = 0; x <= WIDTH - p.w; x += 20) {
    let c = Math.abs(x - p.x) / 200;
    for (const r of s.rocks) {
      const drop = p.y - (r.y + r.h);
      if (drop < -p.h - r.h) continue;
      if (r.x < x + p.w + 10 && r.x + r.w > x - 10) c += 600 / (Math.max(drop, 0) + 60);
      const crosses = r.x + r.w > Math.min(x, p.x) && r.x < Math.max(x, p.x) + p.w;
      if (crosses && drop < Math.abs(x - p.x) * 0.9) c += 8;
    }
    if (c < cost) { cost = c; best = x; }
  }
  return best;
}
const lowest = list => list.reduce((a, b) => (b.y > a.y ? b : a));
const under = (thing, p) => thing.x + thing.w / 2 - p.w / 2;
const intoRocks = s => (s.rocks.length ? under(lowest(s.rocks), s.player) : s.player.x);
const hits = trace => trace.flatMap((s, i) => (i && s.hearts < trace[i - 1].hearts ? [{ i, lost: trace[i - 1].hearts - s.hearts, at: s.at }] : []));

/** Longer runs are played once and shared by the checks that read them. */
export const journeys = {
  async dodge(play) {
    let trace;
    for (const seed of [1, 2, 3, 4, 5]) {
      const game = await play({ seed });
      await begin(game);
      trace = await steer(game, safest);
      await game.close();
      if (trace.at(-1).phase === 'won') break;
    }
    return trace;
  },
  async crash(play) {
    const game = await play({ seed: 7 });
    await begin(game);
    const trace = await steer(game, intoRocks);
    // A game may ignore Enter for a moment so that a stray press does not skip the end screen.
    await game.run(1500);
    await game.tap('Enter');
    const again = await game.state();
    await game.hold('ArrowRight', 500);
    const moved = (await game.state()).player.x - again.player.x;
    await game.run(4000);
    const later = await game.state();
    await game.close();
    return { trace, again, moved, later };
  },
};

export const checks = {
  async 'opens on the title with no errors'({ play }) {
    const game = await play(), s = await game.state();
    must(s.phase === 'title', 'phase is ' + s.phase);
    must(!game.errors.length, game.errors[0]);
  },
  async 'Enter starts with three hearts and no score'({ play }) {
    const s = await begin(await play());
    must(s.hearts === 3 && s.score === 0, `hearts ${s.hearts}, score ${s.score}`);
    must(near(s.timeLeft, 45, 0.5), 'time left is ' + s.timeLeft);
  },
  async 'arrow keys run at 300 pixels a second'({ play }) {
    const game = await play(), a = await begin(game);
    await game.hold('ArrowRight', 500);
    const b = await game.state();
    await game.hold('ArrowLeft', 500);
    const c = await game.state(), right = b.player.x - a.player.x, left = b.player.x - c.player.x;
    must(near(right, 150, 10) && near(left, 150, 10), `half a second moved ${fixed(right)} right, ${fixed(left)} left`);
  },
  async 'A and D also run'({ play }) {
    const game = await play(), a = await begin(game);
    await game.hold('KeyD', 500);
    const b = await game.state();
    await game.hold('KeyA', 500);
    const c = await game.state();
    must(near(b.player.x - a.player.x, 150, 10) && near(b.player.x - c.player.x, 150, 10), 'D or A did not move the player 150 pixels');
  },
  async 'the player stops at both walls'({ play }) {
    const game = await play();
    await begin(game);
    const ends = {};
    for (const code of ['ArrowLeft', 'ArrowRight']) {
      await game.hold(code, 3500);
      const there = (await game.state()).player;
      await game.hold(code, 500);
      const still = (await game.state()).player;
      must(Math.abs(still.x - there.x) < 1, `still moving after 3.5 seconds of ${code}`);
      ends[code] = still;
    }
    const left = ends.ArrowLeft.x, right = ends.ArrowRight.x + ends.ArrowRight.w;
    // The request does not say where the walls are, only that the play area is 800 wide.
    must(left >= -1 && right <= WIDTH + 1, `reaches ${fixed(left)} to ${fixed(right)}`);
    must(right - left > WIDTH / 2, `only ${fixed(right - left)} pixels to run in`);
  },
  async 'speed does not depend on the frame rate'({ play }) {
    const speeds = [];
    for (let i = 0; i < 3; i++) {
      const game = await play({ real: true });
      await begin(game);
      const look = () => game.page.evaluate(() => [performance.now(), window.gameState().player.x]);
      await game.down('ArrowRight');
      await game.run(100);
      const [t, x] = await look();
      await game.run(600);
      const [t2, x2] = await look();
      await game.up('ArrowRight');
      speeds.push((x2 - x) / (t2 - t) * 1000);
      await game.close();
    }
    const middle = speeds.sort((a, b) => a - b)[1];
    must(near(middle, 300, 25), `${fixed(middle)} pixels a second on a fast screen`);
  },
  async 'the clock counts down in real seconds'({ play }) {
    const game = await play(), a = await begin(game);
    await game.run(5000);
    const b = await game.state();
    must(near(a.timeLeft - b.timeLeft, 5, 0.2), `5 seconds took ${fixed(a.timeLeft - b.timeLeft)} off the clock`);
  },
  async 'P freezes the game and P resumes it'({ play }) {
    const game = await play();
    await begin(game);
    await game.run(3000);
    await game.tap('KeyP');
    const a = await game.state();
    await game.hold('ArrowRight', 1500);
    const b = await game.state();
    must(a.phase === 'paused', 'phase is ' + a.phase);
    must(JSON.stringify(a) === JSON.stringify(b), 'something moved while paused');
    await game.tap('KeyP');
    await game.run(500);
    const c = await game.state();
    must(c.phase === 'playing' && c.timeLeft < b.timeLeft, 'did not resume');
  },
  async 'a rock costs exactly one heart'({ once }) {
    const found = hits((await once('crash')).trace);
    must(found.length, 'ran into rocks for a minute without losing a heart');
    must(found.every(h => h.lost === 1), 'lost ' + found.map(h => h.lost).join(', ') + ' hearts');
  },
  async 'nothing hurts for one second after a hit'({ once }) {
    const found = hits((await once('crash')).trace), gaps = found.slice(1).map((h, i) => h.at - found[i].at);
    must(found.length > 1, 'fewer than two hits');
    must(Math.min(...gaps) >= 950, `hit again after ${Math.min(...gaps)} ms`);
  },
  async 'only a touching rock hurts'({ once }) {
    const traces = [await once('dodge'), (await once('crash')).trace];
    for (const trace of traces) for (const { i } of hits(trace)) {
      const before = trace[i - 1], now = trace[i];
      const touched = [...before.rocks, ...now.rocks].some(r => overlaps(r, before.player, 14) || overlaps(r, now.player, 14));
      must(touched, `lost a heart at ${now.at} ms with no rock touching`);
    }
  },
  async 'a hit makes a sound'({ once }) {
    const { trace } = await once('crash'), found = hits(trace);
    must(found.length, 'no hit to listen to');
    for (const { i, at } of found) {
      const after = trace.find(s => s.at >= at + 100) || trace.at(-1);
      must(after.sounds > trace[i - 1].sounds, `silent hit at ${at} ms`);
    }
  },
  async 'a gem is worth 10 points'({ play }) {
    const game = await play({ seed: 3 });
    await begin(game);
    let gained = 0, before = 0;
    const trace = await steer(game, s => {
      gained ||= s.score - before; before = s.score;
      return gained || !s.gems.length ? s.player.x : under(lowest(s.gems), s.player);
    }, 30);
    must(trace.some(s => s.gems.length), 'no gem appeared in 30 seconds');
    must(gained === 10, 'the first change in score was ' + gained);
  },
  async 'it gets harder'({ once }) {
    const trace = await once('dodge'), falls = { early: [], late: [] }, counts = { early: 0, late: 0 };
    for (let i = 1; i < trace.length; i++) {
      const a = trace[i - 1], b = trace[i], part = b.timeLeft > 30 ? 'early' : b.timeLeft < 15 ? 'late' : null;
      if (!part || b.at === a.at) continue;
      for (const r of a.rocks) {
        const same = b.rocks.find(o => Math.abs(o.x - r.x) < 12 && o.y >= r.y && o.y - r.y < 80);
        if (!same) continue;
        falls[part].push((same.y - r.y) / (b.at - a.at));
        if (r.y < 200 && same.y >= 200) counts[part]++;
      }
    }
    must(falls.late.length, 'the round never reached its last 15 seconds');
    const mean = list => list.reduce((n, v) => n + v, 0) / list.length;
    const faster = mean(falls.late) / mean(falls.early), more = counts.late / Math.max(1, counts.early);
    must(faster > 1.1 || more > 1.2, `late rocks: ${fixed(faster)} times the speed, ${fixed(more)} times as many`);
  },
  async 'lasting 45 seconds wins'({ once }) {
    const trace = await once('dodge'), end = trace.at(-1);
    must(end.phase === 'won', `best try ended ${end.phase} at ${fixed(end.timeLeft)} seconds left`);
    must(near(end.at, 45000, 800), `won after ${end.at} ms`);
  },
  async 'losing every heart ends the round'({ once }) {
    const end = (await once('crash')).trace.at(-1);
    must(end.phase === 'lost' && end.hearts === 0, `ended ${end.phase} with ${end.hearts} hearts`);
  },
  async 'Enter plays again from a clean start'({ once }) {
    const { again, moved, later } = await once('crash');
    must(again.phase === 'playing' && again.hearts === 3 && again.score === 0, `phase ${again.phase}, hearts ${again.hearts}, score ${again.score}`);
    must(near(again.timeLeft, 45, 0.5) && again.rocks.length <= 1, `time ${again.timeLeft}, ${again.rocks.length} rocks left over`);
    must(near(moved, 150, 10), `after a restart half a second moved ${fixed(moved)}`);
    must(near(again.timeLeft - later.timeLeft, 4.5, 0.2), 'the clock runs at a different speed after a restart');
  },
};

/** Faults planted in the good game. Each must fail the named check. */
export const broken = [
  { fault: 'moves a fixed distance each frame', fails: 'speed does not depend on the frame rate',
    from: 'spare += Math.min(0.1, (now - last) / 1000)', to: 'spare += 1 / 60' },
  { fault: 'collision box 30 pixels too wide', fails: 'only a touching rock hurts',
    from: 'if (hit(o, p) && g.safe === 0)', to: 'if (hit({ ...o, x: o.x - 30, w: o.w + 60 }, p) && g.safe === 0)' },
  { fault: 'no safe second, and the rock stays', fails: 'nothing hurts for one second after a hit',
    from: "g.hearts--; g.safe = 1; beep(200, 50, 0.3); return false;", to: "g.hearts--; beep(200, 50, 0.3);" },
  { fault: 'silent hit', fails: 'a hit makes a sound', from: 'g.safe = 1; beep(200, 50, 0.3);', to: 'g.safe = 1;' },
  { fault: 'gem worth 1', fails: 'a gem is worth 10 points', from: 'g.score += 10', to: 'g.score += 1' },
  { fault: 'never gets harder', fails: 'it gets harder', from: 'hard = 1 - g.left / LENGTH', to: 'hard = 0' },
  { fault: 'winning never triggers', fails: 'lasting 45 seconds wins', from: "else if (g.left === 0) phase = 'won'", to: '' },
  { fault: 'restart keeps the old rocks', fails: 'Enter plays again from a clean start',
    from: "{ reset(); phase = 'playing'; }", to: "{ const old = g.rocks; reset(); g.rocks = old.concat({ x: 0, y: 0, w: 40, h: 40, v: 200 }, { x: 700, y: 0, w: 40, h: 40, v: 200 }); phase = 'playing'; }" },
  { fault: 'restart starts a second loop', fails: 'Enter plays again from a clean start',
    from: "{ reset(); phase = 'playing'; }", to: "{ if (phase === 'lost') requestAnimationFrame(function twice() { if (phase === 'playing') step(1 / 60); requestAnimationFrame(twice); }); reset(); phase = 'playing'; }" },
  { fault: 'pause does not stop the rocks', fails: 'P freezes the game and P resumes it', from: "if (phase === 'playing') step(STEP)", to: "if (phase === 'playing' || phase === 'paused') step(STEP)" },
  { fault: 'player can leave the screen', fails: 'the player stops at both walls', from: 'Math.max(0, Math.min(800 - p.w, p.x + dir * SPEED * dt))', to: 'p.x + dir * SPEED * dt' },
  { fault: 'loads a missing script', fails: 'opens on the title with no errors', from: '<canvas id="c"', to: '<script src="missing.js"></scr' + 'ipt><canvas id="c"' },
];
