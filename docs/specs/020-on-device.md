# 020 Smaller models on the phone

Status: plan, 2026-12-30. The first row of "Voice" is built. The distillation code is written and has not been run.

## Problem
The one large download is the voice (Kokoro-82M). Figures and, today, the script come from code, which downloads nothing.

## Voice
| Option | Download | Note |
|---|---|---|
| 8-bit Kokoro on the processor (phones) | 92 MB | Built. Speed on real phones not measured |
| Kitten TTS nano | about 25 MB | Apache 2.0, English. To compare by ear and speed |
| Kokoro in llama.cpp (GGUF) | about 270 MB | Larger than today, so not for size |
| Android's own voice, in a native app | 0 | Quality varies by phone |

Distilling our own voice model is not planned: small open voices already exist, and it needs far more data and GPU
time than we have.

## Script writer: distillation
Only worth shipping if it beats the code's own lines, because it adds a download.

1. **Teacher:** the tuned writer of spec 010, only if it passes its gate (95% of 200 held-out briefs).
2. **Data:** 20,000 briefs made by code. The teacher writes each; lines that fail `training/story_data.py` are dropped.
3. **Student:** SmolLM2-135M (Apache 2.0). SmolLM2-360M is 271 MB at 4-bit (Q4_K_M), over the 150 MB gate below, so the
   notebook does not train it. `distill.py` still accepts `--student 360M`.
4. **Training:** first on the teacher's kept lines. Add logit matching only if that falls short.
5. **Export:** GGUF, 4-bit and 8-bit, checked again after quantising.
6. **Run:** llama.cpp (wllama in the browser; the native library in an Android app).

Code: `training/distill.py` and `notebooks/training/train_distill.ipynb`. The run stops unless the saved held-out answers of
spec 010 pass at 95%. Unit-tested on 2026-12-30; no training run yet. The blind choice and the phone timing in the
gate are measured by people, not by the script.

## Gate, fixed before training
| Measure | Ship if |
|---|---|
| Grounding pass rate, 200 held-out briefs, after quantising | at least 95% |
| Blind choice against the code's lines, 20 people | student preferred in at least 60% |
| Download | at most 150 MB |
| Four lines on a mid-range Android phone | at most 20 s |

## Showing what the device can do
A `/device` page that reports the graphics chip, memory and cores the browser exposes, then times one voice line and
one second of video drawing. It needs real phones to be worth anything.
