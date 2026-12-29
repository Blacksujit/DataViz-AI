"""Facts and checks for the story writer: the same facts the studio computes, and the rules a script must pass."""
import json, random, re

MONTHS = "January February March April May June July August September October November December".split()
# business -> things it sells. The last three are never trained on.
BUSINESSES = {
    "toy shop": ["Classic Cars", "Planes", "Trains"], "bakery": ["Cakes", "Sourdough", "Croissants"],
    "garden centre": ["Seeds", "Pots", "Saplings"], "bike store": ["Road bikes", "Helmets", "Kids bikes"],
    "bookshop": ["Fiction", "Comics", "Textbooks"], "sweet shop": ["Gift boxes", "Ladoos", "Barfi"],
    "sportswear brand": ["Running shoes", "Jerseys", "Track pants"], "stationery supplier": ["Notebooks", "Pens", "Planners"],
    "home decor store": ["Lamps", "Curtains", "Candles"], "phone accessory shop": ["Cases", "Chargers", "Earphones"],
    "skincare brand": ["Sunscreen", "Moisturiser", "Face wash"], "pet store": ["Dog food", "Cat litter", "Toys"],
    "umbrella maker": ["Folding umbrellas", "Raincoats", "Ponchos"], "florist": ["Roses", "Bouquets", "Garlands"],
    "cafe": ["Cold coffee", "Sandwiches", "Tea"],
}
HELD_OUT = {"umbrella maker", "florist", "cafe"}
KEYS = ["hook", "peak", "leader", "action"]
LIMITS = {"hook": 18, "peak": 32, "leader": 22, "action": 16}
BANNED = re.compile(r"\b(guaranteed?|best|number one|majority|record.breaking|skyrocket\w*|explod\w*)\b|#1", re.I)


def figure(v):
    return f"{v / 1e6:.2f}M" if v >= 1e6 else f"{round(v / 1e3)}K" if v >= 1e4 else f"{v:,}"


def facts(seed):
    r = random.Random(seed)
    business = r.choice(list(BUSINESSES))
    peak = r.randrange(12)
    base = r.choice([900, 4_000, 25_000, 160_000, 700_000])
    months = [int(base * r.uniform(0.7, 1.2)) for _ in range(12)]
    months[peak] = int(base * r.uniform(1.8, 4.5))
    multiple = int(months[peak] / ((sum(months) - months[peak]) / 11) * 10) / 10
    return {"business": business, "year": r.randint(2023, 2026), "month": MONTHS[peak], "ready_by": MONTHS[peak - 1],
            "figure": figure(months[peak]), "multiple": multiple, "repeats": r.random() < 0.6,
            "leader": r.choice(BUSINESSES[business]), "share": r.randint(22, 64),
            "split": "test" if business in HELD_OUT else "train"}


numbers = lambda s: {n.replace(",", "") for n in re.findall(r"\d+(?:[.,]\d+)*", s)}


def failures(text, f):
    """Names of the rules a model's answer breaks. Empty means it can be shown to a customer."""
    try:
        d = json.loads(text[text.index("{"): text.rindex("}") + 1])
        lines = {k: d[k].strip() for k in KEYS}
    except Exception:
        return ["json"]
    out = []
    joined = " ".join(lines.values())
    allowed = numbers(f"{f['year']} {f['year'] - 1} {f['figure']} {f['multiple']} {f['share']}")
    if not numbers(joined) <= allowed: out.append("figure_not_in_data")
    if BANNED.search(joined): out.append("banned_claim")
    if any(not v or len(v.split()) > LIMITS[k] for k, v in lines.items()): out.append("length")
    if f["month"] not in lines["peak"] or f["figure"] not in lines["peak"]: out.append("peak_facts")
    if f["leader"].lower() not in lines["leader"].lower() or f"{f['share']}" not in lines["leader"]: out.append("leader_facts")
    if f["ready_by"] not in lines["action"]: out.append("action_month")
    if f["month"].lower() in lines["hook"].lower() or numbers(lines["hook"]): out.append("hook_gives_away")
    if not f["repeats"] and re.search(r"\b(every year|again|year before|both years|always)\b", joined, re.I): out.append("false_repeat")
    other = [m for m in MONTHS if m not in (f["month"], f["ready_by"]) and re.search(rf"\b{m}\b", joined) and m != "May"]
    if other: out.append("wrong_month")
    return out


def prompt(f):
    shown = {k: v for k, v in f.items() if k not in ("split",)}
    return ("Write the voice-over for a 25 second sales-year video for a small business. Facts:\n" + json.dumps(shown) +
            "\nReturn only JSON with keys hook, peak, leader, action. Spoken English, warm and concrete, like a person talking. "
            "hook: build curiosity, no numbers and do not name the month. peak: the month, the figure exactly as written, and what it means. "
            "leader: the leading product and its share percent. action: what to do, naming the ready_by month. "
            "Use no other numbers. Claim a repeat only if repeats is true. No hype words.")


if __name__ == "__main__":
    f = facts(1)
    good = {"hook": "Most months look alike. One does not.", "peak": f"In {f['month']}, you took {f['figure']}. That is the month to plan around.",
            "leader": f"{f['leader']} led the way, with {f['share']} percent of sales.", "action": f"Get ready by {f['ready_by']}."}
    assert failures(json.dumps(good), f) == [], failures(json.dumps(good), f)
    assert "figure_not_in_data" in failures(json.dumps({**good, "action": f"Grow 900% by {f['ready_by']}."}), f)
    assert failures("no", f) == ["json"]
    print("ok")
