---
id: "00"
title: Turn the guide into a standalone skill
status: done
session: 29b0edf4-2108-437c-bd8f-9aa97040d8f5
files:
  - README.md
  - skill/prompt-to-game/SKILL.md
  - skill/prompt-to-game/references/helpers.md
  - skill/prompt-to-game/references/assets.md
  - skill/prompt-to-game/references/playtest.md
  - skill/prompt-to-game/references/handover.md
  - skill/prompt-to-game/references/example-axe.md
  - docs/Prompt-to-Game.md
  - .gitignore
created: 2026-12-27
---
# Turn the guide into a standalone skill

## Goal

Give any game project a skill that takes a prompt to a tested playable change, with or without a task harness

## Plan

1. Split the guide into a short main file and pages read when needed. 2. Add review, model routing and parallel work for games. 3. Follow a harness when one is present and keep a journal when not. 4. Try it on a small browser game both ways.

## Files

- .gitignore (+3 -0, 3 lines)
- README.md (+67 -0, 67 lines)
- docs/Prompt-to-Game.md (+0 -121, 0 lines)
- skill/prompt-to-game/SKILL.md (+54 -0, 54 lines)
- skill/prompt-to-game/references/assets.md (+30 -0, 30 lines)
- skill/prompt-to-game/references/example-axe.md (+10 -0, 10 lines)
- skill/prompt-to-game/references/handover.md (+47 -0, 47 lines)
- skill/prompt-to-game/references/helpers.md (+76 -0, 76 lines)
- skill/prompt-to-game/references/playtest.md (+43 -0, 43 lines)

## Checked

- `Haiku built the same browser game with the skill, with and without a harness -> replayed both final builds myself, 10 of 10 and 9 of 9 checks passed; three planning tests on Haiku and Luna -> helpers stayed within the model limit; link check -> 14 links, 0 broken; README install commands run in three scratch projects -> worked, repeat copy did not nest`
- cost: 10 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 1 in 2905 words: bold-labels "6 items"
- repo structure, begin → now: code files 0; lines 0; median length 0; 90th percentile length 0; over 400 lines 0; over 800 lines 0; deepest folder level 0; lines in repeated 6-line blocks 0; internal imports 0; import cycles 0

## Left over

No comparison with a plain request yet. Not tried in a game engine. Codex has only planned with it. Haiku skipped the near-miss test.
