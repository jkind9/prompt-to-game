# Records, recovery and handing back

## Where records go

**With a task harness.** Use its commands exactly as your instructions give them, and do not keep a journal as well. Do not read its source to work out what it supports. Run the command, and if it is refused, the message says what to do. A harness that provides `task.js` normally works like this:

- `begin` a record that lists your files before you edit a second code file, and `finish` it with the check you ran.
- For several linked jobs use its queue. Each helper claims its own item before writing.
- Never take over a record or item that another session holds.
- If a write is refused, do what the message asks. Do not look for a way round it.

**Without one.** Keep `JOURNAL.md` in the game's folder, newest entry first, with one entry per result that can be checked alone. Only the lead writes to it.

```text
Outcome | priority | depends on | who | files
Before: what happened, and how to see it
Change tried | test | what would prove it wrong
State: ready, active, blocked, verified or rejected. If blocked, what would unblock it
Version | evidence | verdict for each part | next step not yet verified
```

## Save points

- Read the diff and rerun the affected checks on the combined game before saving.
- Commit only files you meant to change, and only when the user or project allows it. Push only when told to. Then compare the remote version with yours.
- Large files may use Git LFS. Check that they arrived as real files.
- Keep original work, licence records and approved exports. Clear scratch files only after checking that nothing is still writing to them.

## When something goes wrong

- If a run looks stuck, check a second sign, such as fresh output or the process list. Do not start a second copy.
- After two attempts with nothing new learned, record what blocks it and move to another ready part.
- When resuming, compare the files, versions, running processes and records with the last entry. Start at the first step not verified. If an input changed, the checks that depended on it no longer count.

## What to tell the user

Keep it short enough to read on a phone.

```text
What you can play now, and what still blocks it
How to start it, which buttons, what should happen, how to restart
Evidence: link, still, and the exact moment of any disputed fault
Passed / failed / unverified, including what needs your hands or ears
Who checked it: a separate reviewer or a self-check, and on which model
Where it is saved, and whether it was pushed
The one test to do next, and whether anything needs you
```
