# 008 Data-locked generative infographics

**Status:** plan (2026-12-29), narrowed on 2027-01-01. Spec 024 ruled that no image model draws a chart mark, label
or figure, so only the text-free plate part of this spec goes ahead, as milestone M5 of
[spec 025](025-enterprise-roadmap.md). The redraw-and-gate design below is kept as a record, not a plan.

**Goal:** infographic ads that look art-directed (materials, light, scene, product) while every bar, figure
and label stays exact. An image model alone cannot promise the second part, so it never owns the data.

## Architecture

```mermaid
flowchart LR
  D[CSV or sentence] --> E[Data engine<br/>facts and layout]
  E --> C[Control image<br/>flat chart] & M[Mark masks]
  C --> G[Image edit model<br/>FLUX.2 klein 4B]
  U[Style words and<br/>product photo] --> G
  G --> Q{Fidelity gate<br/>marks match masks?}
  M --> Q
  Q -- no --> G
  Q -- yes --> K[Compose exact text,<br/>figures and product]
  K --> A[Animate by mask<br/>and export]
```

| Part | Choice | Why |
|---|---|---|
| Base model | [FLUX.2 klein 4B](https://huggingface.co/black-forest-labs/FLUX.2-klein-4B) | Apache 2.0, edits from reference images, 4 steps, about 13 GB |
| Text and figures | Drawn by our renderer | Exact by construction |
| Product | The client's own pixels | Never redrawn |
| Motion | Mask-driven reveal of the generated marks | Exact at every frame; video models come later, for backgrounds only |
| Compute | Kaggle T4 x2 (inference and LoRA); Hugging Face ZeroGPU (demo inference) | Free |

"Fusing models" here means a pipeline of specialists (copy model, image model, voice model), not merged weights.

## Data (only if Phase 0 says to train)

Pairs of (flat chart, path-traced 3D render of the same numbers), made with Blender's Python module. Geometry
comes from the data, so the targets are exact and we own them. Plan: 2,000 training and 200 test pairs across
chart types and materials, with test data values and two material styles never seen in training.

## Training

LoRA on the edit model's transformer: rank 16, 4-bit base, cached text and latent encodings, checkpoints to a
private Hub repo so a run can resume across sessions.

## Evaluation, fixed before training

| Measure | How | Ship if |
|---|---|---|
| Data fidelity | Bar-top error as a share of the tallest bar (`training/fidelity.py`) | median <= 1%, worst <= 3% after the gate |
| Gate pass rate | Share of seeds accepted | >= 50% |
| Look | 20 people pick blind between template, zero-shot and tuned | tuned wins >= 65% |
| Time and cost | Seconds per accepted image on a T4 | <= 30 s |

The fidelity measure assumes a plain background behind the chart. Busy scenes need the background and marks
generated in two passes.

## Phases

0. **Probe:** zero-shot editing of 8 control charts, 4 styles (`notebooks/training/probe_klein.ipynb`). If the gate already
   passes often enough, no LoRA is needed for data fidelity.
1. Synthetic render pairs, then LoRA, then evaluation against Phase 0.
2. Serve on a ZeroGPU Space and wire into the studio behind the gate.
3. Image-to-video for background motion.

## Progress (2026-12-29)

- `training/render_pairs.py` renders the pairs. On 7 test renders the bar tops sit on the flat chart's rows.
- The first gate compared each bar with the gap beside it, and soft shadows made it report 30 to 45% error on correct
  renders. It now looks for the first sharp step across the bar. `training/check_fidelity.py` on 7 renders: 7 of 7
  accepted, 50 of 50 charts with one bar wrong by 6% rejected. Not yet tested on model outputs.
- `notebooks/training/train_stage1.ipynb` renders, trains and evaluates. It has not been run.

- First probe run on a T4 (2026-12-30) ran out of GPU memory at 768x1024, before a full result. The probe now runs at
  576x768 with the chart scaled to match. The shipped size is not decided by this.

## Phase 0 result (2026-12-30)

32 zero-shot edits (8 charts, 4 styles) at 576x768 on a T4. No training.

| Measure | Result | Gate |
|---|---|---|
| Gate pass rate (worst bar within 3%) | 24 of 32 (75%): glass 7/8, metal 7/8, clay 7/8, juice 3/8 | met (>= 50%) |
| Fidelity of accepted images | median 1.07% (median over images of the mean bar error); per-bar median not recorded | just over 1% on this measure |
| Time per image | 84.5 s median, with model CPU offload | not met (<= 30 s) |
| Look | not tested | open |

By eye on the contact sheet, the bar count and order of heights are right in all 32 and the materials are real restyles,
not copies (clay stays close to flat colour). The check measures bar tops only, not width or position. The juice failures
are probably the glass rim above the liquid being read as the bar top; not verified.

Decision: solid materials need no LoRA for data fidelity. Speed is the open problem.

## Prior work

Chart-conditioned diffusion is an active area: [ChArtist](https://arxiv.org/abs/2603.14209),
[pictorial chart alignment](https://arxiv.org/abs/2606.06498), [ArtChart](https://arxiv.org/abs/2607.16060).
We claim no novelty. ChArtist's project page links no code or weights.
