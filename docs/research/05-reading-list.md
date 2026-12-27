# Reading list: what it adds, and whether a ready-made tool will do

Read on 27 December 2026. The project owner supplied the links, and a few more came from following them. We read the articles, and for each tool its main guide or instruction file, not every file. None of the tools has been run. Most sources are first-hand stories or vendor posts, so treat their numbers as claims.

## What we took from it

| Idea | Source | How we use it |
|---|---|---|
| **Get something playable early, then steer by playing it.** The author had a room to walk around in after 28 minutes, and most later prompts came from playing. | [OpenAI, Afterlight](https://developers.openai.com/blog/building-afterlight-with-astra) | The empty playable shell comes before any component |
| **Turn each fault into a repeatable test.** A flicker became a browser test that compares two views, and it later caught the same fault in new rooms. | Same | Every fault found adds a saved play script |
| **Say where you were and how you moved.** A picture alone did not show the flicker. | Same | Fault reports need the steps as well as a picture |
| **Settle what is costly to change first.** A moving sun would have changed how the lighting was built. | Same | The contract lists choices that are hard to reverse |
| **Agree sizes, names and pivots, then split by file.** | [0xMovez course](https://movez.substack.com/p/gpt-63-astra-how-to-build-a-realistic) | Matches our contract and one writer per file |
| **Keep the last good version and roll back when a change looks worse.** | Same, and [Game Loop](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/workflows/game-loop/SKILL.md) | Added to the component loop |
| **Check shapes before materials.** Wireframe, then plain clay, then the final look. | 0xMovez course | Added to the 3D test |
| **Let the reviewer see the pictures but not the code or who made it.** | [AI Game Dev, NVIDIA skill test](https://ai-game.dev/blog/nano-code2video-game-cutscenes-as-code) | Rule for the tester |
| **Treat "no result" as a failure.** | [AI Game Dev, game testing](https://ai-game.dev/blog/automated-game-testing) | Rule for the play script and the plugin's hook |
| **Restart with an early, late or held key press.** | [Game Loop playtesting](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/workflows/game-loop/references/playtesting.md) | Added to the final playtest |
| **Starting numbers for feel.** Late jump 110 ms, early jump 100 ms, pause on a hit 83 to 133 ms, at most two enemies attacking at once. | [Game-feel skill](https://github.com/gdfsdjj145/awesome-gpt-6.3-astra-games/blob/main/skills/gpt-6-3-astra-game-feel/SKILL.md) | Starting points only. No data is given, and the author sells a related library |

## Warnings

- **A skill may not raise quality.** AI Game Dev built one cutscene six times on Claude Opus 5.6, three with NVIDIA's skill and three without. They saw no clear difference in quality. Cost averaged $2.20 with it and $2.92 without. The sample is small.
- **Longer runs are not always better.** [AI Game Dev](https://ai-game.dev/blog/gpt-6-3-astra-game-development) cites Artificial Analysis: GPT-6.3 Astra's persistent mode scored slightly below its maximum effort setting, at about three times the cost.
- **Astra can go past what was asked,** by OpenAI's own account, as reported in the same post. Use version control before long runs.
- **The viral demos are not finished games.** [Ludus](https://ludusengine.com/blog/gpt-6-3-astra-unreal-engine), which sells a rival tool, notes that the best-known Unreal demo also used Blender, Tripo and fal, and that nobody knows how much was done by hand.

## Can we use a ready-made tool instead?

We need a tool that takes a short prompt, breaks the game into components, builds and tests each one without supervision, works in the browser and in game engines, and runs in Claude Code and Codex.

| Tool | Licence | What it does well | What is missing |
|---|---|---|---|
| [Game Loop](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) | Apache-2.0 | One short skill. Builds from a short idea, then plays and improves the game alone. Any engine. | No component breakdown. Its authors have not tested the quality of its games |
| [Codex Game Studios](https://github.com/ScrabyQ/Codex-Game-Studios) | MIT | Broad process for Godot, Unity and Unreal | Codex only, no browser route, and the user picks each next step. 74 skills and 49 roles |
| [novel-to-game](https://github.com/zenstory-ai/novel-to-game) | MIT | Plain version first, then a tester who has not seen the design or code | Built for adapting novels. Instructions are in Chinese |
| [guizang-game-skill](https://github.com/op7418/guizang-game-skill) | AGPL-3.0 | Detailed advice for browser 3D action games | One genre, checks in with the user at each stage, and leans on paid asset tools |
| [AssetForge](https://github.com/HErkanuzun/AssetForge) | AGPL-3.0 | Plans, makes and checks assets on Windows, then imports them into Unreal | Makes assets, not games. An alpha release |

**None covers the whole need.** Game Loop comes closest, so it goes into our benchmark. If it beats our skill, we should build on it instead.

## Little or nothing to use

- [BestPracticesGame](https://github.com/tmek/BestPracticesGame): an early Unreal project, last changed in April 2023. Its best-practice list is still to be written.
- [flowith's list](https://github.com/flowith-ai/awesome-gpt-6.3-astra): links to 2,908 works. Useful for visual references.

## Not read

- Five Reddit threads. Reddit refuses automated reading.
- The Facebook post. Only its title loaded.
- `omni-game-studio` and `nexu-io/opengame`, found through the [game-production topic](https://github.com/topics/game-production) and related searches. We listed their files but did not assess them.
