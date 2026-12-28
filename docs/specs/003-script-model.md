# 003 Ad-script model

**Goal:** a small model that writes hook, takeaway and call to action from the computed facts.

**Approach:** LoRA on a small open instruct model, trained on a free Colab or Kaggle GPU (Hugging Face's
free tier offers inference on ZeroGPU, not training), weights pushed to the Hub, loaded in the browser.

**Data:** distilled from an open teacher (`Qwen2.5-7B-Instruct`) over briefs computed by the app's own engine,
filtered for invented numbers and unsupported claims. Human-written pairs remain the better source when we have them.

**Status:** notebook and briefs ready (`training/`); not yet run, so there are no results.

**Acceptance:** on 50 held-out briefs, zero invented figures (`numbersAreGrounded`), and people prefer
its hooks to the rule-based ones.
