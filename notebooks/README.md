# Notebooks

Every notebook in the project lives here. Shared Python code does not: it goes in a module that the notebooks import
or download, so a fix lands in one place.

| Folder | What is in it | Runs on |
|---|---|---|
| `training/` | The current model work: story writer, ad copy, distillation, scene coder baseline, music library, probes | Kaggle or Colab GPUs; each clones the repo and works from `training/` |
| `research-2024/` | The original buildathon experiments, kept for the model work ([audit](../docs/NOTEBOOK_AUDIT.md)) | not re-run |
| `research-2024/from-main-branch/` | The copies recorded from the old `main` branch | not re-run |

## Naming

- lower case with underscores, saying what the notebook does: `train_story_writer.ipynb`, `probe_klein.ipynb`
- `train_` trains a model, `probe_` tests a model without training, `*_baseline` measures a starting point
- no dates, versions or "new", "final" or "second" in new names; git keeps the history

## Where code goes

| Code | Folder |
|---|---|
| the product: parsing, stories, rendering, checks | `src/engine/` |
| training data, evaluation and fidelity scripts the notebooks call | `training/` |
| benchmarks | `bench/` |
| build and CI scripts | `scripts/` |
| the retired Flask prototype's shared helpers | `legacy/app/utils/` |
