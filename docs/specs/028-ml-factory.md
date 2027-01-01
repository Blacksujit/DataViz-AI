# 028 The ML factory: ship better videos every day, never slop

**Status:** plan (2027-01-01). Phase 1 is being built; phases 2 and 3 wait on the decisions listed at the end.
Spec 025 says what gets built; spec 026 says why and how it scales; this spec says how every change, by a person, a
contributor or an agent, gets from an idea to production without lowering quality.

## What it is, in five lines

1. Work comes in as issues with acceptance checks, from people, from contributors and from the factory itself.
2. Agents and contributors build each one on its own branch, spec first.
3. Machines verify: every check and benchmark runs on every pull request and every night, against a frozen baseline.
4. A change merges only when it meets the merge definition below; production gets it through staging.
5. Every mistake a reviewer catches becomes a check, so the same mistake cannot come back.

The product rules do not bend for speed: **code computes every figure, the file stays on the user's device, and the
video serves a sales team's message.** The factory never weakens a check to make a change pass.

## Where the idea comes from (read 2027-01-01)

| Source | What it says | What we take |
|---|---|---|
| Lauren Tan, "All Code Is Slop (Except Mine)" ([transcript](https://sozai.app/transcript/all-code-is-slop-lauren-tan-spacexsi/)) | "If your inner coding loop produces slop, then automating that loop just produces more slop." Whenever you correct an agent, "think about how you can make that a deterministic check." Review has "shrunk into looking at verification artifacts." She puts reverts at about half a percent of merged PRs. | Fix the loop before automating it; every correction becomes a check; review evidence, not diffs. |
| Lauren Tan on running 30+ agents ([transcript](https://sozai.app/transcript/lauren-tan-30-ai-agents-ship-prs/)) | Verification is "the single most important skill"; verifier agents run the app for every PR; "sampling instead of blocking" for review after merge; when agents repeat a mistake, change the environment (skills, lints, types), not the one PR. | Verifier runs in CI and at night; post-merge sampling; fix the environment. |
| Andrej Karpathy, [autoresearch](https://github.com/karpathy/autoresearch) | The agent "modifies the code, trains for 5 minutes, checks if the result improved, keeps or discards, and repeats", against one fixed metric and a fixed time budget so runs compare. | The experiment loop for model and engine changes: one metric, fixed budget, keep or discard. |
| Arize, [eval-driven CI/CD](https://arize.com/blog/eval-driven-ci-cd.md) | Freeze the baseline so it isn't tuned to the eval set; fail CI on any blocking finding; repeat runs to average out variance; verify with an independent model. | Frozen baselines, repeated runs, judges that rank rather than decide alone. |

The widely shared list of [50 repositories](https://x.com/zodchiii/status/2138620015867777077) for a software factory
names tools we already use (Playwright, Gitleaks, the GitHub CLI, spec-first work) and many we do not need; it is a
catalogue, not a method, so nothing in this spec depends on it.

## Why "ML" factory

DataViz AI is a generative product: it writes scripts, chooses stories, lays out scenes, speaks, and will train a scene
coder (#82) and paint text-free backdrops (#83). Ordinary tests say whether code runs; they cannot say whether a video
got better. So the factory's verifier is built from **measurements of the output**: the stories found, the look of
every frame, the figures spoken, the sound, and, for models, a metric on a held-out set.

## Goals

| Goal | Measure | Today |
|---|---|---|
| G1 No wrong figure ever ships | grounding problems on all 30 benchmark shops in English and Hindi, and the 33 short stories in English, the only language their script has today (`tests/grounding.test.js`, every PR since #125) | 0 |
| G2 Every frame reads well | look benchmark Q1 to Q5 (spec 024), 7,626 scenes; Q6 captions (#53) next | 100% |
| G3 Every file reads right | file-reading benchmark and held-out set; every wrong file a user reports becomes a made-up reproduction of the same layout (never their data, as the wrong-file form asks) | see `docs/BENCHMARKS.md` |
| G4 Videos get better, not only pass | pairwise win rate of a new engine version over the last release (#47) | not measured yet |
| G5 Nothing breaks in production | reverts below 1% of merged pull requests; smoke and live check after every deploy | 0 reverts |
| G6 Fast | an issue with a passing pull request reaches production the same day | same day on 2027-01-01 |

## The stations

| Station | What happens | Already here | New in this spec |
|---|---|---|---|
| 1 Intake | issues with context, acceptance and files; ordered by the issue triage (dependencies, priority) | issue templates, 60+ labelled issues, triage | the nightly run files its own issues for regressions |
| 2 Spec | a spec or an issue with acceptance before code | `docs/specs/`, CONTRIBUTING | |
| 3 Build | agents and contributors on branches; star and fork first for contributors | CONTRIBUTING rules, Docker setup | |
| 4 Verify | every check on every pull request; the functional suite (tests, benchmarks, build, browser tests) again every night, and CodeQL weekly | tests, reading, variety and look benchmarks, figure check, real-browser tests, CodeQL, secrets, audit, dependency review | the functional suite every night on master, with logs kept; Docker and security checks stay per pull request |
| 5 Judge | ranks two versions when rules can't say which looks better; never merges on its own | | pairwise vision judge (#47), phase 3 |
| 6 Experiment | for a model or a tunable part of the engine: one metric, fixed budget, frozen baseline, keep or discard | | `npm run experiment`, phase 2 |
| 7 Merge | the merge definition below | review rules in RELEASING | written as one checklist |
| 8 Release | staging, then production, smoke and live check | RELEASING, smoke check | |
| 9 Learn | every recurring finding becomes a check; the ledger records it | `bench/ledger.jsonl` for file reading | one ledger for every kind of check, reviewed weekly |

## What a merge looks like

A pull request merges into `master` (staging) only when **all** of these hold on its current head:

1. It links the issue it closes, and does what the issue's acceptance (or its spec's) says, with a Before and After
   description as the [pull request template](../../.github/pull_request_template.md) asks.
2. Every required check is green: `test` (which runs `npm test` and `npm run bench` since #124), `e2e`, `docker`,
   `secrets`, `audit`, `dependencies`, and both CodeQL jobs; where a Vercel preview exists, a maintainer has looked at it.
3. No benchmark goes backwards: figure check 0 problems; look Q1 to Q5 at 100%; the 30 shops still give 30 different
   videos; file reading at or above the last release on both sets. A number may improve; none may fall.
4. Every review finding is fixed, or answered with a reason on its thread. A merge doesn't wait for a review app that
   is out of allowance; CodeQL, Semgrep and the maintainer's review always run (spec 033).
5. For a contributor: star and fork first, as CONTRIBUTING says.
6. For a model or engine experiment, also: it beats the frozen baseline on the **development** set (the 30 shops, the
   33 short stories and `bench/data.jsonl`) in each of three runs with fixed seeds 1, 2 and 3. The held-out set
   (`bench/heldout.jsonl`) is never used to choose between candidates: it is run once per release and recorded, so it
   keeps measuring how well changes generalise. Once the judge exists (phase 3), the new version must also win at least
   55% of a fixed protocol of pairs (30 shops × 3 shapes, last frame, order swapped on every second pair, 90 pairs),
   with the lower bound of the 95% Wilson interval above 50%. A judge result alone never merges anything.

Merges into `master` use a merge commit, as RELEASING says.

A release merges into `v2` (production) when its `Staged:` commit was checked on staging and the release gate passes.
After the merge and the deploy, the smoke check and a live check of the studio run; if either fails, the previous
release is redeployed (RELEASING, Rolling back) before anything else. Anything that can't be undone (a payment, a post,
a deleted file) is never done by the factory without the owner.

## Actions

**Phase 1 (now, no cost)**
- A1 Nightly factory run (`.github/workflows/factory.yml`): tests, every benchmark, the build and the browser tests on
  master each night, with the logs kept as an artifact and a summary. Runs never overlap (one concurrency group, queued
  in order), so a later run always has the last word on an issue.
- A2 A regression files its own issue, labelled `factory`, naming the check, the case and the last good commit; a later
  green night comments and closes it. No issue is filed twice for the same failure.
- A3 The merge definition above goes into CONTRIBUTING and the pull request template, so contributors and agents see
  the same bar.
- A4 `docs/factory/checks.md`: every check, what mistake it stops, and when it was added. A recurring review finding
  that has no check gets one within the week.

**Phase 2 (engine experiments, no cost)**
- A5 `npm run experiment -- <branch>`: runs the candidate and the last release on the development set, prints every
  metric side by side and says keep or discard by the merge definition. It never reads the held-out set.
- A6 Golden frames (#52) and the speed budget (#54) join the nightly run, so a look or speed regression is caught the
  night it lands. The speed budget is in (issue 54): size gated at 10%, time at 50% until a week of nightly numbers sets a tighter gate (#129).

**Phase 3 (models; needs the decisions below)**
- A7 The scene coder (#82) trains on Kaggle's free GPUs with our checks as the reward, in the autoresearch loop: fixed
  budget per run, val metric = the share of generated scenes that pass Q1 to Q5 and the figure check.
- A8 The pairwise judge (#47) ranks engine versions each release, calibrated first against 50 pairs picked by a person.

## What stays with the owner

- A vision model API key and its monthly budget for the judge (phase 3). The judge is optional: phases 1 and 2 need no
  paid service or new secret.
- A Kaggle account for the training runs (free tier).
- Branch protection: requiring the checks above, and code owner review (RELEASING).

## Acceptance checks

- Phase 1: the nightly run passes on master for a week; a deliberately broken benchmark on a test branch files one
  issue and closes it when fixed; CONTRIBUTING and the template carry the merge definition.
- Phase 2: an experiment on a real change prints keep or discard, and the numbers match a manual run.
- Phase 3: a trained scene coder beats the current engine on the development metric in three runs, or the spec records
  why not; its held-out number is then measured once, at the release, and recorded here.
