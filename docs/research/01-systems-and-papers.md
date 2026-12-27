# Published systems and benchmarks for AI-made games (2025-2026)

Researched 27 December 2026. Sources are arXiv preprints unless noted. "Measured" means the authors report data. "Claimed" means no data. "Inference" is mine. I read the relevant sections of each paper, not every page.

## What this means for our workflow

1. **Play the running game and feed what happened back to the coder. This has the best evidence.** Replacing a playtest agent with self-review dropped the score from 72.3 to 58.7. [Play2Code](https://arxiv.org/abs/2605.28258). Measured, automated judge, 200 browser games.
2. **A workflow added as a skill can raise scores a lot.** A playtest-and-repair skill raised playability scores by 14.1 to 24.3 points on 15 engine games. It was not compared on human ratings. [CEGame-Bench](https://arxiv.org/abs/2610.26098). Measured, small sample.
3. **Do not let the loop optimise its own checklist.** Over four rounds, feeding back automated checklist results raised the automated score but lowered human ratings (-3.72 and -2.97 of 100). Feedback from human players raised them (+5.19 and +4.93). [AAAWorld](https://arxiv.org/abs/2611.38800). Measured, 15 tasks per harness.
4. **Automated scores can be far from human opinion.** Agreement ranges from a rank correlation of 0.89 on clear behaviour criteria ([Play2Code](https://arxiv.org/abs/2605.28258)) to 0.174 for checklist totals against play quality ([AAAWorld](https://arxiv.org/abs/2611.38800)). Inference: use automated checks as pass/fail gates, and people for the final verdict.
5. **Tests that never render a frame miss what players care about.** Two agents had similar functional scores. The one that mostly ran type checks and unit tests was preferred far less. [3D GameDev Arena](https://arxiv.org/abs/2611.24073). Measured, observational, confounded with model.
6. **No game paper I read shows that splitting the build across agents helps.** The most detailed multi-agent pipeline builds scenes one at a time and parallelises only assets and disjoint repairs ([GCA](https://arxiv.org/abs/2610.16776)). Outside games, all multi-agent designs scored 2% to 15% below one agent on SWE-bench Verified ([Scaling agent systems](https://arxiv.org/abs/2512.08296)). Measured outside games; applying it to games is inference.
7. **If work is split, give each file one writer and join through one step.** [GCA](https://arxiv.org/abs/2610.16776). Claimed as a design rule, no ablation.
8. **Fixed code skeletons help.** Removing required base-class hooks cost 11.6 points of prompt alignment. [OpenGame](https://arxiv.org/abs/2604.18394). Measured, automated judge. Inference: our plan step should produce the shared skeleton and state interface before any component is built.
9. **Test hard-to-reach behaviour by setting game state, then acting with real input.** It matched human verdicts far better than free play. [GameGen-Verifier](https://arxiv.org/abs/2605.07442). Measured, web games.
10. **Also test the joins: restart, level change, reload, and visible feedback.** Better agents fail here rather than at single mechanics. [CEGame-Bench](https://arxiv.org/abs/2610.26098). Measured.

## Sources

### Play2Code / PlaytestArena (browser)
https://arxiv.org/abs/2605.28258 (v2, October 2026)

- **Order:** a game agent writes code. A second agent plays the rendered build and returns a fix list. Repeat. Mean 3.24 rounds.
- **Parallel:** not reported.
- **Check:** a separate GPT-5.5 judge plays the game against a written rubric. Against human annotators on all 200 games: 87.9% criterion agreement, kappa 0.66 (human to human 91.4%, 0.68). Game-level Spearman 0.89.
- **Results:** rubric pass rate 29.7% for one-shot generation, 52.2% for OpenGame (builds and runs but does not play), 66.8% for Play2Code, averaged over three backbones. Approximate cost per game with GPT-5.4: $5, $12, $17 (10% sample). Memory layers: none 64.1, full 72.3. No playtest agent: 58.7.
- **Failures:** unresponsive controls, rendering glitches, timing-sensitive mechanics. The playtest agent itself struggles with real-time timing and small UI.

### AAAWorld (browser, human-rated)
https://arxiv.org/abs/2611.38800 (v2, December 2026)

- **Design:** 1,001 games referenced to Steam titles. 11,794 human ratings of 979 versions, at least 10 per version.
- **Check:** automated gates plus a 41-item checklist, compared with human ratings. Correlation 0.174, and 0.025 among games with automated score 80 or more. Mean human score 39.86 against 84.84 automated.
- **Results:** four revision rounds on 15 tasks, see finding 3. A fixed script of "add levels, playtest, polish" prompts changed human scores by +0.13 and -0.62. Token cost: not extracted.
- **Failures:** automated gates catch broken builds but say little about playability.

### 3D GameDev Arena (browser 3D)
https://arxiv.org/abs/2611.24073 (November 2026)

- **Order:** a lead agent writes a blueprint. An execution agent gives each planned task to a fresh subagent, with spec and code review after each. Separate subagents make assets. No starter code.
- **Parallel:** concurrency of code tasks is not stated. A single shared game state design and a progress ledger hold parts together. No ablation.
- **Check:** logic tests, a model judge of recorded play, and blind human votes on 108 tasks.
- **Results:** games average about 1,000 model calls; the longest used 2.13 billion tokens. Input is mostly cache re-reads (39 to 49 times new input). Playable builds used 20% to 30% fewer tool calls than stalled ones. The two preferred setups kept median code under 3,000 lines. More debugging raised functional scores but not preference.
- **Failures:** broken hitboxes, camera framing, controls.

### CEGame-Bench (Defold, Godot, Roblox, Unity, Unreal)
https://arxiv.org/abs/2610.26098 (v2, November 2026)

- **Order:** its GCB skill maps requirements to checkpoints with prerequisites, plays each, compares before/after images with game state, and re-runs checks affected by an edit. It rolls back if a passed check breaks.
- **Parallel:** "independent local checks" are enabled; no parallel build reported.
- **Check:** real-input play scored by execution, with a vision model only for presentation (Spearman 0.81 with humans). 200 deliberately broken variants were all caught.
- **Results:** 50 tasks. See finding 2. Playing and viewing took at most 13.3% of any setup's steps. Steps and tokens did not predict score. Unreal runs average up to 65M tokens. The same game usually scores higher on Unity and Unreal. Rankings differ by engine.
- **Failures:** weak agents leave content unbuilt; middle ones break rules in play; strong ones break on transitions, restart, reopening and feedback.

### Game-Creation-Agents, GCA (Phaser)
https://arxiv.org/abs/2610.16776 (v2, November 2026)

- **Order:** design document with concept images, optional levels, scaffold with contracts and tests, scenes and assets, integration, verification, repair, release. Eight agents.
- **Parallel:** asset batches run beside scene coding. Scenes are serial "because the scenes share a code surface". Each artifact has one writer. The tests are written by a different agent before the code. One step merges the asset manifest.
- **Check:** Playwright tests, a play agent, layout and image checks, and a critic that never sees code. Evidence is tied to one build. Repairs capped at 2 rounds.
- **Results:** 20 games, against OpenGame. Requirement satisfaction 0.786 vs 0.656. Art 0.797 vs 0.827. Ten humans preferred it in 61% of decisive choices (p=0.011). No ablation. Tokens and time: not reported.

### OpenGame (Phaser)
https://arxiv.org/abs/2604.18394 (April 2026)

- **Order:** classify the game type, copy a template, write a design document, make a task list, implement hooks, then build, test and repair.
- **Parallel:** not reported.
- **Check:** headless build and play with a vision judge. Human agreement: not seen.
- **Results** (build health / visual / intent, of 100): Cursor with Claude Sonnet 4.6 66.8 / 61.4 / 58.9; OpenGame 72.4 / 67.2 / 65.1. Without the hook rule: 62.3 / 57.6 / 53.5.
- **Failures:** cross-file inconsistency, broken scene wiring, asset key mismatches.

### OCTAVE (HTML5, includes Claude Code and Codex)
https://arxiv.org/abs/2611.17681 (November 2026)

- **Order and parallel:** one prompt per game, 120-minute budget.
- **Check:** a model reads source code against 6 stated and 4 hidden requirements per task. Against one human per game: 61.8% agreement, kappa about 0.26. Humans passed 75.9%, the judge 46.9%. System ranking held (rho 0.95).
- **Results:** 180 tasks, 11 setups. 19.9% of runs failed to run or had no artifact. Best setup not judging itself passed under 50%.
- **Failures:** NPC behaviour and game feel score lowest; shared capacity, resource accounting and event ordering bugs.

### WebGameBench (browser)
https://arxiv.org/abs/2605.17637 (v2, May 2026)

- **Check:** a Codex agent plays in a real browser. It may set up states but must finish with real input. Against humans on 43 games: usable/unusable accuracy 66.7% at medium effort, 82.1% high, 85.0% very high. Three-way label only 50.0%.
- **Results:** 111 tasks. Best: 76.9% usable, 20.2% excellent. Hardest tier 12.6% usable.
- **Failures:** install failures, physics exceptions on start, broken touch input, levels that do not advance.

### GameGen-Verifier (verification method)
https://arxiv.org/abs/2605.07442 (May 2026)

- **Order:** split the spec into key behaviours. For each, patch the running game into the state, act briefly, judge.
- **Parallel:** each check is an isolated game instance.
- **Results:** 100 games. Up to 92.2% accuracy against humans vs 58.8% for an agent that plays through; up to 16.6 times faster. Needs access to the code.
- **Caution (inference):** injected states skip the path a player takes, so keep one full playthrough.

### GameCraft-Bench (Godot)
https://arxiv.org/abs/2606.17861 (June 2026)

- **Check:** replay the agent's input traces, then a model judges video and frames. Judge is stable on repeats. A small human calibration shows it 3.32 points more lenient overall.
- **Results:** 140 tasks. Best 41.46%. Tool call count had correlation +0.016 with score for one model. Heavy screenshot use is described; no on/off test.
- **Failures:** thin content, weak visual feedback, parts not assembled into a whole game, missing demo traces.

### UnityBench-Mini3D, with GameDevBench (Godot)
https://arxiv.org/abs/2610.35980 and https://arxiv.org/abs/2602.11103

- **Check:** UnityBench uses hand-written in-engine tests on 77 tasks. GameDevBench has 333 Godot tasks.
- **Results:** Unity pass rate 80.85% easy, 35.21% hard. Cost per task varies about 60 times while scores vary at most 3 times. Removing engine tools lowered scores 2.01 to 7.44 points. Removing image input did **not** hurt (slight rise; not a clean test). In GameDevBench, screenshots and video raised GPT-5.4 from 41.1% to 52.0%, at up to 3.3 times the cost.
- **Failures:** Unity: missing work in weak setups, wrong placement or size in strong ones. Compile errors are rare (2.27% of runs).

### Scaling agent systems (not games)
https://arxiv.org/abs/2512.08296

- **Design:** 260 configurations, one agent vs four multi-agent layouts, matched tools and budgets.
- **Results:** above about 45% single-agent success, adding agents tends to hurt. Sequential planning fell 39% to 70% with multiple agents. Finance analysis, which splits cleanly, gained up to 80.8%. Uncoordinated agents amplified errors 17.2 times, a central checker 4.4 times.

## Not found or unclear

- No game study comparing parallel component agents with one agent on the same model and budget. **Our with/without test would fill this gap. It needs a single-agent baseline with the same playtest tool**, or the gain from playtesting will be mistaken for the gain from splitting (inference).
- No study of per-component research steps.
- Token or time cost of multi-agent against single-agent game building: not reported.
- Human agreement for Unreal and Unity play checks beyond CEGame's presentation score: not found.
- Sound evaluation: not searched.
- [GameASG-Bench](https://arxiv.org/abs/2609.21293) (only skimmed) reports 93.2% best mean check pass rate but 55.3% strict task success, so averages hide unmet requirements.
- Not read: UniGameBench, 3AGameFactory, CraftBench-UE and GameEngine-Bench beyond keyword hits.
