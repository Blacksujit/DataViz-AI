# 005 Photoreal quality

**Problem:** motion graphics on a gradient do not compete with AI video ads.

**Principle:** do not train a base model. Take the best open one, fine-tune it on the client's product,
and draw every number, logo and line of text ourselves so footage never carries a fact.

## Tested on 2026-12-29 (free Hugging Face Spaces, one prompt each, a coffee ad)

| Model | Result |
|---|---|
| Z-Image-Turbo, still, 8 steps | Photoreal product shot, usable as generated |
| LTX-2.3 distilled, 3 s text-to-video | Photoreal footage; framing drifted to a top-down close-up, so it needs image-to-video from an approved still |

One prompt each is a smoke test, not a benchmark.

## Approaches

| | What | Needs | Gives |
|---|---|---|---|
| A. Compose (now) | Z-Image-Turbo still, or a clip from any video model, under our overlay | Free quota | Photoreal look today |
| B. Product LoRA | [train_brand_lora.sh](../../training/train_brand_lora.sh) on 15-30 product photos | A rented or notebook GPU; memory fit untested | The client's real product in new scenes |
| C. Animate the approved still | Image-to-video with Wan 2.2 TI2V-5B (Apache 2.0) or LTX (check revenue limit in its licence) | GPU time per clip | Controlled framing |
| D. Motion LoRA | Fine-tune C on licensed ad clips | A large GPU and a dataset we do not have | A house style |

Order: A, B, C. D only with paying users.

## Acceptance
- 20 fixed briefs, baseline against fine-tune, judged blind by 3 people
- Product stays recognisably the client's in at least 8 of 10 shots
- Cost and time per finished ad recorded
