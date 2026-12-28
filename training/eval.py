"""Scores ad copy against briefs. Input: JSONL of {"brief": {...}, "output": "<model text>"}.
Usage: python eval.py predictions.jsonl   |   python eval.py --selftest"""
import json, re, sys

NUM = re.compile(r"\d+(?:[.,]\d+)*")
BANNED = re.compile(r"\b(double[ds]?|doubling|triple[ds]?|half|twice|majority|most popular|best|guaranteed?|number one|no\.? ?1)\b|#1", re.I)
nums = lambda s: {n.replace(",", "") for n in NUM.findall(s)}

def misattributed(text, brief):
    """'60 bagels' or 'bagels at 60' when 60 belongs to a different label."""
    facts = {}
    for part in brief["facts"].split("; "):
        label, value = part.rsplit(": ", 1)
        facts[label.lower()] = value.rstrip("%").replace(",", "")
    values = set(facts.values())
    for label, value in facts.items():
        name = re.escape(label)
        for m in re.finditer(rf"(\d[\d,.]*)%?\s+{name}|{name}\s+(?:at\s+|with\s+|:\s*)?(\d[\d,.]*)", text, re.I):
            said = (m[1] or m[2]).rstrip(".,").replace(",", "")
            if said != value and said in values:
                return True
    return False

def score(row):
    brief, text = row["brief"], row["output"]
    try:
        d = json.loads(text[text.index("{"): text.rindex("}") + 1])
        hook, insight, cta = (d[k].strip() for k in ("hook", "insight", "cta"))
    except Exception:
        return {"valid_json": False}, None
    joined = f"{hook} {insight} {cta}"
    return {
        "valid_json": True,
        "grounded": nums(joined) <= nums(brief["allowed"]),
        "right_label": not misattributed(joined, brief),
        "no_banned_claim": not BANNED.search(joined),
        "length_ok": all((hook, insight, cta)) and len(hook.split()) <= 8 and len(insight.split()) <= 14 and len(cta.split()) <= 4,
        "not_a_copy": hook.lower().rstrip("!.") != brief["headline"].lower(),
    }, hook.lower()

def report(rows):
    scored = [score(r) for r in rows]
    keys = ["valid_json", "grounded", "right_label", "no_banned_claim", "length_ok", "not_a_copy"]
    out = {k: round(sum(bool(s.get(k)) for s, _ in scored) / len(rows), 3) for k in keys}
    out["all_checks"] = round(sum(all(s.get(k) for k in keys[:-1]) for s, _ in scored) / len(rows), 3)
    hooks = [h for _, h in scored if h]
    out["distinct_hooks"] = round(len(set(hooks)) / len(hooks), 3) if hooks else 0
    return {"n": len(rows), **out}

def selftest():
    brief = {"facts": "Bagels: 60; Cakes: 40", "headline": "Bagels leads at 60", "allowed": "60 40"}
    row = lambda i: {"brief": brief, "output": json.dumps({"hook": "Bagels win", "insight": i, "cta": "Order now"})}
    assert report([row("60 Bagels vs 40 Cakes")])["all_checks"] == 1
    assert report([row("40 Bagels sold")])["right_label"] == 0
    assert report([row("99 sold")])["grounded"] == 0
    print("ok")

if __name__ == "__main__":
    if sys.argv[1:] == ["--selftest"]:
        selftest()
    else:
        print(json.dumps(report([json.loads(l) for l in open(sys.argv[1])]), indent=1))
