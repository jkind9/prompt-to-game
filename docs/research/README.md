# From prompt to game: what the evidence supports

Written 27 December 2026. This page turns the research reports into design decisions for the prompt-to-game skill. The skill gives a coding agent, such as Claude Code or Codex, a way to go from a short request to a tested, playable game.

| Report | Covers |
|---|---|
| [01](01-systems-and-papers.md) | Published systems and benchmarks for AI-made games |
| [02](02-tools-and-practice.md) | Working tools, engine control and first-hand accounts |
| [03](03-component-pipelines.md) | What to look up, build and test for 12 types of component |
| [04](04-orchestration-and-testing.md) | Splitting work between agents, and scoring games fairly |
| [05](05-reading-list.md) | The owner's reading list, and whether a ready-made tool will do |

Most sources are preprints or authors' own accounts. Figures marked † were checked against the source text. The rest come from the reports, which were written by model helpers reading through a summarising tool.

## The workflow we will build

1. **Break the game down.** List each component with its type, what it needs, the files it owns and one test it must pass.
2. **Build the shared contract and an empty playable shell, alone.** The contract fixes the time step, units, controls, state fields, event names, asset list and test hook. A test hook is a small read-only object that lets a script see the game's state.
3. **Run the same loop on each component: research, develop, test.** Research means finding a known technique, a number to aim for or a free asset. Only the test changes with the type of component.
4. **Join after each batch and replay the whole game,** including restart.
5. **Have a fresh tester play it and try to break it.** Limit the number of fix rounds.
6. **A person judges the feel, look and sound.**

A small game takes a short route: one agent, a short list and one final playtest.

## Why it has this shape

| Decision | Evidence | Strength |
|---|---|---|
| Play the running game at every stage | Replacing a playtesting agent with self-review cut the score from 72.3 to 58.7 on 200 browser games† ([Play2Code](https://arxiv.org/abs/2605.28258)) | Good, scored by a model |
| Give the skill a ready-made play script | An audit of the 10 tasks that skills helped most found that they shipped runnable scripts with sensible defaults† ([SkillsBench](https://arxiv.org/html/2602.12670)) | Moderate |
| Keep a short route and a short skill | Skills hurt when a heavy process crowded out a simple one†. Compact skills gained 19.0 points and detailed ones 14.5† (same source) | Moderate. The groups were different tasks |
| One lead writes game code by default | 76.2% alone for $5.69, against 77.4% with helpers for $18.32, on 30 program-building tasks† ([study](https://arxiv.org/html/2611.33893v1)) | Good, but not games |
| Make assets in parallel, and code only when files do not overlap | A detailed browser-game system builds scenes one at a time and assets in parallel† ([GCA](https://arxiv.org/abs/2610.16776)) | Design choice, not tested by its authors |
| Scripts catch broken games, and people judge quality | Looping on an automatic checklist raised its score by 3.49 and 4.45 points while human ratings fell by 3.72 and 2.97† ([AAAWorld](https://arxiv.org/abs/2611.38800)) | Good |
| Test restart, level changes and visible feedback | Stronger agents fail there more than on single mechanics ([CEGame-Bench](https://arxiv.org/abs/2610.26098)) | Moderate |

## The strongest case against it

- **Stages may stop paying off as models improve.** The author of Godogen, a popular Godot skill, removed its planner, task list and per-task helpers for this reason† ([README](https://github.com/htdt/godogen)). A planning step took one small model from 13.6% to 25.2%† and slightly lowered success on three larger ones ([study](https://arxiv.org/html/2609.20804v1)).
- **Nobody has tested our central idea.** We found no study of a research, develop and test loop for each game component, and none that compared parallel component builds with one agent.

So a gain on a small model says nothing certain about a large one, and each stage has to earn its tokens.

## Engine routes

| Target | First choice | Main limit |
|---|---|---|
| Browser, 2D and 3D | Playwright script | None found so far |
| Godot | Its command line plus a script that sends input | Capturing frames needs a display |
| Unity | Unity's command line and Pipeline package | Needs Unity 6 |
| Unreal | Epic's own MCP server, an editor control service | Experimental, and game input needs hooks in the code |

Only the browser route has been run here.

## Assets

Draw them in code or use public-domain (CC0) libraries. Check the licence of every generator. Hunyuan3D-2 is ruled out by default because its [licence](https://github.com/Tencent-Hunyuan/Hunyuan3D-2/blob/main/LICENSE) excludes the UK, EU and South Korea, and covers its output as well†.

## How we will test the skill

The first runs have since changed which games we use. [PLAN.md](../../PLAN.md) has the current version.

- **Size.** Eight different games, each built once with the skill and once without: 16 runs. Eight wins out of eight would happen by luck 0.8% of the time, and seven out of eight 7%. A small gain will not show.
- **Same terms.** Both groups get the same request, model, tools, time limit and test hook wording.
- **Hidden checks.** They are written from the request before any scored run, and tried first on a working game and on deliberately broken copies.
- **No practice on the exam.** The skill is developed on other games.
- **Two results.** Scripts report the share of checks passed. A person compares unlabelled pairs.
- **Cost.** Tokens, time and failed runs are reported for every build.

A useful later addition is a third group that gets the plain request plus "play it and fix what breaks". It would show whether the skill beats one extra sentence.

On the test machine, scripted Edge draws about 144 frames a second. With Playwright's controlled clock, a moving object covered exactly 200.00 pixels in three out of three tries, against 201.38 to 202.78 in real time. Checks can therefore be repeated exactly, and one real-time pass can catch speed that depends on frame rate.
