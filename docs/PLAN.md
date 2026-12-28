# Ad studio plan

Goal: a client gives a product, photos and claims, and gets a brand video ad.

## Pipeline
brief -> storyboard -> keyframe per shot -> image-to-video -> voice-over, captions, music -> QA -> MP4

| Stage | Now | Next |
|---|---|---|
| Storyboard | template from the client's own claims | LLM drafts, client approves, claims checked against the brief |
| Keyframes | product photo | image model with a per-product LoRA |
| Motion | camera move over the photo (no model) | Wan 2.2 (Apache 2.0) on a rented GPU, or a hosted API |
| Voice | optional audio file | TTS per shot, timed to the cut |
| QA | none | reject shots where the product or label changes |

## Training
Fine-tune LoRAs on an existing base model; do not train a video model from scratch.
1. Dataset: 20-50 licensed photos per product, captioned.
2. Image LoRA first (cheap, controls product fidelity), video LoRA only if motion needs it.
3. Fixed evaluation briefs; compare each checkpoint for label accuracy and identity drift.

## Scale
API -> job queue -> GPU workers (one job per GPU) -> object storage. Track cost and seconds per finished ad.

## Order of work
1. One real product end to end on one generative backend, with measured cost per ad.
2. LoRA training for that product.
3. Queue, accounts, billing.
