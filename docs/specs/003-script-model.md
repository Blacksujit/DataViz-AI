# 003 Ad-script model

**Goal:** a small model that writes hook, takeaway and call to action from the computed facts.

**Approach:** LoRA on a small open instruct model, trained on a free Colab or Kaggle GPU (Hugging Face's
free tier offers inference on ZeroGPU, not training), weights pushed to the Hub, loaded in the browser.

**Data needed:** at least a few hundred (facts, human-written script) pairs we have the right to use.
Template-generated pairs are not acceptable: the model would only learn the templates.

**Acceptance:** on 50 held-out briefs, zero invented figures (`numbersAreGrounded`), and people prefer
its hooks to the rule-based ones.
