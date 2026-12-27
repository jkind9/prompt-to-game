# Does the skill help?

This folder builds the same game twice in clean Claude Code sessions, once with the prompt-to-game skill and once without. It then plays both builds with hidden tests and reports quality, tokens and time.

It needs Windows, Node.js 22 or later, Microsoft Edge, and Claude Code signed in through its VS Code extension.

## Commands

Run from this folder.

```sh
npm install
git clone https://github.com/areal-project/GameASG-Bench vendor/gameasg
git -C vendor/gameasg checkout 6427cb6517ce11ff350ec45fcae17b67c5aec245

node selftest.mjs rockfall            # no model: do our own tests work?
node run.mjs rockfall plain --dry     # no model: show what a session would be sent
node run.mjs rockfall skill           # build one game with the skill
node score.mjs rockfall <folder>      # grade a Rockfall build
node gameasg.mjs mini-tanks <folder>  # grade a GameASG build
```

Builds and their logs go to `runs/`, which is not committed. Each `run.json` holds the tokens, time and model.

## Games

| Set | Games | Used for |
|---|---|---|
| Practice | `rockfall`, `knife-blitz-2`, `slice-rush` | Developing the skill. Never counted. |
| Scored | `mini-tanks`, `grow-a-fish`, `park-master`, `stickman-archer`, `dirtbike`, `colossal-runner`, `tankor-arena`, `impact-pong` | The comparison. Chosen before any of them was built. The skill must not be tuned on them. |

Rockfall is ours. It starts from a short request, as a person would write one. The others come from [GameASG-Bench](https://github.com/areal-project/GameASG-Bench) (Apache-2.0), a published set of 47 browser games with fixed browser tests. Its tasks come with long specifications and allow a single HTML file. We left out the tasks built on real brands.

## First results

One build each on Claude Haiku 5.5, on 27 December 2026, with the skill as it was at commit `14e9211`. These are practice games, so they show cost and trends only.

| Game | Skill | Tests passed | Seconds | Output tokens | Cached input tokens | List price |
|---|---|---:|---:|---:|---:|---:|
| rockfall | without | 17 of 17 | 418 | 84,923 | 653,087 | $0.10 |
| rockfall | with | 17 of 17 | 510 | 75,581 | 1,457,088 | $0.13 |
| knife-blitz-2 | without | 19 of 20 | 473 | 114,250 | 1,119,812 | $0.25 |
| knife-blitz-2 | with | 18 of 20 | 536 | 126,446 | 1,920,696 | $0.40 |

The skill cost more and passed no more tests. Haiku came close to full marks without it, so these games leave little room to show a gain.

## What keeps it fair

- Both groups get the same request, model, tools and time limit. The request tells both that a browser is available for testing.
- The session loads no user settings, hooks, connected services or global instructions. Claude Code also reads instruction files from the folders above a build, so `run.mjs` excludes those by name.
- `run.json` marks a run that opened the hidden tests (`sawTests`) or used a task harness (`usedHarness`). Such a run does not count.
- Our own tests are proven first. The good game must pass every check, and each of 12 planted faults must fail the check that names it.
- GameASG's tests are used unchanged. Its Docker image is not, so our scores should not be set beside its published ones.

## Limits

- A script cannot judge whether a game looks good or is fun. People compare unlabelled pairs for that.
- Eight games can only show a large, steady difference.
- The Rockfall checks were corrected twice after real builds failed them unfairly. One assumed where the walls stand, and one did not allow a short pause before a restart. This is why Rockfall is for practice only.
