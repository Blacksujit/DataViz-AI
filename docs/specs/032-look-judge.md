# 032 A vision-model judge in place of the person who looks at each preview

**Status:** plan (2027-01-01). The owner asked (1 January) whether the person who looks at every preview before
staging could be replaced by a model acting as a judge. He is right for the look of a video, and this spec says how.
It keeps the two things a model must never decide: the figures, and the release gate.

## The problem

The merge definition in [spec 028](028-ml-factory.md#what-a-merge-looks-like) has one step that needs a person on
every pull request: "where a Vercel preview exists, a maintainer has looked at it". That step catches what the
automatic checks miss: a headline that is cut off, text on a background it can't be read on, a chart that looks
broken. It is also the slowest step, and with contributors arriving it will not scale. Spec 028's A8 also asks a
person to pick 50 pairs by hand before the pairwise judge (#47) can be trusted.

## What the model judges, and what it never judges

| Question | Who answers it | Why |
|---|---|---|
| Is every figure in the video in the file? | code: the figure check | a model can misread or invent a number; code can't. This stays as it is |
| Is a headline inside the Reels and Shorts safe zones, at the right size, with motion that respects reduced motion? | code: look checks Q1 to Q5 (spec 024) | measured exactly, no judge needed |
| Did a frame change by even one pixel? | code: golden frames (#52) | exact, cheap, and tells the judge which frames to look at |
| Does the changed frame still look right: readable, nothing clipped or overlapping, true to its style? | **the vision-model judge** | this was the person's job |
| Is the new version better or worse than the old one overall? | the judge, pairwise (#47) | ranks versions; not used to pass one video |
| Is `v2` exactly what was staged? | code: the release gate | a yes or no on git history |

## Design

1. **Frames.** The golden-frame job (#52) renders the last frame of each scene type in each style at 9:16, 1:1 and
   16:9, for the four sample shops, from the pull request's base and its head. Only frames whose pixels changed go
   to the judge, so a pull request that doesn't touch the look costs nothing.
2. **Questions.** For each changed frame the judge gets the base and head images and a fixed rubric: text readable,
   nothing clipped, nothing overlapping, contrast enough, style kept. It answers each with yes or no and one
   sentence. It is not shown or asked about any number.
3. **Both orders.** Each pair is asked twice with the images swapped, because judges favour one position
   ([Zheng et al., 2023](https://arxiv.org/abs/2306.05685)). A frame is flagged only if the head loses in both
   orders; if the two orders disagree, the frame is marked unsure.
4. **Outcome.** The job posts one comment with the flagged and unsure frames side by side. No flags and no unsure
   frames: the look step passes with no person. Otherwise a maintainer looks at those frames only.
5. **Model.** Provider-neutral: `JUDGE_MODEL` and its API key come from repository secrets. Phase 2 picks the model
   by the calibration below, cheapest first.

## Calibration without 50 pairs picked by hand

Spec 028 asked for 50 pairs chosen by a person. We make the known answers instead:

- **Known bad:** the engine is rendered with one defect switched on at a time: headline pushed 40 px past the
  frame, text colour set to the background, two labels on top of each other, the style's font swapped. 10 defects
  × 4 shops = 40 pairs where the answer is "worse".
- **Known same:** the same commit rendered twice. 40 pairs where the answer is "no change".

The judge is trusted when it flags at least 38 of the 40 known-bad pairs (95%) and at most 2 of the 40 known-same
pairs (5%), in both orders. Until then the person keeps looking. The known pairs rerun each release in the nightly
factory, so a model that drifts is caught.

## Limits

- Forks don't get repository secrets, so on a contributor's pull request the judge runs only when a maintainer
  starts it (a `workflow_dispatch` on the pull request's head). The star-and-fork rules stay as they are.
- The judge adds no required check until it passes calibration. If the key is missing the job is skipped and the
  person looks, as today.
- A person still makes the release decision into `v2` and the Fly deploy.

## Phases

1. Golden frames (#52), which the judge builds on.
2. `bench/judge.mjs` with the rubric, both orders and the 80 known pairs; record each candidate model's scores and
   cost per pull request in this spec.
3. The `look-judge` job on pull requests into `master`; spec 028's merge step 2 changes to "a maintainer looks only
   at frames the judge flags or marks unsure". Close #47 with the pairwise ranking.

## Acceptance checks

- A1 A pull request that changes no pixel sends nothing to the judge.
- A2 On the 80 known pairs the chosen model meets 95% and 5% in both orders.
- A3 A deliberate clipped headline in a test pull request is flagged; an unchanged one is not.
- A4 The judge's prompt contains no figure from the file, checked by a test.

## Benchmark impact

No floor in `bench/baseline.json` moves. The calibration score and cost per pull request are added to
`BENCHMARKS.md` when phase 2 runs.
