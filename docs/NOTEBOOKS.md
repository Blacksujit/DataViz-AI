# Notebook runs

Recorded from the run logs on 29 December 2026. The notebooks are in [notebooks/training/](../notebooks/training/); the scripts they call are in [training/](../training/).

## Story writer, `train_story_writer.ipynb`
[Public Kaggle run](https://www.kaggle.com/code/sujitnirmal/dataviz-story-writer-v2) (Apache 2.0).

Kaggle, T4 x2, 1 h 21 m. The teacher model kept 437 of 3,000 attempts after the rules. Share of scripts passing every
rule: untrained **5.0%**, after LoRA **78.5%**. Share of distinct hooks fell from 34% to 22%, so it writes correctly
more often and repeats itself more. Target is 95%.

## Ad copy, `train_ad_script.ipynb`
Colab, T4. On 200 held-out briefs, 97% of outputs pass every check and 77% of hooks are distinct.

## Scene coder baseline, `scene_baseline.ipynb`
[Public Kaggle run](https://www.kaggle.com/code/sujitnirmal/dataviz-scene-coder-baseline) (Apache 2.0).

Kaggle, T4 x2, about 18 minutes. Qwen2.5-Coder-7B-Instruct, untrained: 16 programs, pass rate **0**, mean score 0.26.
Most crashed; the rest drew figures that were not in the data, missed facts or did not move.

## Music library, `music_library.ipynb`
[Public Kaggle run](https://www.kaggle.com/code/sujitnirmal/notebookf350d98489) (Apache 2.0).

Kaggle, T4 x2, under 5 minutes. ACE-Step 1.5 turbo made nine tracks. Not yet listened to or wired in.

## Not run
`probe_klein.ipynb` and `train_stage1.ipynb` are written and have not been run.
