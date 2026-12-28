# Plan: photoreal creative ads from data

Principle: the video model makes footage; our renderer draws every number, logo and line of text on
top. Generated pixels never carry a fact.

1. Audit the old notebooks: which run, their licences, and remove the tokens committed in them.
2. Baseline with an open image-to-video model (Wan 2.2 TI2V-5B, Apache 2.0) on a rented GPU, or a hosted API.
3. Data: product photos and ad clips we have the right to train on, with captions.
4. Fine-tune a LoRA for product shots; compare against the baseline on a fixed set of 20 briefs.
5. Pipeline: brief and data -> storyboard -> shots -> quality check -> compose with the data overlay.

Needed before step 2: a GPU budget and one real product with photos.
