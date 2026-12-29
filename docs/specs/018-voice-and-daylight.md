# 018 A more natural voice and a light style

**Status:** built (2026-12-30). Listening test not run.

## Problem
Some voice lines sound flat and rushed, and all three styles are dark.

## From first principles
A listener needs a gap between two ideas; one long generation gives the model no reason to leave one. So each sentence
is generated on its own and joined with a short silence. A light style needs no new motion, only a palette with enough
contrast, so it reuses the Kinetic drawing code.

## Behaviour
- Sound tab: five voices and a pace of calm, normal or brisk.
- A fourth style, Daylight: Kinetic motion on a light background.

## Acceptance checks
- [x] Sentences split without breaking a decimal such as 1.09
- [x] Daylight accent has a contrast of at least 3:1 on its background for every accent colour tested
- [x] A Daylight video exports at phone and desktop width
- [ ] 5 listeners prefer the new voice to the old one on the sample script

## Out of scope
A different voice model, other languages.

## Added 2026-12-30
- Ledger (pale green ruled paper) and Blueprint (deep blue) styles, drawn by the same motion code with their own colours.
  The brand colour is darkened or lightened until it has a contrast of 3 against the sheet.
- `/listen` is the blind listening test: five voices, the same two lines, scores 1 to 5, names shown afterwards.
  It has not been run with listeners.
