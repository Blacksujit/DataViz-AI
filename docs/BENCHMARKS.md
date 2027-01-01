# Models and benchmarks

## Models

| Role | Model | State |
|---|---|---|
| Voice-over | [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) | in the app |
| AI backdrop | [Z-Image-Turbo](https://huggingface.co/Tongyi-MAI/Z-Image-Turbo) | in the app, for the shorter ads |
| Ad copy | LoRA on Qwen2.5-0.5B, trained by us | trained, not in the app |
| Infographic look | [FLUX.2 klein 4B](https://huggingface.co/black-forest-labs/FLUX.2-klein-4B) | probe written, not run |
| Backing tracks | [ACE-Step 1.5 turbo](https://github.com/ACE-Step/ACE-Step-1.5) | nine tracks generated, not in the app |

### Backing-track library

The [notebook](../notebooks/training/music_library.ipynb) ran on a free Kaggle T4 on 29 December 2026 and finished in under five
minutes. It made nine 30-second instrumentals, about 13 seconds each: three moods (club, bright, deep) at 96, 108 and
120 BPM, with an `index.json` tagging each one. They have not been listened to or wired into the mixer yet. That run
skipped ACE-Step's wavelet correction because a package was missing; the notebook now installs it, so the next run
may sound different.

### Ad-copy training

```mermaid
flowchart LR
  B[1,800 briefs<br/>from the app's engine] --> T[Teacher<br/>Qwen2.5-7B]
  T --> F{Grounding filter}
  F -- pass --> P[(Training pairs)]
  F -- fail --> X[Rejected]
  P --> L[LoRA on<br/>Qwen2.5-0.5B]
  L --> E[Evaluate on 200<br/>held-out briefs]
```

The [notebook](../notebooks/training/train_ad_script.ipynb) runs on a free T4. On 200 briefs from three unseen businesses, 97% of
outputs pass every check and 77% of hooks are distinct. The checks confirm that numbers come from the data, not that
they are used correctly: some lines still claim a change that never happened ([details](specs/003-script-model.md)).

## Benchmarks

Thresholds are fixed before training. Method and all tracks: [spec 009](specs/009-benchmarks-and-roadmap.md).

| Track | What it measures | Result | Target |
|---|---|---|---|
| Data reading, dev (40) | labels and values exactly right | 37 pass, 0 wrong charts | used for fixing |
| Sales-year story | facts, dates, script figures (unit tests) | pass | all pass |
| Data reading, held-out (20) | same, unseen inputs | **11 pass, 0 wrong charts** | >= 90% |
| Story model scripts that break no rule, unseen business types | 200 cases | 78.5% (untrained: 5.0%) | beat untrained |
| Data fidelity of generated bars | bar height against data | not run | median <= 1% |
| Scene programs, untrained Qwen2.5-Coder-7B (16) | checker pass rate | 0% (mean score 25.6%) | beat this |
| IGenBench Q-ACC / I-ACC | whole-infographic checks | not run | report |
| Blind preference, 20 people | generated against template | not run | >= 65% |
| Look, level Q ([spec 024](specs/024-look-quality.md)): safe zone, time to read, key size, crowding, motion | 7,626 scenes | all 100% (safe zone was 26.6% before the fix) | 100% |

```bash
npm run bench
```

### Where the look stands

![Last frame of each scene: our templates, ChatGPT and Gemini](images/scene-comparison.png)

The same facts and brief, last frame of each scene. This is a quality reference, not a like-for-like benchmark: our
row is code written with an AI assistant (Claude) and revised many times against the checker, while ChatGPT and Gemini
had one attempt each. Claude was not compared on the same one-attempt terms. Method and scores:
[spec 014](specs/014-benchmark.md). Next work on motion: [spec 016](specs/016-motion-design.md).

### Speed budget

Shop owners open the studio on mid-range phones over mobile data, so CI holds two numbers against
[`bench/speed.json`](../bench/speed.json) on every pull request and every night (issue 54):

| Number | Now | Fails when |
|---|---|---|
| Studio first load: its HTML and the 10 scripts and styles it names, gzipped, plus the 3 Latin web fonts they declare | 276.2 KB | it grows more than 10% |
| Sample file to first preview frame, median of 5 fresh loads in Chromium on CI | 982 ms | it grows more than 50% (warned past 10%) |

The 982 ms is the median of the first CI run of #128 (1285, 1016, 982, 968, 948 ms); the second run gave 931 ms. The
size comes from the build, so it never varies for the same code. The time runs on GitHub's shared machines, and two runs
can't show how much those vary, so the time fails only past 50% until a week of nightly numbers sets a tighter gate
(#129). Lower a number when a change makes
the studio faster. Raising one is the owner's decision, with the reason in the pull request.

## Research stages

| | Stage | Gate to pass | State |
|:--:|---|---|---|
| 0 | Four-step studio with narrated sales-year story, backdrops, exports ([001](specs/001-data-ad-studio.md), [002](specs/002-backdrops.md)) | tests and browser checks | done |
| 0 | Next.js interface with style picker, saved brand and data-composed music ([017](specs/017-next-and-mobile.md), [design](../DESIGN.md)) | tests and browser checks at desktop and phone widths | live |
| 1 | Zero-shot probe of FLUX.2 klein | gate pass >= 50% | not run |
| 2 | LoRA on paired chart renders, only if stage 1 fails | median bar error <= 1% | planned |
| 3 | Data fidelity as a training reward, only if stage 2 fails | same | hypothesis |
| 4 | Generate, verify, repair; wire into the studio | <= 30 s per accepted image | planned |
| 5 | Motion, then video backgrounds ([004](specs/004-video-shots.md)) | blind preference >= 65% | planned |

It does not generate photorealistic video today.

A hand-authored version of the same story, used as the quality bar, is in [examples/reference-ad](../examples/reference-ad).

