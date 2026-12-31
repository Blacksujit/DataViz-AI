"""Check DESIGN.md and export its motion tokens as W3C DTCG 2025.10 JSON.

Usage: python3 scripts/design-tokens.py [--write]
"""
import json, re, sys, pathlib
import yaml

ROOT = pathlib.Path(__file__).resolve().parent.parent
text = (ROOT / "DESIGN.md").read_text()
front = yaml.safe_load(text.split("---")[1])

errors = []
flat = {}
for group in ("colors", "typography", "rounded", "spacing", "motion"):
    for k, v in front.get(group, {}).items():
        flat[f"{group}.{k}"] = v
for name, comp in front.get("components", {}).items():
    for prop, val in comp.items():
        for ref in re.findall(r"\{([^}]+)\}", str(val)):
            if ref not in flat:
                errors.append(f"components.{name}.{prop}: unknown reference {{{ref}}}")

def ms(s):
    m = re.fullmatch(r"(\d+(?:\.\d+)?)ms", s)
    if not m:
        raise ValueError(s)
    return {"value": float(m.group(1)) if "." in m.group(1) else int(m.group(1)), "unit": "ms"}

def bezier(s):
    nums = [float(x) for x in re.fullmatch(r"cubic-bezier\(([^)]*)\)", s).group(1).split(",")]
    assert len(nums) == 4 and 0 <= nums[0] <= 1 and 0 <= nums[2] <= 1, s
    return nums

out = {"$schema": "https://www.designtokens.org/schemas/2025.10/format.json", "motion": {"$type": "transition"}}
reduced = {"$type": "transition"}
for k, v in front["motion"].items():
    try:
        out["motion"][k] = {"$value": {"duration": ms(v["duration"]), "delay": ms(v["delay"]), "timingFunction": bezier(v["timingFunction"])}}
        reduced[k] = {"$value": {"duration": {"value": min(ms(v["duration"])["value"], 100), "unit": "ms"}, "delay": {"value": 0, "unit": "ms"}, "timingFunction": [0, 0, 1, 1]},
                      "$description": "prefers-reduced-motion: opacity only"}
    except Exception as e:
        errors.append(f"motion.{k}: {e}")
out["motion-reduced"] = reduced

if errors:
    print("\n".join(errors)); sys.exit(1)
print(f"ok: {len(flat)} tokens, {len(front['components'])} components, {len(front['motion'])} motion tokens")
if "--write" in sys.argv:
    (ROOT / "tokens" / "motion.tokens.json").write_text(json.dumps(out, indent=2) + "\n")
    print("wrote tokens/motion.tokens.json")
