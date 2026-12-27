---
id: "02"
title: Build the with and without skill benchmark on one practice game
usage_receipt: 671aa4d2fe9200ba86f3343e318537d278b6e44589c2d466c6ab6647665617ef
status: done
session: 61637fd0-cc68-45fb-a2ec-93fd50d6bf13
files:
  - bench/driver.mjs
  - bench/score.mjs
  - bench/run.mjs
  - bench/selftest.mjs
  - bench/package.json
  - bench/README.md
  - bench/games/rockfall/request.md
  - bench/games/rockfall/checks.mjs
  - bench/games/rockfall/good/index.html
  - .gitignore
  - bench/gameasg.mjs
  - bench/package-lock.json
created: 2026-12-27
---
# Build the with and without skill benchmark on one practice game

## Goal

Measure quality, tokens and time for the same game request with and without the skill, using checks proven on a good game and broken copies

## Plan

1. Browser driver with controlled clock, seeded random and real keys. 2. Request, hidden checks, working game and broken copies for the practice game. 3. Runner that starts isolated Haiku sessions and records tokens and time. 4. Self-test, then one with/without pair to get the cost.

## Files

- .gitignore (+2 -0, 5 lines)
- bench/README.md (+59 -0, 59 lines)
- bench/driver.mjs (+83 -0, 83 lines)
- bench/gameasg.mjs (+49 -0, 49 lines)
- bench/games/rockfall/checks.mjs (+266 -0, 266 lines)
- bench/games/rockfall/good/index.html (+68 -0, 68 lines)
- bench/games/rockfall/request.md (+15 -0, 15 lines)
- bench/package-lock.json (+25 -0, 25 lines)
- bench/package.json (+10 -0, 10 lines)
- bench/run.mjs (+83 -0, 83 lines)
- bench/score.mjs (+28 -0, 28 lines)
- bench/selftest.mjs (+31 -0, 31 lines)

## Checked

- `node selftest.mjs rockfall -> good game passed 17 of 17 and 12 of 12 planted faults caught; after the later wall and restart fixes, those two checks were rerun on the good game, their planted faults and both builds -> correct; node gameasg.mjs -> blank page 0 of 14, real builds 19 and 18 of 20; two valid with/without pairs built`
- cost: 31 min from begin to finish; Claude tokens priced as 2,293,635 input tokens (input ×1: 92; cache write ×1.25: 0, ×2: 264,330; cache read ×0.1: 13,800,325; output ×5: 76,970); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.11 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 781 words
- repo structure, begin → now: code files 0 → 6; lines 0 → 540; median length 0 → 49; 90th percentile length 0 → 266; over 400 lines 0; over 800 lines 0; deepest folder level 0 → 3; lines in repeated 6-line blocks 0; internal imports 0 → 5; import cycles 0; largest bench/games/rockfall/checks.mjs (266 lines); fullest folder bench (5 code files); most imported bench/driver.mjs (by 4 files)

## Left over

Haiku nearly tops both practice games without the skill, so the scored set needs more room to show a gain. Codex is not wired in. One earlier pair was discarded because the user's global rules had loaded.
