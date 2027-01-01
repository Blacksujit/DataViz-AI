# 013 Model plan: what we train, on what, and how we know it worked

**Status:** 2026-12-29. Track A has its first result. The browser studio is the test bench for these models.

Code computes every figure. Models write the words and paint the look, and a program checks both.

| Track | Model | Data | Training | Passes when | Where | State |
|---|---|---|---|---|---|---|
| A. Story writer | Qwen2.5-1.5B + LoRA | scripts from a 7B teacher, kept only if every rule passes | SFT, then preference tuning | pass rate on three unseen business types beats the untrained model | Kaggle or Colab | first round trained: 5% to 78.5% |
| B. Chart look | FLUX.2 klein 4B + LoRA | Blender renders paired with flat charts | image-to-image LoRA | bar-top error under 3% and lower than untrained, then judged by eye | Kaggle | first run crashed on a missing flag; fixed |
| C. Scene coder | open code model + LoRA | HTML scenes that render and pass the checkers | SFT, then reward tuning on checks passed | more scenes pass than untrained | Kaggle | checkers built; scene data and baseline next |
| D. Voice | Kokoro (in use) against Qwen3-TTS and Chatterbox | the same scripts | none at first | blind listening picks it | Colab | not started |

Order: A and B now. C starts now that its checkers run on the shipped scenes. D is a comparison, not training.

## Track A, first round (2026-12-29, `notebooks/training/train_story_writer.ipynb`, Kaggle T4)
200 test cases from business types not used in training. A script passes only if it breaks no rule.

| Model | Pass rate | Distinct opening lines |
|---|---|---|
| Qwen2.5-1.5B, untrained | 5.0% | 34% |
| Same, after LoRA on 437 examples | 78.5% | 22% |

- The 7B teacher wrote 3,000 scripts and only 437 (15%) passed. Its most frequent failures: peak month facts 1,869,
  a figure not in the data 1,183, length 999.
- Still failing after training: peak month facts 38, figure not in the data 7, leading product 3, false "repeats" claim 1.
- Opening lines became more alike. The next round needs more varied teacher data, then preference tuning.
- Passing means the script is correct. It does not yet mean people find it good.
- The adapter is in the output of Kaggle notebook `dataviz-story-writer-v2`, version 1.

## Track C baseline (2026-12-29, `notebooks/training/scene_baseline.ipynb`, Kaggle T4 x2, 1,109 s)
Qwen2.5-Coder-7B-Instruct, untrained, 16 programs: pass rate 0%, mean score 25.6%. The reference template passes.
10 crashed; the rest mostly missed figures, had no motion or drew bars off scale. This is the number to beat.

## Track C checkers (`src/engine/checks.js`)
A scene is canvas drawing code. It draws on a recorder, so no pixels are rendered and one scene scores in
milliseconds on a CPU. Rules: figures come from the data, text stays in frame, is large enough, has contrast and
does not overlap, no shape is hidden, bars are to scale, and something moves. The share of rules passed is the reward. Text width is
estimated, not measured from the font. This replaces HTML and GSAP in spec 010 as the first target for the model.
On its first run it found captions covering the month labels in the 1:1 video. Looking at the frames then showed a hidden part of the
share grid, which added the hidden-shape rule. Both are fixed.

## What the tests do not measure yet
- Whether a passing script is *good*. Track A needs blind preference on pairs of scripts.
- Whether a rendered chart looks like an ad. Track B needs eyes on the image sheet.
