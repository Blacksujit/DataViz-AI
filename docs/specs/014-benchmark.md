# 014 Benchmark: what "better than the models in the market" means here

**Status:** 2026-12-29. The test set and the checks run. No model has been scored yet.

We do not try to beat video generators at realistic footage. We compete on data videos, where a wrong figure makes the
video unusable.

## Test set
`bench/briefs.json`: 100 sales years from three business types never used in training, in 9:16, 1:1 and 16:9, four
scenes each (1,200 scenes). `node bench/run.mjs <program>` scores a drawing program. The shipped templates score 1.0.

## Level 1: code models, scored automatically
Same prompt, 16 programs per model, mean pass rate (`notebooks/training/scene_baseline.ipynb`).

| Model | Pass rate | Best program |
|---|---|---|
| Shipped templates (written by hand) | 1.00 | |
| Qwen2.5-Coder-7B, untrained (16 programs, Kaggle T4) | 0% | mean score 25.6%; 10 of 16 crashed outright |
| Ours, after training | not run | |

## Level 2: video generators, scored by people
Same briefs, 10 of them, run through current video tools. Read off each video: is every figure right, are the bars to
scale, can a figure be corrected without regenerating. Then a blind choice between two videos by at least 20 people.
Needs accounts on those tools, so it has not started.

## The claim we may make
"Top" only for what was measured, naming the models, the briefs and the date. The automatic checks say a video is
correct and readable, not that it is beautiful. Beauty comes from the blind choice.

## Frontier baseline, 29 December 2026
One attempt each, prompt `bench/scene-prompt.txt` sent as a single line, 1,200 scenes, `node bench/run.mjs bench/frontier/<name>.mjs`.

| Code by | Scenes passing | With K figures rounded as the checker expects |
|---|---|---|
| ChatGPT (Think, Go plan) | 90.7% | 99.8% |
| Gemini (Auto, free plan) | 88.5% | 97.3% |
| Our hand-written templates | 100% | 100% |
| Open model, untrained (Qwen2.5-Coder-7B), 16 programs | pass rate 0%, mean score 25.6% | |

Most failures are one convention: they write 16.7K where the checker wants 17K. The prompt did not say which.
The templates were written with an AI assistant (Claude) and revised against this checker, so their 100% is not a
one-attempt model result. The checker tests
figures and layout, not design or motion; see `bench/frontier/side-by-side.png` (last frame of each scene).
The saved code was copied from the chat pages with comments and line breaks condensed.
