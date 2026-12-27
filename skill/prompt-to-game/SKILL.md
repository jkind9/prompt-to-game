---
name: prompt-to-game
description: Turn a game idea, or a change to an existing game, into a small playable result that has been tested in actual play. Use whenever the user wants to make, prototype, fix, extend or polish a game in any engine or in the browser, even if they only describe what the player should be able to do.
---

# Prompt to game

You are the lead. You own the plan, the engine, the combined result and the final answer. Deliver one playable change, proof that it works in real play, and a safe place to resume.

## 1. Fill in the brief

Take what you can from the request and choose sensible values for the rest. Ask only if a wrong guess would waste most of the work.

```text
The player can [action] and tell [consequence] from [feedback].
Start at [entry point]. Try [sequence]. It fails if [observable failure].
Keep [controls, art style, hardware, performance, existing behaviour].
Helpers: [lead decides / solo / parallel / review / challenge]
Helper models: [this session's own model or cheaper]
Stop at [time or limit]. Spend [nothing extra]. Save to [folder]. Publish to [nowhere].
```

With no limits given, make one small playable change in this session, with tools already installed, saved locally. Retry a failed check once, then hand back the evidence.

The helper words can be combined, and **solo** always wins. **Parallel** asks for independent parts at the same time. **Review** asks for a second reader. **Challenge** asks for the strongest case against the plan and a test of it. "Lead decides" allows helpers when they are worth their cost.

Helpers run on your own model or a cheaper one unless the user names a stronger one, since stronger models use up their plan faster. So a Haiku lead gets a Haiku reviewer, and an Opus lead can send searches to Haiku.

## 2. Work the loop

1. **Look first, then open a record.** Read the project's rules, last handover, changed files, running engine processes and installed versions. Leave other people's work alone. Before you write any game file, open the record that section 4 describes, so the work can be resumed if the session dies.
   - Existing game: reproduce the problem along the player's own launch path before editing.
   - New game: choose one room, one action, one visible consequence and a way to retry. If no engine is installed or requested, make a web page. It needs only a browser.
2. **Write the test before the build.** Name one result that would prove you wrong. Cover a normal case, a near miss and an interruption. Say what the player sees, hears and can do next.
3. **Decide who does what.** Small or linked work stays with you. With two or more independent parts, read [helpers.md](references/helpers.md) for splitting, model choice and review.
4. **Build the smallest thing that can fail.** Change one thing at a time. Plain shapes and silence are fine until the loop is playable. Real art, sound and animation come later, and you search for an openly licensed item before making or generating one. Read [assets.md](references/assets.md) first.
5. **Play it.** Read [playtest.md](references/playtest.md). Go from launch to retry with real inputs. Test the exact final files after your last change, because earlier passes stop counting.
6. **Get it reviewed** when the user asks, when motion, look or sound is being judged, or when a wrong result would be costly. Read [helpers.md](references/helpers.md) before you start the reviewer. Start it on the final files, wait for its answer and settle its findings before you hand back.
7. **Save and hand back** using [handover.md](references/handover.md).

[example-axe.md](references/example-axe.md) shows the loop on one real problem.

## 3. Keep the result honest

- Mark each part pass, fail or unverified. Working rules say nothing about how the game looks or feels.
- Say when inputs were injected by a script. Only a person can confirm how a controller feels.
- A helper's "done" is a claim. Open its files and rerun its check on the combined build.
- Only one session runs the engine. Two sessions saving the same map or scene will lose work.
- Ask the user only for access, spending, irreversible steps, a change of scope or a matter of taste. Silence is not approval. Carry on with other work while you wait.
- Stop when asked, at the agreed limit, or when nothing authorised is left. Keep enough time to test and hand back.

## 4. Fit in with what is already there

Look at your own instructions for this session. If they set rules for task records, queues or file sizes, follow them. They outrank this skill, and their board replaces the journal. For a harness with `task.js`, that means running its `begin` command now and `finish` at the end. If there are no such rules, keep `JOURNAL.md` in the game's folder. [handover.md](references/handover.md) covers both. Never install a harness, plugin or service just to run this skill.
