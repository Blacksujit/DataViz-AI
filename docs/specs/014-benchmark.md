# 014 Benchmark: what "better than the models in the market" means here

**Status:** 2026-12-29. The test set and the checks run. No model has been scored yet.

We do not try to beat video generators at realistic footage. We compete on data videos, where a wrong figure makes the
video unusable.

## Test set
`bench/briefs.json`: 100 sales years from three business types never used in training, in 9:16, 1:1 and 16:9, four
scenes each (1,200 scenes). `node bench/run.mjs <program>` scores a drawing program. The shipped templates score 1.0.

## Level 1: code models, scored automatically
Same prompt, 16 programs per model, mean pass rate (`training/scene_baseline.ipynb`).

| Model | Pass rate | Best program |
|---|---|---|
| Shipped templates (written by hand) | 1.00 | |
| Qwen2.5-Coder-7B, untrained | not run | |
| Ours, after training | not run | |

## Level 2: video generators, scored by people
Same briefs, 10 of them, run through current video tools. Read off each video: is every figure right, are the bars to
scale, can a figure be corrected without regenerating. Then a blind choice between two videos by at least 20 people.
Needs accounts on those tools, so it has not started.

## The claim we may make
"Top" only for what was measured, naming the models, the briefs and the date. The automatic checks say a video is
correct and readable, not that it is beautiful. Beauty comes from the blind choice.
