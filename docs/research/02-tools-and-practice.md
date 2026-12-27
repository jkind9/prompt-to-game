# Working tools and real practice (checked 27 December 2026)

Labels: **[code]** = seen in the repository files. **[doc]** = vendor documentation I opened. **[claim]** = an author's statement. **[inference]** = my conclusion. **[snippet]** = seen only as a search result. Repositories were shallow-cloned and read. Nothing was run. Stars are from the GitHub API on 27 December unless stated.

## What this means for our workflow

1. **The test step needs hooks built into the game, not only screenshots.** Strong. Game Creator requires `render_game_to_text()` and `advanceTime()` ([file](https://github.com/OpusGameLabs/game-creator/blob/main/skills/game-qa/SKILL.md)) [code]. The Unreal field skill adds a console variable for every input, a state dump and a fixed seed ([file](https://github.com/chongdashu/unreal-5.9-skill/blob/main/.claude/skills/unreal-5-9/references/drivable-game.md)) [code]. The builder of each component should add its test hook as part of the component [inference].
2. **Require both a state check and a look at a frame.** Strong. Several independent skills do this ([web playtest](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/web-engines/web-game-playtest/SKILL.md), [prototype check](https://github.com/Donchitos/Claude-Code-Game-Studios/blob/main/.claude/skills/prototype/references/one-shot-2c-self-check.md), [Unreal](https://github.com/chongdashu/unreal-5.9-skill/blob/main/.claude/skills/unreal-5-9/SKILL.md)) [code]. An agent that cannot see its output produced floating assets and broken layouts ([HN](https://news.ycombinator.com/item?id=47404220)) [claim].
3. **Keep the instructions short.** Medium. Godogen's first version had a planner file, a task list, a forked sub-agent per task and a screenshot grader. The author removed these as models improved ([README](https://github.com/htdt/godogen)) [claim]. It now ships engine traps, capture recipes and asset tools: 755 lines in the files I counted [code]. This is the strongest warning against our planned design. Our with/without test should measure whether each stage earns its tokens [inference].
4. **Put the effort in engine traps and capture recipes.** Medium. Both Godogen and the Unreal skill are mostly "silent failures": calls that report success and did nothing ([Godot](https://github.com/htdt/godogen/blob/main/skills/engine-guide/godot.md), [Unreal](https://github.com/chongdashu/unreal-5.9-skill/blob/main/.claude/skills/unreal-5-9/SKILL.md)) [code].
5. **Parallel work needs one owner per shared thing.** Medium. An Unreal editor runs tool calls one at a time ([Epic](https://dev.epicgames.com/documentation/unreal-engine/unreal-mcp-in-unreal-editor)) [doc]. Sharing one editor needed announced relaunches and per-session name prefixes ([file](https://github.com/chongdashu/unreal-5.9-skill/blob/main/.claude/skills/unreal-5-9/SKILL.md)) [code]. One developer's Mac mini held about four parallel agents ([post](https://rjcorwin.github.io/blog/from-one-claude-code-session-to-a-team-of-agents.html)) [claim]. In engines, parallelise code and assets, and serialise editor work [inference].
6. **A human must judge feel and fun.** Strong. Agent-run checks passed on games a person found not fun ([RJ Corwin](https://rjcorwin.github.io/blog/from-one-claude-code-session-to-a-team-of-agents.html)) or had notes on, such as timing and a missing reload indicator ([Ludo](https://ludo.ai/blog/we-gave-claude-code-5-days-to-finish-our-game)) [claim]. The prototype skill forbids its script check from judging fun [code]. Expose tuning values in one file or in-game sliders [claim: Corwin].
7. **Build a playable slice early, then integrate and package early.** Medium. The Unreal author found three visual defects only in the packaged build ([file](https://github.com/chongdashu/unreal-5.9-skill/blob/main/.claude/skills/unreal-5-9/SKILL.md)) [claim]. Game Loop builds a playable version first, then makes one change per pass and replays it, with a pass cap ([file](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/workflows/game-loop/SKILL.md)) [code].
8. **Use the vendor route for Unity and Unreal.** Strong for existence, untested by us. Both now ship official agent control [doc]. See the table.
9. **Log tokens ourselves.** Medium. Few accounts give a bill. Subscription users report a share of a quota ([survey](https://stackness.dev/blog/build-a-game-with-a-coding-agent-stack-time-and-cost-of-eight-games), [dev.to](https://dev.to/tiagovilasboas/i-built-a-full-pwa-game-in-one-day-with-claude-opus-55-and-claude-code-here-is-the-real-token-41p7)) [claim].
10. **No controlled with/without comparison of game quality was found.** The largest skill pack measured skill *selection* and says game quality is a separate question ([eval notes](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/evals/GAME-LOOP.md)) [claim]. Our test would add something [inference]. My search was not exhaustive.

## A. Skills, plugins and agent packs

Sizes are Markdown bytes; divide by about 4 for tokens [inference]. A large pack is not all loaded at once.

| Project | Stars, last commit | Size [code] | How it splits work and tests |
|---|---|---|---|
| [Claude Code Game Studios](https://github.com/Donchitos/Claude-Code-Game-Studios) (MIT) | 44,664; 9 Nov | 49 agents, 78 skills; skills 1.8 MB with references, agents 459 KB | Studio roles; see below |
| [gamedev-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) (Apache-2.0) | 18,504; 21 Dec | 83 SKILL.md, 842 KB | Router picks one skill per need |
| [Godogen](https://github.com/htdt/godogen) (MIT) | 7,934; 21 Nov | 2 skills, 74 KB | No planning; engine guides and asset tools |
| [OpenAI game-studio plugin](https://github.com/openai/plugins/tree/main/plugins/game-studio) (MIT) | stars not checked; 23 Dec | 68 KB | Router to Phaser, Three.js, assets, playtest |
| [Game Creator](https://github.com/OpusGameLabs/game-creator) | stars not found; 4 Nov | 31 skills, 4 agents; main skill 23 KB | Phases with gates |
| [Phaser's own skills](https://github.com/phaserjs/phaser/tree/master/skills) (MIT) | 41,198; 10 Dec | 470 KB | API reference per topic |
| [threejs-skills](https://github.com/CloudAI-X/threejs-skills) (MIT) | 5,734; 23 Dec | 18 skills, 206 KB | API reference per topic (read only in part) |
| [Unity's plugin](https://github.com/Unity-Technologies/unity-agent-plugin) | 769 (page) | 29 skills ([blog](https://unity.com/blog/unity-plugin-for-claude-code)) | One index skill picks the rest; not cloned |
| [unreal-5.9-skill](https://github.com/chongdashu/unreal-5.9-skill) | 10 Dec; stars not checked | 240 KB; SKILL.md 34 KB | Lessons from real projects |

**Game Studios.** Its one-shot prototype path: one round of questions, a written brief, a single-session build, a fixed check, hand-over, then changes ([file](https://github.com/Donchitos/Claude-Code-Game-Studios/blob/main/.claude/skills/prototype/SKILL.md)) [code]. The check covers boot errors, a screenshot, scripted keys and a checklist from the brief, with one fix round [code]. The story path goes: check prerequisites, hand to a programmer agent, engine-specialist review, parse check, screenshot, same-seed replay ([dev-story](https://github.com/Donchitos/Claude-Code-Game-Studios/blob/main/.claude/skills/dev-story/SKILL.md)) [code]. Briefs point at files and never paste whole documents [code]. It asks approval before writes by default [code], which would block unattended runs [inference].

**Game Creator.** No code before a signed-off game plan. Then scaffold with official tools, then per milestone: ground, scope to one feature, update docs, write failing tests, build, iterate live ([skill](https://github.com/OpusGameLabs/game-creator/blob/main/skills/make-game/SKILL.md), [phase](https://github.com/OpusGameLabs/game-creator/blob/main/skills/make-game/phase-pipelines/development.md)) [code]. A QA agent gets at most three fix rounds and must not weaken tests ([file](https://github.com/OpusGameLabs/game-creator/blob/main/agents/game-qa-runner.md)) [code]. One-feature-per-session is the opposite of our parallel plan [inference].

**OpenAI plugin.** Order: fantasy and verbs, core loop, stack, UI, assets, playtest ([router](https://github.com/openai/plugins/blob/main/plugins/game-studio/skills/game-studio/SKILL.md)) [code]. Architecture rule: game state lives outside the renderer ([file](https://github.com/openai/plugins/blob/main/plugins/game-studio/skills/web-game-foundations/SKILL.md)) [code]. This is what makes components testable and parallel [inference]. Its playtest skill is a short checklist [code].

**gamedev-skills playtest.** A Playwright runner with a JSON plan: real input, expected text, captures; exit code 0, 1 or 2. It warns that a test can pass because the value was already true, and that a bot can hide an unplayable game [code].

## B. Ways to control an engine

**Browser (2D and 3D).** Playwright, by script or [Playwright MCP](https://github.com/microsoft/playwright-mcp) (Apache-2.0, 41,509 stars, pushed 26 December): screenshots, keys, mouse, console [doc]. Its README says command-line use with skills costs fewer tokens than MCP [claim]. Trap: headless Chrome draws WebGL in software, slowly or blank ([Godogen](https://github.com/htdt/godogen/blob/main/skills/engine-guide/html.md)) [claim].

**Godot.** The [command line](https://docs.godotengine.org/en/stable/tutorials/editor/command_line_tutorial.html) is official: `--headless`, `--script`, `--check-only`, `--write-movie`, `--fixed-fps`, `--quit-after` [doc]. Headless uses a dummy display, so frames need a real or virtual display [inference]. Godogen says `--headless` with `--write-movie` aborts, and records with a script that drives input [claim]. Game Studios says `--check-only` and `--import` are not reliable parse checks and uses its own script [claim]. No official MCP server was found [snippet].

- [godot-ai](https://github.com/hi-godot/godot-ai) (MIT, 4,383, 26 Dec): editor and running-game screenshots; key, mouse, gamepad and action input, frame stepping ([tool list](https://github.com/hi-godot/godot-ai/blob/main/docs/TOOLS.md)) [code]. Screenshots need a live run and a ready flag ([doc](https://github.com/hi-godot/godot-ai/blob/main/docs/testing.md)) [code].
- [godot-mcp](https://github.com/Coding-Solo/godot-mcp) (MIT, 7,378, 16 April): run, stop, read output, edit scenes. Its tool list has no screenshot or input [code].

**Unity.** The [Unity CLI](https://docs.unity.com/en-us/unity-cli/replace-mcp-server-unity-cli) is free, needs no Unity AI subscription, and needs Unity 6.0 LTS or later to drive an Editor. It includes an MCP server, and the older in-Editor server is deprecated. Unity says direct `unity command` and `unity eval` use fewer tokens than MCP [doc]. The [Pipeline package](https://docs.unity3d.com/Packages/com.unity.pipeline@1.2/manual/command-reference.html) offers [doc]:

- play mode start, stop and pause;
- [Game view capture](https://docs.unity3d.com/Packages/com.unity.pipeline@1.2/manual/commands/capture.html), including in batch mode (no GPU means it fails);
- [`simulate_key` and `simulate_pointer`](https://docs.unity3d.com/Packages/com.unity.pipeline@1.2/manual/commands/runtime.html) (needs the Input System);
- console read, code eval, tests and builds.

Traps [doc]: an unfocused Editor can pause play unless run-in-background is on. The control of a built development player is experimental. Licence: Unity Terms of Service.

- Community: [MCP for Unity](https://github.com/CoplayDev/unity-mcp) (MIT, 17,048, 26 Dec), Unity 2021.3 to 6: scenes, scripts, console, tests, build, screenshots [code]. [Unity-MCP](https://github.com/IvanMurzak/Unity-MCP) (Apache-2.0, 4,898, 26 Dec), Unity 2022.3+: tests, screenshots, headless start [claim, README]. Two of its dependencies bar building competing AI tools [claim]. I did not check input injection for either.

**Unreal.** Epic's [Unreal MCP](https://dev.epicgames.com/documentation/unreal-engine/unreal-mcp-in-unreal-editor) is **experimental**: local HTTP on port 8000, no authentication, one call at a time, needs "All Toolsets" enabled [doc]. The [5.9 notes](https://dev.epicgames.com/documentation/unreal-engine/unreal-engine-5-9-release-notes) say it can drive UI with input in a running game [doc]. The field skill uses [code]:

- `StartPIE` (play in editor) and `CaptureGameViewport`;
- `GetLogEntries` for logs;
- `execute_python`;
- simulated keys through C++ test hooks, because "an agent cannot press keys";
- `-game -RenderOffScreen` for captures without a window.

What breaks, per its author [claim]: a hidden dialog freezes the editor; calls report success and do nothing; a level edit during play fails quietly; on macOS a C++ change needs quit, build, relaunch. Another user needed every "optional" capture argument filled in ([Voyager](https://voyager.so/blog/unreal-engine-mcp), a vendor) [claim]. Older community server [unreal-mcp](https://github.com/chongdashu/unreal-mcp) (2,207, last commit April 2025) says it is experimental [code]; avoid it.

## C. First-hand accounts

| Who | What worked | What failed | Time or cost |
|---|---|---|---|
| [Ludo team, browser action game](https://ludo.ai/blog/we-gave-claude-code-5-days-to-finish-our-game) (sells the asset tool) | Replayable runs first; a second session wrote work orders and measured builds; a demo bot; a human played at start and end and reviewed clips | Hit sounds 6-7 frames early; weak idle animation; 69.9 s load on a phone | 19 sessions, 22.0 h, $110.59 at API prices plus $23.88 assets; excludes the second session and human time |
| [RJ Corwin, multiplayer 2D game](https://rjcorwin.github.io/blog/from-one-claude-code-session-to-a-team-of-agents.html) | One feature at a time, then an orchestrator with parallel agents, in-game sliders | "Done" with half a feature; one model passed a review without playing; memory limit; "not fun" | About a year; subscription; no total |
| [Godot forum, metroidvania](https://forum.godotengine.org/t/post-mortem-of-my-failed-attempt-to-vibe-code-a-metroidvania-game/137567) (older tools) | Separate chats per feature | Player script grew too long; agent broke code; project abandoned | About 40 h |
| [dev.to, PWA platformer](https://dev.to/tiagovilasboas/i-built-a-full-pwa-game-in-one-day-with-claude-opus-55-and-claude-code-here-is-the-real-token-41p7) | Existing harness, scripted physics bot, deterministic 60 Hz loop | Boss came back at full health; walk-through hazard. The bot was not saved in the repo | One day, about half a daily quota |
| [HN, Phaser platformer with Codex](https://news.ycombinator.com/item?id=47034752) | Design doc, progress file, one prompt per mechanic, Playwright loop with agent-chosen checks | Sprites and animation | A couple of hours |

A [survey of eight games](https://stackness.dev/blog/build-a-game-with-a-coding-agent-stack-time-and-cost-of-eight-games) (second-hand; I did not open its sources) reports: browser games mostly in three.js; short prompt, then long unattended playtest and rebalance runs; a handoff skill for full context; failures in game logic, unseen visuals and real hardware performance [claim]. All rows are self-reports, mostly successes [inference].

## D. Commercial products

Little was learned. [Rosebud pricing](https://rosebud.ai/pricing) says default editing costs about 2,000 credits per turn and the free plan starts with 10,000 [snippet]. Its docs list limits of 2,000 files and 1 GiB per game ([connector tools](https://rosebud.ai/docs/connector/tools)) [snippet]. I found no vendor description of how these products plan or test [snippet search only].

## Engine control routes

| Engine | Route | Run game? | Screenshot? | Input? | Logs? | Licence | Link |
|---|---|---|---|---|---|---|---|
| Browser | Playwright script or MCP | Yes | Yes | Keys, mouse | Console | Apache-2.0 | [link](https://github.com/microsoft/playwright-mcp) |
| Godot | Official command line plus own scripts | Yes | Via movie writer, with a display | Script-driven | stdout | MIT (engine; not re-checked) | [link](https://docs.godotengine.org/en/stable/tutorials/editor/command_line_tutorial.html) |
| Godot | godot-ai MCP | Yes | Yes | Keys, mouse, pad | Yes | MIT | [link](https://github.com/hi-godot/godot-ai) |
| Godot | godot-mcp | Yes | Not in tool list | Not in tool list | Yes | MIT | [link](https://github.com/Coding-Solo/godot-mcp) |
| Unity | **Official CLI + Pipeline** | Yes | Yes | Keys, pointer | Yes | Unity ToS | [link](https://docs.unity3d.com/Packages/com.unity.pipeline@1.2/manual/command-reference.html) |
| Unity | MCP for Unity | Yes | Yes | Not checked | Yes | MIT | [link](https://github.com/CoplayDev/unity-mcp) |
| Unreal | **Official MCP (experimental)** | Yes (PIE) | Yes | UI input; game input via hooks | Yes | Unreal EULA (not read) | [link](https://dev.epicgames.com/documentation/unreal-engine/unreal-mcp-in-unreal-editor) |
| Unreal | Command line `-game` / Python | Yes | With own hook | Own hooks | Log files | Unreal EULA | [link](https://github.com/chongdashu/unreal-5.9-skill) |

Every "Yes" comes from documents or code. None was run.

## Not found or unclear

- Whether any route works on this Windows machine. The Unreal field skill was tested on macOS.
- A controlled with/without comparison of agent game building.
- Token counts per component, for any tool.
- A detailed post-mortem of parallel per-component game building.
- The `develop-web-game` skill in [openai/skills](https://github.com/openai/skills): not in the current checkout.
- Simon Willison's primary posts and the awesome-ai-built-games list: not opened.
- One Medium post on parallel agents and screenshots was blocked; not used.
- Free-tier or licence terms needed to run Unity and Unreal unattended: not checked.
