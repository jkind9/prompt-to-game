# Plan

Updated 27 December 2026.

## Goal

Give a coding agent a short prompt and get back a playable, tested game. The agent breaks the game into components, then runs the same loop on each one: research, develop, test. Independent parts can run at the same time. It should work for 2D and 3D browser games first, then Godot, Unity and Unreal.

## Decided by the owner

- The product is an orchestration workflow built around components.
- Develop on Claude Haiku or GPT-6 Luna. The owner runs the final test on Opus or Astra and reviews it by hand.
- The first comparison is 16 runs.
- If an existing tool does the whole job, use it.
- Consider shipping it as a plugin.

## Where things stand

| Part | State |
|---|---|
| Research | Done. See [the summary](docs/research/README.md) and [the reading list](docs/research/05-reading-list.md). |
| Benchmark | Working. See [bench/](bench/README.md). |
| Skill as published | Costs more and passes no more tests than no skill, on two practice games with one build each. |
| New workflow, component guide and play script | Drafted, not yet in the skill. |
| Ready-made tools | None covers the whole need. Game Loop is the one to beat. |

## What the first runs changed

Haiku passed 17 of 17 and 19 of 20 tests without any skill. Tests that a plain request nearly passes cannot show an improvement. The scored games must be harder, and start from a short prompt.

[OCTAVE](https://github.com/rezona-ai/octave-bench) looks right for this. It has 180 browser game prompts of about 1,800 characters. Each comes with six stated requirements and four hidden ones. In its authors' tests Opus 5 met 37% of the stated ones. Its weak point is the judge, a model that reads the code and agreed with a person on 62% of items. It can run through Claude Code without a paid key.

## Next steps

1. **Rebuild the skill** around the component loop, with a short route for small games and the ready-made play script.
2. **Try OCTAVE on two practice tasks.** Check that Haiku scores well below full marks. Judge the same build twice to see how steady the judge is, and give it a deliberately broken copy.
3. **Compare on practice tasks:** no skill, our skill and Game Loop. Improve ours or switch to Game Loop.
4. **Freeze the skill and eight unseen OCTAVE tasks,** then do the 16 scored runs. The GameASG games chosen earlier become a check that nothing basic broke.
5. **Blind comparison.** The owner plays unlabelled pairs.
6. **Package it as a plugin.**
7. **Final test** by the owner on Opus or Astra, with a build made without the skill beside it.
8. **Engines,** starting with Godot, since it is free and has a command line.

The skill is worth keeping if it wins clearly on quality in step 4 or 5. If it only adds cost, cut it back to the parts that helped.

## Plugin

A skill can only ask an agent to test its work. A plugin can also carry:

- **A tester agent** that sees the game and the request, but not the code or the builder's notes.
- **A hook,** a small program that runs when the agent tries to finish. It would refuse while any component in `GAME_PLAN.md` lacks a passed test.
- **The play script and component guide,** installed and updated together.

The hook is the part most likely to make results more dependable, so it gets its own with and without test. Claude Code comes first. How much of this Codex plugins support still has to be checked.

## Open questions

- Does working in parallel save time once joining the parts is counted?
- Does a gain on Haiku carry over to Opus or Astra?
- Which licence should this repository use? It has none yet.
