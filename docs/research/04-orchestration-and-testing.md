# Orchestration evidence and game testing

Researched 27 December 2026.

Marks: **[M]** measured by the source. **[C]** claimed without data. **[I]** my inference.

How sources were read: a fetch tool returned a model-written extract of each page, not the raw text. For long papers only the first 100,000 or 200,000 characters were covered. Check any number against the source before publishing it. Items marked "(snippet)" were seen only in search results.

## What this means for our workflow

1. **Do not split work across agents by default. Expect about 3 times the cost for a small gain.** On 30 ProgramBench tasks, GPT-5.6 Sol scored 76.2% alone at $5.69 and 77.4% with subagents at $18.32. On 30 NL2Repo tasks it was 67.7% at $3.02 against 70.6% at $11.56. At equal cost the single agent matched or beat the team. [M] Strong for spec-built programs; few repeats. [Source](https://arxiv.org/html/2611.33893v1)
2. **A cheap "go and check it properly" instruction may buy much of what helpers buy.** On 16 hard tasks, subagents added 8.8 points at about +275% cost. One sentence telling a single agent to probe the reference program added 6.7 points at about +50% cost. [M] Moderate. We have no reference program, so our version would be "play it and try to break it". [I] [Source](https://arxiv.org/html/2611.33893v1)
3. **Give every shared file and every cross-component behaviour one owner.** In the same study, edits to shared code that rejected valid input caused 15 of 22 attributable breaks in the long multi-agent runs. Only multi-agent runs ended with a program that did not build (2 of 30). Work that no agent owned lost 69 of 76 tests that the single agent passed. [M] Moderate. [Source](https://arxiv.org/html/2611.33893v1)
4. **State contract changes to each parallel worker, and run a joined test early.** A message of about 130 tokens naming new names and argument types cut merge-only failures from a mean of 2.50 to 0.04. Those failures were deliberately built into the tasks. [M] Moderate for the fix, none for how often it happens. [Source](https://arxiv.org/html/2609.25396v1)
5. **Keep the skill short and procedural.** In SkillsBench, compact skills added 19.0 points, standard 21.5, detailed 14.5 and "comprehensive" 0.7. [M] Moderate. The groups are different tasks, not the same skill at different lengths. [I] [Source](https://arxiv.org/html/2602.12670)
6. **Do not assume the skill helps.** Curated skills added 16.6 points on average, but 13 of 87 tasks got worse ([SkillsBench](https://arxiv.org/html/2602.12670)). A test of 98 public skills moved the pass ratio from 76.59% to 76.93% ([source](https://arxiv.org/html/2603.15401)). [M] Strong that the effect varies by skill and task.
7. **Planning and fixed decomposition matter less with stronger models.** Turning a planning step on raised a 30B model from 13.60% to 25.20% on SWE-bench Verified. On three larger models it changed success by -2.6 to -0.4 points and usually lowered cost ([source](https://arxiv.org/html/2609.20804v1)). Anthropic removed its sprint decomposition with Opus 4.6 and kept the planner and evaluator ([source](https://www.anthropic.com/engineering/harness-design-long-running-apps)). [M] for the first, [C] for the second. Moderate. Our per-component loop may help Haiku or Luna and only add cost on Opus. [I]
8. **Put a fresh tester on the running game, and do not trust its approval alone.** Anthropic's game maker run alone took 20 minutes and $9 and produced a game that did not respond to input. The planner, builder and evaluator run took 6 hours and $200 and the core play worked. This is one example each. [M], weak (n=1). [Source](https://www.anthropic.com/engineering/harness-design-long-running-apps)

## What this means for our benchmark

1. **Count independent games, not runs.** 16 runs as 8 different games with one run per arm gives 8 pairs. 16 runs as 4 games repeated twice gives only 4 independent units, because repeats of one game are related. [I], following [Miller on clustered errors](https://arxiv.org/html/2411.00640v1). Strong.
2. **Only a large, consistent difference can be shown.** Two-sided sign test: 8 of 8 pairs gives p=0.0078, 7 of 8 gives p=0.070, and 4 of 4 gives p=0.125. For a paired t-test at 80% power, the mean difference must be about 1.2 standard deviations of the differences with 8 pairs, and about 2.15 with 4. [I], my own arithmetic and a 20,000-trial simulation.
3. **Make script checks the primary score, frozen before any run.** Write checks from the prompt, not from any build. Hide them from the builders. Give both arms the same hook requirements in the same words. 3D GameDev Arena freezes its rubric before anyone sees code and has a second reviewer audit the tests. [C] as a safeguard. [Source](https://arxiv.org/html/2611.24073)
4. **Script checks alone miss quality.** Two models tied on function (59.8 and 59.4 of 100), but their blind human preference scores were 25.86 and 69.24. [M] Moderate. Add a blind human comparison of each pair. [Source](https://arxiv.org/html/2611.24073)
5. **Use a vision model as a second opinion only.** On 30 UIs, three models picked the human-preferred screen 52.96% to 59.98% of the time. Accuracy was near 50% for close pairs and about 90% for far-apart pairs (two models). [M] Moderate. [Source](https://arxiv.org/html/2510.08783)
6. **Blind every judge.** Strip skill files, plans, journals, folder names, commit messages and telltale UI before grading. Randomise left and right and judge both orders. A model may favour its own output ([snippet](https://arxiv.org/abs/2404.13076)), so do not let the builder model be the only judge. [I], supported by the position-bias data below. Strong.
7. **Report cost beside quality, and consider a third arm.** Report tokens, wall time and score for every run, and the per-pair ratio. A cheap control arm, plain prompt plus "play it and fix what breaks", shows whether the skill beats one sentence. [I], from [this result](https://arxiv.org/html/2611.33893v1). Moderate.

## Detail A: orchestration

### Multiple agents

- Anthropic research system: Opus 4 lead with Sonnet 4 subagents "outperformed single-agent Claude Opus 4 by 90.2%" on an internal research eval. Multi-agent systems "use about 15× more tokens than chats". It also says "most coding tasks involve fewer truly parallelizable tasks than research". [M] for research, [C] for coding. [Source](https://www.anthropic.com/engineering/multi-agent-research-system)
- Controlled comparison with Claude Sonnet 5, Sonnet 4.6, Gemini 3.8 Flash and Qwen3-235B: on SWE-bench Lite (300 tasks) hand-built multi-agent systems scored 1.2 to 3.0 points below single agents. On a document search task they sometimes won, most for Qwen3-235B with 4 times the budget (+15.8). [M] [Source](https://arxiv.org/html/2612.28759)

### Keeping parts compatible

- Planning non-overlapping scopes and merge order raised clean integration from 1/9 to 9/9 simulated scenarios and cut conflicts from 13 to 0. In live runs with a breaking contract change it rose from 0 to 1.0 (frontier model) and 0.6 (small model). [M], abstract only, one author. [Source](https://arxiv.org/abs/2610.07261)
- Blocking overlapping writes raised pair pass from 23.3% to 50.0% (30 feature pairs, 3 seeds, DeepSeek V4). It mostly ran the work one at a time (96.7%). [M], abstract only. [Source](https://arxiv.org/abs/2608.00947)
- A separate worktree does not remove merge risk. In one long run, a merge from a subagent's worktree into a 7,455-line file left conflict markers, and later snapshots did not build. [M], one case. [Source](https://arxiv.org/html/2611.33893v1)
- Anthropic's 16-agent C compiler claimed tasks with lock files in git. Merge conflicts were frequent, fixes often broke existing features, and agents overwrote each other when all hit one bug. Cost was "just under $20,000". No single-agent control. [M] [Source](https://www.anthropic.com/engineering/building-c-compiler)
- For us: a frozen interface file (events, state shape, units, coordinate system, asset names), one integrator, and a playable empty shell before components are built. [I]

### Skills and instruction files

- A public skill lost about 22.8 points under Haiku 4.5 when its hard-coded template paths overrode the task. [M] [Source](https://arxiv.org/html/2603.15401)
- AGENTS.md study, latest abstract: context files do "not generally improve task success rates" and raise inference cost by over 20% on average. [M] [Source](https://arxiv.org/abs/2602.11988v3)
- Its first version (300 SWE-bench Lite and 138 other tasks): model-written files lost about 0.5% and 2%. Developer-written files gained about 4% and cost up to 19% more. Repository overviews did not help. [M], older version. [Source](https://arxiv.org/html/2602.11988v1)
- SkillsBench (87 tasks, 18 model and tool combinations): 33.9% to 50.5%. One skill added 18.0 points, two to three added 19.0, four or more 10.1. Skills the agent wrote for itself **lost** 8.1 to 11.5 points. [M] [Source](https://arxiv.org/html/2602.12670) Our skill needs testing for this. [I]
- SkillsBench tokens go both ways. Claude Code with Opus 4.7 rose from about 4,332K to 6,425K tokens per trial. OpenHands with Opus 4.7 fell from 1,771K to 1,094K. [M] [Source](https://arxiv.org/html/2602.12670)

### Review and verification

- A reviewer agent added 4.5 to 7.3 points on a reasoning benchmark, but one context doing the same steps did as well. [M] [Source](https://arxiv.org/html/2612.28759)
- Anthropic Code Review: PRs with substantive comments rose from 16% to 54%, under 1% of findings were marked incorrect, at $15 to $25 and about 20 minutes per review. [M], vendor's own internal data. [Source](https://claude.com/blog/code-review)

### Official guidance

- **OpenAI subagents:** use them for read-heavy work (exploration, tests, triage). Parallel editing "can create conflicts and increase coordination overhead". They cost more tokens than single-agent runs. No numbers are given. [C] [Source](https://learn.chatgpt.com/docs/agent-configuration/subagents)
- **Anthropic skill authoring:** keep `SKILL.md` under 500 lines, references one level deep, build evals first, test on every model you will use. No measurements. [C] [Source](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- **Anthropic long-running apps:** agents "reliably skew positive when grading their own work". The evaluator needed several prompt revisions before it stopped excusing real faults. Based on their runs, no controlled data. [C] [Source](https://www.anthropic.com/engineering/harness-design-long-running-apps)

## Detail B: testing and judging games

### Scripted testing

Recommended design [I], built from the sources below:

1. Serve the game locally. Use one pinned Chromium, one machine, a fresh browser per test.
2. Before page load, install [`page.clock`](https://playwright.dev/docs/clock) and a seeded `Math.random`. Playwright lists `requestAnimationFrame` and `performance` among the things its clock replaces. Advance with `runFor`.
3. Send real input: `keyboard.down`, advance the clock, `keyboard.up`. Never call game functions to make the thing under test happen.
4. Read results from a small read-only hook such as `window.__GAME_STATE__`, and save a screenshot at the same step. [UniGameBench](https://arxiv.org/html/2612.10323) does this and says state never replaces visual evidence.
5. To reach rare states, set them up directly, confirm they show, then trigger the last step by real input. [WebGameBench](https://arxiv.org/html/2605.17637) does this.
6. Include checks that need no hook: page loads, no console errors, pixels change after input, restart works.
7. Include near misses: an input or position that must **not** score or hurt.
8. Run each check 3 times. Report a mixed result as flaky, not as pass or fail.
9. First run the checks on a good game and a broken one.

Known flakiness:

- Rendering differs by OS, settings, hardware and power source. Screenshot baselines must come from the same environment. Default pixel colour threshold is 0.2. [C] [Source](https://playwright.dev/docs/test-snapshots)
- WebGL without a GPU: Chromium is deprecating the automatic software fallback, so context creation may fail. Testing needs `--enable-unsafe-swiftshader` with `--use-gl=angle --use-angle=swiftshader-webgl`. [C] [Source](https://chromium.googlesource.com/chromium/src/+/main/docs/gpu/swiftshader.md)
- `requestAnimationFrame` can stall headless. One report logged 9 frames in about 980 ms in headless WebKit on Linux with the page visible ([issue](https://github.com/microsoft/playwright/issues/44922)). Chromium reports exist too (snippets: [1](https://github.com/sagemathinc/cocalc-ai/issues/1776), [2](https://github.com/getcommunityone/open-navigator/issues/1249)). Weak, anecdotal.
- Do not score frame rate from a headless software renderer. Measure it headed on the real machine. [I]

### How automated game graders compare with people

| Grader | Agreement | Source |
|---|---|---|
| UniGameBench: agent plays, second agent reviews the record, binary checkpoints | 96.3% with humans (289/300). Humans with each other 98.7% | [paper](https://arxiv.org/html/2612.10323) |
| WebGameBench: browser agent, "usable or not" on 43 games | 66.7% at medium effort, 82.1% high, 85.0% extra high | [paper](https://arxiv.org/html/2605.17637) |
| WebGameBench: same, three grades | 50.0% at extra high | [paper](https://arxiv.org/html/2605.17637) |

[M] Moderate. Narrow yes/no checks with evidence agree well. Overall quality grades do not. [I]

### Vision-language judges

- Finding glitches: best models reached 82.8% on images and 78.1% on video. Best visual regression score was 45.2%. [M] [Source](https://arxiv.org/html/2505.15952v2)
- Position bias, video pairs (robot tasks, not games): the first-shown video won 44% to 62% of the time by judge. The verdict survived swapping in only 61% to 84% of cases. The cheap judge matched humans 77.5% (3,327 sessions) and the best 86.8% (250), against about 93% for a second human. [M] [Source](https://arxiv.org/html/2612.02846v1)
- Text judges (15 models): position bias differs by judge and task and is worst when the two answers are close. Length had a weak effect on it. [M] [Source](https://arxiv.org/html/2406.07791)
- Improvements with support: swap orders, ask narrow questions with one judge per dimension, allow "unknown", calibrate against human labels ([Anthropic evals guide](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents), [C]).

### An honest small comparison

We cannot conclude there is no effect from a null result ([Miller](https://arxiv.org/html/2411.00640v1)), or carry a result to other engines or stronger models.

Method [I]:

- Primary measure, named in advance: share of frozen checks passed per game.
- Show every pair, the median difference and the range.
- Exact sign test or exact Wilcoxon signed-rank on per-game differences. SciPy's exact method does not hold with ties or zeros; use its permutation method then ([docs](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.wilcoxon.html)).
- With repeats, average within each game first.
- Interleave the two arms in time. Use a clean folder per run. Leftover files or git history can leak between runs, and shared failures break independence ([Anthropic](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)).
- Keep skill text out of the no-skill arm, including user-level instructions.
- Read transcripts. Anthropic reports a model's CORE-Bench score going from 42% to 95% after grading and setup fixes.

Other common mistakes: hooks only the skill asks for, tuning the skill on the scoring games, and dropping failed runs.

## Not found or unclear

- No study of plan-first against no-plan for building games.
- No measurement of a research, develop, test loop per game component.
- No controlled test of a shared interface file against none, or of worktrees against a shared folder.
- No evidence on the length of orchestration skills specifically.
- No authoritative document on `requestAnimationFrame` timing in headless Chromium. Whether `page.clock.runFor` drives a given game loop correctly is untested by us.
- No human-agreement study of vision models judging game video for fun or feel.
- A [paper on error bars for very small evals](https://arxiv.org/pdf/2503.01747) could not be read. Its warning that standard error bars understate uncertainty on small sets is from a snippet.
