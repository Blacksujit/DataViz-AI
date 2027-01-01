# Standard operating procedures

Short procedures we follow. Change this file when a step proves wrong.

## A new feature
1. Copy [the spec template](specs/000-template.md). Write the problem and the acceptance checks first.
2. Build the smallest version that passes them.
3. `npm test` and `npm run build`. Look at it at desktop and phone width.
4. Mark the spec shipped only after its checks have run.

## A wrong figure (highest priority)
1. Reproduce it with made-up rows. Never commit a customer's file.
2. Add the case to the tests and see it fail.
3. Add it to `bench/ledger.jsonl`.
4. Fix the code, rerun the tests and `npm run bench`, close the ledger entry.

## A training run
1. Write the data source, its licence, the held-out set and the pass threshold.
2. Score the untrained model first.
3. Run on a free GPU. Record the result in [NOTEBOOKS.md](NOTEBOOKS.md), including failures.
4. Use the new model only if it beats the old one on the held-out set.

## A release
Follow [RELEASING.md](RELEASING.md): merge into `master` (staging), check staging, then a release pull request from
`master` into `v2`, the Fly deploy, a smoke check and a tag. Never move `v2` by hand.
