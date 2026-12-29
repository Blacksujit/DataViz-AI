# 003 Ad-script model

**Goal:** a small model that writes hook, takeaway and call to action from the computed facts.

**Approach:** LoRA on a small open instruct model, trained on a free Colab or Kaggle GPU (Hugging Face's
free tier offers inference on ZeroGPU, not training), weights pushed to the Hub, loaded in the browser.

**Data:** distilled from an open teacher (`Qwen2.5-7B-Instruct`) over briefs computed by the app's own engine,
filtered for invented numbers and unsupported claims. Human-written pairs remain the better source when we have them.

**Correction (2026-12-29):** the numbers below overstate the model. The split was random: 48 of the 200
test briefs shared business, topic and headline with a training brief (24 had identical facts), and a
parser bug put placeholder labels or years-as-values into some briefs. Data is fixed; see
[006](006-model-system.md). Do not quote them; the clean rerun is below.

**Clean rerun (2026-12-29):** 1,295 training examples; 200 test briefs from three businesses never trained on.

| Model | Notebook check: passed |
|---|---|
| Teacher, 7B | 95.5% |
| 0.5B before training | 41.5% |
| 0.5B after LoRA | 100% |

`eval.py` on the tuned model, which is stricter: valid JSON 100%, grounded 100%, right label 98%, no banned
claim 100%, length 100%, all checks 98%. **Distinct hooks 24%:** the copy is repetitive ("Website tops
bookings!" recurs). The briefs are synthetic, and nobody has yet judged the copy against the template.

**Status:** trained once on a free Colab T4 (2026-12-29). 1,374 of 1,600 teacher samples passed the filter and were used.

| On 200 held-out briefs | Passed the check | Invented a number |
|---|---|---|
| Teacher, 7B | 87% | 9.5% |
| 0.5B before training | 13% | 35.5% |
| 0.5B after LoRA | 99.5% | 0.5% |

The check is automatic: valid JSON, no number that is not in the data, no banned claim, length limits.
It does not measure whether the copy is good. In five samples some lines read badly
("Peak was 2,025 in 3400."), and a number can be real yet misused. The briefs are synthetic.

The weights are in a private Hugging Face repo. The app does not use them.

**Next run: hook styles (plan, 2026-12-29).** Cause of the repetition: every example asks for the same kind of
hook, and greedy decoding picks the commonest one. Each brief now asks for one of four styles (statement,
question, number first, comparison), given to the teacher and the student alike; samples that ignore the
style are dropped. Same data split and test set. **Keep the new model if** distinct hooks exceed 60% and all
`eval.py` checks stay at 95% or more.

**Acceptance:** on held-out briefs, zero invented figures (`numbersAreGrounded`), and people prefer
its hooks to the rule-based ones.
