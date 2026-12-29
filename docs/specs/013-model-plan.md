# 013 Model plan: what we train, on what, and how we know it worked

**Status:** 2026-12-29. Nothing below has a result yet. The browser studio is the test bench for these models.

Code computes every figure. Models write the words and paint the look, and a program checks both.

| Track | Model | Data | Training | Passes when | Where | State |
|---|---|---|---|---|---|---|
| A. Story writer | Qwen2.5-1.5B + LoRA | scripts from a 7B teacher, kept only if every rule passes | SFT, then preference tuning | pass rate on three unseen business types beats the untrained model | Kaggle or Colab | queued |
| B. Chart look | FLUX.2 klein 4B + LoRA | Blender renders paired with flat charts | image-to-image LoRA | bar-top error under 3% and lower than untrained, then judged by eye | Kaggle | queued |
| C. Scene coder | open code model + LoRA | HTML scenes that render and pass the checkers | SFT, then reward tuning on checks passed | more scenes pass than untrained | Kaggle | checkers built; scene data and baseline next |
| D. Voice | Kokoro (in use) against Qwen3-TTS and Chatterbox | the same scripts | none at first | blind listening picks it | Colab | not started |

Order: A and B now. C starts now that its checkers run on the shipped scenes. D is a comparison, not training.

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
