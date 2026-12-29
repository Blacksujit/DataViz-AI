# 009 Benchmarks and roadmap

**Status:** active (2026-12-29). Track A runs today. Tracks B to D are defined and not yet run.

Rule: a metric and its ship threshold are written down before the model that has to pass it is trained.

## Tracks

| Track | Question | Set | Metric | Ship if | Status |
|---|---|---|---|---|---|
| A. Data reading | Are the figures read correctly? | `bench/data.jsonl` (40, dev), `bench/heldout.jsonl` (20) | exact match of every label and value; wrong charts counted apart from refusals | 0 wrong; held-out pass >= 90% | **run** |
| B. Data fidelity | Do generated marks keep the data? | 100 charts, fresh seeds | bar-top error (`training/fidelity.py`) | median <= 1%, worst <= 3% after the gate; pass rate >= 50% | first probe queued |
| C. Infographic quality | Is the whole image right? | [IGenBench](https://github.com/MisterBrookT/IGenBench) (600 cases, 5,259 yes/no checks) | Q-ACC (checks passed), I-ACC (images with every check passed) | report beside published baselines | not run: needs a vision-model judge |
| D. Preference and cost | Would people pick it? | 20 people, 30 blind pairs | share preferring it over the template; seconds per accepted image | >= 65%; <= 30 s on a T4 | not run |

## Track A results

| Set | Before fixes | After fixes | Wrong charts after |
|---|---|---|---|
| Dev (40) | 26 pass, 3 wrong | 37 pass | 0 |
| Held-out (20) | not measured | **11 pass** | 0 |

The dev number is optimistic because the parser was fixed against it. The held-out number is the honest one: most
failures are sentence forms and notations the rules do not cover, and each is refused, not charted wrongly.
The held-out set was run once. If anyone fixes code against it, it becomes a dev set and needs a replacement.

Next for Track A: a small model that extracts (label, value) pairs from free text, accepted only when every value
is found in the input. The rules stay as the first pass.

## Published reference points (Track C)

From the [IGenBench paper](https://arxiv.org/abs/2601.04498), judged by its authors, not by us:

| Model | Q-ACC | I-ACC |
|---|---|---|
| Nanobanana-Pro | 0.90 | 0.49 |
| Seedream-4.5 | 0.61 | 0.06 |
| GPT-Image-1.5 | 0.55 | 0.12 |
| Qwen-Image | 0.36 | 0.01 |
| Z-Image-Turbo | 0.35 | 0.00 |
| FLUX.1-dev | 0.10 | 0.00 |

Reading: in that test even the best closed model gets every check right on about half the images, and data
encoding is among the weakest areas. That is why our renderer, not the image model, owns the data.
Our system takes data where IGenBench gives a text prompt, so any comparison must say so.

## Training stages

```mermaid
flowchart TD
  P0[Stage 0: zero-shot probe] --> G0{Gate pass >= 50%?}
  G0 -- yes --> S3
  G0 -- no --> S1[Stage 1: flow-matching LoRA<br/>on paired chart renders]
  S1 --> G1{Track B passes?}
  G1 -- no --> S2[Stage 2: reward fine-tuning<br/>with a data-fidelity reward]
  S2 --> G2{Track B passes?}
  G2 -- no --> STOP[Keep the template renderer<br/>and generate backgrounds only]
  G1 -- yes --> S3[Stage 3: generate, verify, repair]
  G2 -- yes --> S3
  S3 --> S4[Stage 4: mask-driven motion,<br/>then video for backgrounds]
```

| Stage | Method | Based on | Cost limit |
|---|---|---|---|
| 0 | FLUX.2 klein 4B edits a flat chart | the model as released | 1 Kaggle session |
| 1 | LoRA, velocity regression on (flat chart, path-traced render) pairs; 2,000 train, 200 test | standard flow matching | 1 week of free GPU (30 h) |
| 2 | Backpropagate a soft, differentiable bar-top error through the 4 sampling steps | [reward fine-tuning on flow models](https://arxiv.org/abs/2606.11075), [PRECISE](https://arxiv.org/abs/2605.23522) | 1 week |
| 3 | Gate each image; re-sample or inpaint only the marks that failed | [InfoAgent](https://arxiv.org/abs/2609.39380), [Stride](https://arxiv.org/abs/2610.13502) | none beyond inference |
| 4 | Reveal by mask; image-to-video only behind the data layer | [spec 004](004-video-shots.md) | later |

Stage 2 is the idea we want to test: chart geometry is known exactly, so it can be a training reward instead of only
a filter. It is a hypothesis. We have not checked that it is new and we have no result for it.

## Run

```bash
npm run bench          # Track A, dev and held-out
```
