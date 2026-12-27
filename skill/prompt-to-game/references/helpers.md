# Helpers: splitting work, choosing models and reviewing

A helper is a separate agent that you start for one job. Each one costs its own tokens, so use a helper when it saves real time or gives an independent judgement. Only the lead starts helpers. If the host has none, do the jobs yourself in order and label your own checks as self-checks.

## Split the work

| Run side by side | Keep in order, with the lead |
|---|---|
| Finding assets and checking licences, following [assets.md](assets.md) | Anything that opens the engine or saves a map or scene |
| Studying a reference movement or a rival game | Changes to code that several parts share |
| Separate components with separate files | Tuning one feel, such as a jump, where each trial depends on the last |
| Reading long logs, comparing screenshots | Joining the parts and playing the result |
| Reviews of different things, such as rules and sound | The final playtest |

Start with two or three helpers. The engine and each helper share the same memory. Start independent jobs together and carry on with your own work while they run.

Give each helper this card and nothing else. Long background makes it slower and pulls it off the job.

```text
Outcome: one sentence
Read: [paths]   You may write: [paths nobody else writes]
Check: [command or observation that proves it]
Stop: [limit]. Do not open the engine or start other helpers.
Return: what changed, the check's result, what is still uncertain
```

When a helper returns, open its files and rerun its check. Then play the combined build. Two parts can each pass alone and still clash.

## Choose the model

Match the model to the job and start at the cheapest level that can do it. The brief sets the ceiling, which is your own model unless the user named a stronger one. If a job in this table sits above the ceiling, use your own model and say in the handover which model you would have used.

| Job | Claude Code | Codex |
|---|---|---|
| **Light.** Search catalogues, list files, read logs, run a fixed script | `haiku` | `gpt-6-luna`, high effort |
| **Standard.** Build one component against a written check, write tests | `sonnet` | `gpt-6.2-sol` |
| **Strong.** Judge motion, look or sound, settle a disputed fault, find a cause others missed | `opus` | `gpt-6.3-astra`, high effort |
| **Lead.** Design, engine work, joining the parts, final answer | the session's own model | the session's own model |

These names were current on 27 December 2026. If one is missing, use the nearest model at that level.

- In Claude Code, set `model` when you start the helper. In Codex, name the model and effort in the request. A helper with no model named normally uses the session's own.
- If a check fails, name the cause. If the job was too hard for the model, move up one level. Do not repeat the same attempt at the same level.
- Never switch to paid API access to get a model.
- Record the model the host says it ran. The name you asked for is not proof. If the host does not show it, write "model not confirmed".
- If the user sets a spending limit you cannot measure, say so and work alone.

## Review the result

Use one reviewer that did not build the change. A second is worth it only for a different subject or a disputed finding.

**Give the reviewer** the original request, the final files or export, the evidence and the test. **Leave out** the builder's explanation, because it passes on the builder's blind spots.

**Ask it to break the result.** It should return the exact input, frame or timestamp, what it saw, and pass, fail or unverified for each part. Anything hidden from view stays unverified.

The review counts only once the answer is back. If you change a file after that, have the affected part checked again. If time runs out first, report the review as not returned.

Then settle what it found:

- Check each finding against the evidence before you change anything. Reviewers can be wrong too.
- If a script can settle a question, such as a frame time, a hit count or a missing file, use the script's result.
- If reviewers disagree, choose the cheapest view or test that separates their explanations. Do not take a vote. A vote can discard the only reviewer who saw the fault.
- Keep an unresolved finding in the handover, even if only one reviewer raised it.
- Working rules never overrule a failed look or feel review.

When a lot depends on a reviewer, test it first with one clip or build that has a known fault. If it misses the fault, do not rely on it.

**A reviewer from another assistant** can catch what the first one's habits hide. Use the user's existing subscription, turn its tools off, send only evidence the user has approved, and confirm which model answered. Treat a wrong model as no review.

## Challenge the plan

Do this before expensive or hard-to-undo work, such as choosing an engine or an art style. State the strongest reason the plan is wrong, what you would see if that were true, and the cheapest test. Run that test first.

## Know whether helpers paid off

Record parts finished, parts rejected, retries, time and tokens where the host shows them. Write "unknown" where it does not. Change one thing about the way you work at a time.
