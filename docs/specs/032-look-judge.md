# 032 A vision-model judge in place of the person who looks at each preview

**Status:** plan (2027-01-01). The owner asked (1 January) whether the person who looks at every preview before
staging could be replaced by a model acting as a judge. He is right for the look of a video, and this spec says how.
It keeps the two things a model must never decide: the figures, and the release gate.

## The problem

The merge definition in [spec 028](028-ml-factory.md#what-a-merge-looks-like) has one step that needs a person on
every pull request: "where a Vercel preview exists, a maintainer has looked at it" (Vercel was turned off on 1 January; the look is
now checked by the browser tests until this judge is built). That step catches what the
automatic checks miss: a headline that is cut off, text on a background it can't be read on, a chart that looks
broken. It is also the slowest step, and with contributors arriving it will not scale. Spec 028's A8 also asks a
person to pick 50 pairs by hand before the pairwise judge (#47) can be trusted.

## What the model judges, and what it never judges

| Question | Who answers it | Why |
|---|---|---|
| Is every figure in the video in the file? | code: the figure check | a model can misread or invent a number; code can't. This stays as it is |
| Is a headline inside the Reels and Shorts safe zones, at the right size, and does the picture move enough? | code: look checks Q1 to Q5 (spec 024) | measured exactly, no judge needed |
| Does the player respect the reduced-motion setting? | code: a browser test with `prefers-reduced-motion: reduce` that checks the player shows still scenes and no animation frames (added in phase 1) | Q1 to Q5 don't test it, so it needs its own check |
| Did a frame change by even one pixel? | code: golden frames (#52) | exact, cheap, and tells the judge which frames to look at |
| Does the changed frame still look right: readable, nothing clipped or overlapping, true to its style? | **the vision-model judge** | this was the person's job |
| Is the new version better or worse than the old one overall? | the judge, pairwise (#47) | ranks versions; not used to pass one video |
| Is `v2` exactly what was staged? | code: the release gate | a yes or no on git history |

## Design

1. **Frames.** The golden-frame job (#52) renders, for the four sample shops, each scene type in each style at 9:16,
   1:1 and 16:9 at five moments: the first frame of the entry, 25%, 50% and 75% through it, and the last frame, plus
   the middle of each cut between scenes. Text that overlaps while it moves in is caught, not only the final frame.
   Only frames whose pixels changed go to the judge, so a pull request that doesn't touch the video costs nothing.
2. **Pages.** The same job takes screenshots of the home, studio and pricing pages at a phone width and a desktop
   width. A change to a page's pixels goes to the judge with the page rubric (nothing cut off or overlapping, text
   readable, buttons visible). A pull request that changes anything under `src/app/` or `src/components/` with no
   changed screenshot still gets a maintainer's look, because the screenshots may not cover what changed.
3. **Questions.** For each changed frame the judge gets two images, labelled A and B, and a fixed rubric: text
   readable, nothing clipped, nothing overlapping, contrast enough, style kept. It returns JSON: for each rubric item
   a yes or no for A and for B, and one overall result, `A better`, `B better`, `same` or `unsure`, with one
   sentence. It is not shown or asked about any number.
4. **Both orders.** Each pair is asked twice with A and B swapped, because judges favour one position
   ([Zheng et al., 2023](https://arxiv.org/abs/2306.05685)). The two results map to one outcome:

   | First order | Second order (swapped) | Outcome |
   |---|---|---|
   | base better | base better | **flagged** |
   | base better | same, or head better | **unsure** |
   | same | same | pass |
   | head better, or same | head better, or same, with no base better | pass |
   | unsure in either | any | **unsure** |

   Any rubric item that is yes for the base and no for the head, in either order, also flags the frame.
5. **Outcome.** The job posts one comment with the flagged and unsure frames side by side. No flags and no unsure
   frames: the look step passes with no person. Otherwise a maintainer looks at those frames only.
6. **Model.** Provider-neutral: `JUDGE_MODEL` and its API key come from repository secrets. Phase 2 picks the model
   by the calibration below, cheapest first.

## Calibration without 50 pairs picked by hand

Spec 028 asked for 50 pairs chosen by a person. We make the known answers instead:

- **Known bad:** the engine is rendered with one defect switched on at a time: headline pushed 40 px past the
  frame, text colour set to the background, two labels on top of each other, the style's font swapped. 10 defects
  × 4 shops = 40 pairs where the answer is "worse".
- **Known fine:** small changes that should pass, rendered with different pixels: a headline moved 4 px inside the
  safe zone, spacing changed by 2 px, a colour shifted within the style's palette, a label reworded to the same
  length. 10 changes × 4 shops = 40 pairs where the answer is "same" or "head better".
- **Identical:** the same commit rendered twice, 10 pairs, as a sanity check only (in use they never reach the judge).

The judge is trusted when, with the outcome rule above, it flags at least 38 of the 40 known-bad pairs (95%), flags
at most 2 of the 40 known-fine pairs (5%), marks at most 4 of the 80 as unsure (5%, since unsure also calls a
person), and flags none of the identical pairs. Until then the person keeps looking. The known pairs rerun each release in the nightly
factory, so a model that drifts is caught.

## Limits

- The API key never runs next to pull-request code. Two jobs:
  1. **render**, on `pull_request`: checks out the head, renders the frames and screenshots, and uploads only the
     PNGs as an artifact. It holds no key and no other secret, and its token is read-only.
  2. **judge**, on `workflow_run` after render finishes: its workflow file comes from the default branch, it never
     checks out or runs the pull request's code, downloads only the PNG artifact, checks each file is a PNG under
     2 MB, and holds the key. It posts the result as one comment.
  This also covers contributors' forks without any manual start.
- The star-and-fork rules stay as they are.
- The judge adds no required check until it passes calibration. If the key is missing the job is skipped and the
  person looks, as today.
- A person still makes the release decision into `v2` and the Fly deploy.

## Phases

1. Golden frames (#52), which the judge builds on.
2. `bench/judge.mjs` with the rubric, both orders and the 80 known pairs; record each candidate model's scores and
   cost per pull request in this spec.
3. The render and judge jobs on pull requests into `master`; spec 028's merge step 2 changes to "a maintainer looks
   only at frames and pages the judge flags or marks unsure, and at UI changes no screenshot covers".
4. The version ranking #47 asks for, as its own benchmark: the last frame of each scene for all 30 shops from two
   commits, judged in both orders by the same protocol spec 028 sets for engine experiments, reporting the share of
   pairs won with a 95% confidence interval. Run it on the commits before and after pull request 42, record the
   result in spec 024, then close #47.

## Acceptance checks

- A1 A pull request that changes no pixel sends nothing to the judge.
- A2 On the 80 known pairs the chosen model meets 95% and 5% in both orders.
- A3 A deliberate clipped headline in a test pull request is flagged; an unchanged one is not.
- A4 The judge's prompt contains no figure from the file, checked by a test.
- A5 The judge job's logs show it never checked out the pull request's code, and the render job has no secret.
- A6 A deliberate overlap during a headline's entry, with an unchanged last frame, is flagged.
- A7 The reduced-motion browser test fails when the player ignores the setting.

## Benchmark impact

No floor in `bench/baseline.json` moves. The calibration score and cost per pull request are added to
`BENCHMARKS.md` when phase 2 runs.
