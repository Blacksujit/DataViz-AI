# 013 Model plan: what we train, on what, and how we know it worked

**Status:** 2026-12-29. Nothing below has a result yet. The browser studio is the test bench for these models.

Code computes every figure. Models write the words and paint the look, and a program checks both.

| Track | Model | Data | Training | Passes when | Where | State |
|---|---|---|---|---|---|---|
| A. Story writer | Qwen2.5-1.5B + LoRA | scripts from a 7B teacher, kept only if every rule passes | SFT, then preference tuning | pass rate on three unseen business types beats the untrained model | Kaggle or Colab | queued |
| B. Chart look | FLUX.2 klein 4B + LoRA | Blender renders paired with flat charts | image-to-image LoRA | bar-top error under 3% and lower than untrained, then judged by eye | Kaggle | queued |
| C. Scene coder | open code model + LoRA | HTML scenes that render and pass the checkers | SFT, then reward tuning on checks passed | more scenes pass than untrained | Kaggle | needs the render checkers first |
| D. Voice | Kokoro (in use) against Qwen3-TTS and Chatterbox | the same scripts | none at first | blind listening picks it | Colab | not started |

Order: A and B now. C starts when its checkers run on the reference ad. D is a comparison, not training.

## What the tests do not measure yet
- Whether a passing script is *good*. Track A needs blind preference on pairs of scripts.
- Whether a rendered chart looks like an ad. Track B needs eyes on the image sheet.
