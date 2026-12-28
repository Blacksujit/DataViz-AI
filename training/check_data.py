"""Data gate: run before training. Fails on duplicates, train/test leakage or broken briefs."""
import json, pathlib, re, sys

rows = [json.loads(l) for l in (pathlib.Path(__file__).parent / "data/briefs.jsonl").read_text().splitlines()]
train = [r for r in rows if r["split"] == "train"]
test = [r for r in rows if r["split"] == "test"]
ids = [(r["business"], r["facts"]) for r in rows]
problems = {
    "duplicate briefs": len(ids) - len(set(ids)),
    "businesses in both splits": len({r["business"] for r in train} & {r["business"] for r in test}),
    "placeholder labels": sum(bool(re.search(r"\bRow \d", r["facts"])) for r in rows),
    "years charted as values": sum(bool(re.search(r": 2,0[12]\d(;|$)", r["facts"])) and "period" in r["headline"].lower() for r in rows),
}
print(f"{len(train)} train, {len(test)} test", problems)
sys.exit(1 if any(problems.values()) or not test else 0)
