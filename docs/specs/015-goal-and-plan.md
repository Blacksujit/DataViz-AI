# 015 Goal, plan and learning loop

**Status:** 2026-12-29.

## Goal
A business uploads its own sales export and gets a short narrated video with every figure correct, or a clear message
saying what to fix. It never gets a wrong figure without warning. Among videos that are correct, ours should be the one
people pick. We do not try to beat video generators at realistic footage.

| Measure | Now | Target |
|---|---|---|
| Messy exports we wrote (22, `bench/stress.mjs`) | 22 pass, after fixing 9 failures | all pass |
| Unseen typed and table inputs (20, `bench/reading.mjs held-out`) | 11 right, 9 refused, 0 wrong | 18 right, 0 wrong |
| Real exports from real businesses (held out) | none collected | 30 files, 0 wrong |
| Story model scripts that pass every rule | 78.5% | 95% |
| Blind choice against frontier tools, 20 people | not run | 65% |

The 22 files were fixed against, so they show those nine faults are gone, not how often a new file will work.

## Order of work
Each step has a gate. No GPU is used before the step that needs it has its data and its test.

1. **Files.** Collect 30 real exports, held out. Fix what fails. CPU only.
2. **Frontier baseline.** Give `bench/scene-prompt.txt` to the strongest coding models and score their code with
   `node bench/run.mjs`. Our open model is scored the same way. This says how far behind it is.
3. **Train only where it can pay off.** Train the scene coder only if an untrained open model gets some programs to run
   and part of the rules right. If it gets nothing right, change the model or give it smaller tasks first.
4. **Preference.** Blind choice between our videos and others.

## Learning loop
`bench/ledger.jsonl` holds every mistake, its fix and whether it is still open.

1. Find: tests, checkers, or a user who reports a wrong video.
2. Sort: **code fault** (fix the code and add the case to the tests), **data gap** (write new training examples that
   pass every rule), or **model limit** (try another model).
3. Train the next round on the new examples.
4. Accept the new model only if it beats the old one on the held-out set.

Two rules. Held-out cases never enter training, or the score stops meaning anything. A user's file is read in the
browser and is not uploaded, so nothing is learned from it unless the user chooses to send it.

The loop runs for files today. For the models, the failure counts are recorded but the next round is not yet built.

## Data
Nothing below has been downloaded. Licence decides use: the product is meant to be sold.

| Source | Use | Licence |
|---|---|---|
| [Iowa Liquor Sales](https://catalog.data.gov/dataset/iowa-liquor-sales) | real order lines for file tests and story facts | CC BY 4.0 on the yearly sets |
| [UCI Online Retail II](https://archive.ics.uci.edu/dataset/502/online+retail+ii) | real invoices with cancellations, about 1.07 million lines | CC BY 4.0 |
| [ChartGalaxy](https://huggingface.co/datasets/ChartGalaxy/ChartGalaxy) | infographic designs with their tables | CC BY-NC 4.0: study only, not for a sold product |
| [Olist e-commerce](https://scripts-and-tables.github.io/daa/data/) | order data | CC BY-NC-SA 4.0: not for a sold product |

Real sales data improves file handling and the facts in scripts. It does not teach design or motion, and we have no
data for those that we may use commercially.
