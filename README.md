# Prompt to game

A skill for Claude Code and Codex. Describe what the player should be able to do, and one lead agent builds a small playable change, tests it in actual play and tells you what passed, failed or is still unknown. It works in any engine, or in a browser when there is no engine.

## Add it to a game

From the game's folder in PowerShell:

```powershell
$from = "$HOME\Documents\prompt-to-game\skill\prompt-to-game"
New-Item -ItemType Directory -Force .claude\skills, .agents\skills | Out-Null
Copy-Item -Recurse -Force $from .claude\skills\    # Claude Code
Copy-Item -Recurse -Force $from .agents\skills\    # Codex
```

Start a new session there. Repeat the copy to update.

## Use it

In Claude Code, ask for the game or type `/prompt-to-game`. In Codex, type `$prompt-to-game`, because Codex may not pick it from the description alone.

> /prompt-to-game The player dodges falling rocks with the arrow keys and can tell they were hit from a flash and a lost heart. Helpers: review.

Add one of these words to control the helpers:

| Word | What happens |
|---|---|
| Solo | The lead works alone. This beats the other words. |
| Parallel | Independent parts are done at the same time. |
| Review | A second agent that did not build it tries to break it. |
| Challenge | The strongest case against the plan is tested first. |

Leave them out and the lead decides.

Helpers use the session's own model or a cheaper one. Start the session on a strong model to get the most from this, because the lead can then send simple jobs to cheaper ones. To allow a stronger helper, name it: "Use Opus for the review."

## What is inside

| File | Read when |
|---|---|
| [SKILL.md](skill/prompt-to-game/SKILL.md) | Always. The brief, the loop and the rules for honest results. |
| [helpers.md](skill/prompt-to-game/references/helpers.md) | Work can be split, a model has to be chosen or a result needs review |
| [assets.md](skill/prompt-to-game/references/assets.md) | Real art, sound or animation is about to be made or imported |
| [playtest.md](skill/prompt-to-game/references/playtest.md) | The game is ready to play |
| [handover.md](skill/prompt-to-game/references/handover.md) | Saving, resuming or reporting |
| [example-axe.md](skill/prompt-to-game/references/example-axe.md) | An example would help |

## With or without a harness

The skill needs nothing else installed. If your sessions already use a task harness, the skill follows its rules and uses its board. If not, it keeps a `JOURNAL.md` in the game's folder.

## What has been tested

On 27 December 2026 Claude Haiku 5.5 built the same small game, dodging falling rocks, four times: twice with a task harness installed and twice without. All four were playable, and each was tested in Edge with real key presses. The first two runs led to changes in the skill. In the last two, the lead opened its record first, waited for the reviewer and fixed what it found.

The rule that helpers stay on the session's model or a cheaper one came after those runs. It held in three planning tests, two on Haiku and one on GPT-6 Luna. Codex has not built a game with this skill yet.

The first comparison with a plain request used Haiku on two practice games, with one build each. The skill cost 24% and 58% more at list price and passed no more tests. Haiku came close to full marks without it. [bench/](bench/README.md) has the figures and [PLAN.md](PLAN.md) says what changes next.

Still unknown:

- How it does in Unreal, Unity or Godot, or on anything larger than one screen.
- Whether several helpers at once save time. The runs used one reviewer each.
- Whether near misses get tested. The skill asks for it. Haiku skipped it in both final runs, though the harness run said so.

## Credits

The helper words and the single responsible lead come from The Conductor Method v2.0 by Alaster Sagar. The first commit holds the original guide.
