# 006 Model system: data, architecture, training, evaluation

## Architecture

```mermaid
flowchart LR
  D[CSV or sentence] --> S[Story engine<br/>computes every figure]
  S --> C[Copy model<br/>Qwen2.5-0.5B + LoRA]
  C --> G{Grounding gate}
  G -- fail --> T[Template copy]
  G -- pass --> R[Renderer]
  T --> R
  P[Product photos] --> I[Image model<br/>Z-Image + product LoRA]
  I --> V[Image-to-video<br/>Wan 2.2 or LTX]
  V --> Q{Product check}
  Q --> R
  R --> M[MP4 and infographic]
```

Models write words and pixels. Figures, logos and on-screen text are always drawn by the renderer.

## Data

| Set | Source and loading | Rights | State |
|---|---|---|---|
| Copy briefs | `make_briefs.mjs` (synthetic), read from GitHub raw | Ours | 1,545 train, 255 test from 3 unseen businesses |
| Copy targets | Qwen2.5-7B teacher, filtered | Apache 2.0 model | Regenerated each run |
| Product photos | Client uploads | Client's | None yet |
| Real product listings | [Amazon Berkeley Objects](https://amazon-berkeley-objects.s3.amazonaws.com/index.html) via `load_products.py` (83 MB listings) | CC BY 4.0, credit Amazon.com; trademarks stay with owners | Loader written; runs where S3 is reachable |
| Product photos at scale | ABO catalog images, by `image_id` | CC BY 4.0 | Next, after the listings |
| Real numeric series | [OWID CO2 data](https://github.com/owid/co2-data) | CC BY 4.0 for OWID's work; third-party columns keep their own terms | Used to test the parser only: 1,543 series passed |

Not on Kaggle yet. No human-written copy and no real customer data: the largest gap.

**Product cleaning** (`load_products.py`): English only, HTML and emoji removed, health and ranking claims and
links dropped, at least two usable bullets, duplicate titles removed, split by brand so none is in both splits, at most 3,000 per product type (phone cases were 63% before the cap).

**Not used:** scraped shop or ad pages (their images and copy belong to their owners), and gated sets such as
AdImageNet (needs terms accepted by the account owner).

**Cleaning gate** (`check_data.py`, must pass before training): no duplicate briefs, no business in both
splits, no placeholder labels, no years charted as values.

## Training procedure

| Stage | Copy model | Image model |
|---|---|---|
| Pre-training | None: start from open weights | None: start from open weights |
| Fine-tuning | LoRA r=16, 4 epochs, batch 4 x 4 accumulation | DreamBooth LoRA, `train_brand_lora.sh` |
| Post-training | Next: preference tuning (DPO) on human-picked pairs | Next: rejection sampling with the product check |
| Loop | Transformers `Trainer` | diffusers + Accelerate |

DPO needs a few hundred human choices; the studio's hook variants can collect them.

## Evaluation

| Part | Metric | Tool | Ship when |
|---|---|---|---|
| Copy | JSON, grounded, right label, banned claims, length, distinct hooks | `eval.py` | all checks >= 98% on unseen businesses |
| Copy | Blind preference against the template baseline | 3 people, 50 briefs | preferred in > 60% |
| Image | Product similarity to the photos (DINO features) | to build | threshold set on real photos |
| Image | Text and logo legibility (OCR) | to build | no generated text kept |
| Video | Temporal and fidelity dimensions of [VBench-2.0](https://arxiv.org/abs/2503.21755) | to adopt | beats the untuned model |

The template copy is built from the computed figures, so it cannot invent one. A model is only worth
shipping if people prefer it.

## Related work

- [AdSpark](https://arxiv.org/abs/2610.10047): ad-video benchmark; scores product consistency across shots
  and fine-tunes LTX-2 with LoRA. Model for our image and video checks.
- [EVFGen](https://arxiv.org/abs/2612.10496): reinforcement-learning rewards for product identity and text stability.
- [AdProducer](https://arxiv.org/abs/2611.31466): an agent verifies facts and plans shots around a frozen video model.

Neural style transfer restyles an existing picture; it does not produce new photoreal product scenes, so it
is not on this path.

## Order of work

1. Done: varied hook styles raised distinct hooks from 24% to 77%, with all checks at 97% ([003](003-script-model.md)). Next: catch numbers that are real but misused.
2. Collect preference pairs; DPO; blind test against the template.
3. Product LoRA with one real product; build the similarity and OCR checks first.
4. Image-to-video from approved stills.
