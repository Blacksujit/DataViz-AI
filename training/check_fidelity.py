"""Does the gate accept correct charts and reject wrong ones? Run on a folder made by render_pairs.py."""
import json, sys
from pathlib import Path

from PIL import Image
from fidelity import error

folder = Path(sys.argv[1])
rows = [json.loads(line) for line in open(folder / "meta.jsonl")]
accepted = rejected = wrong_cases = 0
for row in rows:
    image, boxes = Image.open(folder / f"{row['seed']}-target.png"), row["boxes"]
    worst, _ = error(image, boxes)
    accepted += worst <= 0.03
    print(row["seed"], row["style"], "correct chart:", round(worst, 4))
    tallest = max(b - t for _, t, _, b in boxes)
    for i in range(len(boxes)):
        for delta in (-0.06, 0.06):  # one bar claims to be 6% of the chart taller or shorter than drawn
            lie = [list(b) for b in boxes]
            lie[i][1] += int(delta * tallest)
            if lie[i][1] >= lie[i][3]:
                continue
            wrong_cases += 1
            rejected += error(image, lie)[0] > 0.03
print(f"correct charts accepted {accepted}/{len(rows)}; wrong charts rejected {rejected}/{wrong_cases}")
