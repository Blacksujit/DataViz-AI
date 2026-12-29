"""Pack a render_pairs.py folder into the parquet layout the diffusers image-to-image LoRA trainer reads."""
import json, sys
from pathlib import Path

from datasets import Dataset, Image

source, out = Path(sys.argv[1]), Path(sys.argv[2])
rows = [json.loads(line) for line in open(source / "meta.jsonl")]
data = Dataset.from_dict({
    "image": [str(source / f"{r['seed']}-target.png") for r in rows],
    "cond_image": [str(source / f"{r['seed']}-control.png") for r in rows],
    "caption": [r["prompt"] for r in rows],
}).cast_column("image", Image()).cast_column("cond_image", Image())
out.mkdir(parents=True, exist_ok=True)
data.to_parquet(out / "train.parquet")
print(len(data), "pairs packed")
