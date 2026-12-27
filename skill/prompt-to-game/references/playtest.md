# Testing in actual play

Calling the game's functions from a test proves its rules. It does not prove that a player can reach them. Do both, and send inputs the way a player would.

## Ways to play it

**Browser game.** Drive a real browser with real key and pointer events. Playwright works with an installed Edge or Chrome. Expose a small read-only state object, such as `window.game`, so the script can check what happened. Never use it to set state.

```js
// play.mjs — needs playwright or playwright-core. Run: node play.mjs
import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
const browser = await chromium.launch({ channel: 'msedge' });   // or 'chrome'
const page = await browser.newPage(), errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.goto(pathToFileURL('index.html').href);
await page.keyboard.down('ArrowRight');
await page.waitForTimeout(500);
await page.keyboard.up('ArrowRight');
console.log(await page.evaluate(() => ({ x: window.game.player.x, state: window.game.state })), errors);
await page.screenshot({ path: 'evidence/after-move.png' });
await browser.close();
```

**Game engine.** Prefer a repeatable command or the engine's own automation to clicking through the editor. Check the engine version and the project's link to it before building. Keep saved maps safe and use a copy for destructive trials. After a scripted replay passes, try free play from a fresh start.

**By hand.** Controller feel, vibration and comfort need a person. Give the user one short thing to try and carry on with other work.

## Order

Run the cheapest check that could fail, then a short run in the engine or browser, then the whole route from launch to retry. Compare with how it behaved before your change.

| Part | What settles it |
|---|---|
| Rules and physics | The same inputs give the same outcome. Try a valid action, a miss, an obstruction and a cancel. Repeat after a restart. |
| Controls | Test keyboard, pointer and controller separately. Label injected inputs. A logged vibration call does not prove the motor moved. |
| Movement | Settle the support and contact poses first. Then check start, release, interruption and recovery at real speed, from the player's view and one other angle. |
| Look and sound | Use the same route, camera and settings for each version. Listen at the moment of contact, along the route and away from the source. |
| Speed | Measure frame times on the target hardware. Keep first load, repeat play, streaming and recording separate. |

## Evidence

Save a short clip or a still, plus the log lines that matter. Note the version, uncommitted changes, route, settings and input method. Take pictures, sound and logs from the same run. Look at every picture yourself before you cite it. Label previews and simulations as such.
