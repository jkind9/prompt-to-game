---
id: "01"
title: Research AI game development workflows and systems
usage_receipt: 7c51a4b6d988ee0c09c444ed686733098ffbeb17c51b48a54ba11ea7aacd0e0b
status: done
session: 61637fd0-cc68-45fb-a2ec-93fd50d6bf13
files:
  - docs/research/01-systems-and-papers.md
  - docs/research/02-tools-and-practice.md
  - docs/research/03-component-pipelines.md
  - docs/research/04-orchestration-and-testing.md
  - docs/research/README.md
created: 2026-12-27
---
# Research AI game development workflows and systems

## Goal

Find what published evidence and working tools say about going from prompt to game by looping over components

## Plan

1. Four parallel research streams, each with sources and numbers. 2. Check the claims that would change the design. 3. Write one short synthesis with the design decisions it supports.

## Files

- docs/research/01-systems-and-papers.md (+123 -0, 123 lines)
- docs/research/02-tools-and-practice.md (+112 -0, 112 lines)
- docs/research/03-component-pipelines.md (+174 -0, 174 lines)
- docs/research/04-orchestration-and-testing.md (+128 -0, 128 lines)
- docs/research/README.md (+70 -0, 70 lines)

## Checked

- `searched the source text of 6 papers, 1 repository and 1 licence for the figures marked with a dagger -> all found; curl on the 9 external links in docs/research/README.md -> 9 returned 200; relative link check -> 0 broken; node clock.mjs in Edge -> 200.00 px in 3 of 3 controlled runs`
- cost: 7 min from begin to finish; Claude tokens priced as 2,816,358 input tokens (input ×1: 198; cache write ×1.25: 710,043, ×2: 107,600; cache read ×0.1: 11,402,059; output ×5: 114,640); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 28 in 2331 words: bold-labels "10 items", bold-labels "5 items", bold-labels "4 items", bold-labels "5 items", bold-labels "5 items"
- repo structure, begin → now: code files 0; lines 0; median length 0; 90th percentile length 0; over 400 lines 0; over 800 lines 0; deepest folder level 0; lines in repeated 6-line blocks 0; internal imports 0; import cycles 0

## Left over

Unmarked figures come from the helpers' reading and were not rechecked. Engine routes other than the browser were not run. Next: build the benchmark, then rebuild the skill around the component loop.
