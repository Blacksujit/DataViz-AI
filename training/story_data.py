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


# The model writes these placeholders and code puts the facts in, so it never has to copy a figure or a month.
REQUIRED = {"hook": [], "peak": ["month", "figure"], "leader": ["leader", "share"], "action": ["ready_by"]}
OPTIONAL = {"year", "multiple"}
AMOUNTS = re.compile(r"\b(twice|double[sd]?|tripl\w*|half|halve[sd]?|dozens?|hundreds?|thousands?|millions?)\b", re.I)


def fill(line, f):
    """A template line with the facts put in."""
    return re.sub(r"\{(\w+)\}", lambda m: str(f.get(m[1], m[0])), line)


numbers = lambda s: {n.replace(",", "") for n in re.findall(r"\d+(?:[.,]\d+)*", s)}


def failures(text, f):
    """Names of the rules a model's answer breaks. Empty means it can be shown to a customer."""
    try:
        d = json.loads(text[text.index("{"): text.rindex("}") + 1])
        raw = {k: d[k].strip() for k in KEYS}
    except Exception:
        return ["json"]
    out = []
    bare = " ".join(raw.values())
    used = {k: re.findall(r"\{(\w+)\}", v) for k, v in raw.items()}
    if any(not set(REQUIRED[k]) <= set(used[k]) for k in KEYS): out.append("missing_slot")
    if used["hook"] or any(x not in OPTIONAL and x not in REQUIRED[k] for k in KEYS for x in used[k]): out.append("wrong_slot")
    if re.search(r"\d", bare) or AMOUNTS.search(bare): out.append("typed_amount")
    if any(m != "May" and re.search(rf"\b{m}\b", bare) for m in MONTHS): out.append("typed_month")
    lines = {k: fill(v, f) for k, v in raw.items()}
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


# One worked example. It passes every rule and claims no repeat, so it is safe to copy for any facts.
EXAMPLE = {"hook": "Most of your months look alike. One really does not.",
           "peak": "{month} was the big one. You took {figure}, so plan your year around it.",
           "leader": "{leader} led the way, bringing in {share} percent of sales.",
           "action": "Stock up and be ready by {ready_by}."}
# facts the model sees as placeholders: round 2 showed the values and then banned typing them
HIDDEN = ["year", "month", "ready_by", "figure", "multiple", "leader", "share"]


def prompt(f):
    shown = {"business": f["business"], "repeats": f["repeats"], **{k: "{%s}" % k for k in HIDDEN}}
    return ("Write the voice-over for a 25 second sales-year video for a small business. Facts:\n" + json.dumps(shown) +
            "\nReturn only JSON with keys hook, peak, leader, action. Spoken English, warm and concrete, like a person talking. "
            "Words in curly braces are placeholders that are filled in later: copy them exactly, braces included. "
            "Never type a number or a month name. "
            "hook: build curiosity, no placeholders. peak: must contain {month} and {figure}, and say what it means. "
            "leader: must contain {leader} and {share} percent. action: what to do, must contain {ready_by}. "
            "Word limits: " + ", ".join(f"{k} {v}" for k, v in LIMITS.items()) + ". "
            "Claim a repeat only if repeats is true. No hype words such as best, guaranteed, majority or skyrocket."
            "\nExample of the format (write your own words):\n" + json.dumps(EXAMPLE))


if __name__ == "__main__":
    f = facts(1)
    good = {"hook": "Most months look alike. One does not.", "peak": "In {month}, you took {figure}. That is the month to plan around.",
            "leader": "{leader} led the way, with {share} percent of sales.", "action": "Get ready by {ready_by}."}
    check = lambda **over: failures(json.dumps({**good, **over}), f)
    assert check() == [], check()
    assert "missing_slot" in check(peak="That was your month.")
    assert "wrong_slot" in check(hook="Then {month} arrived.") and "wrong_slot" in check(action="Get {bogus} by {ready_by}.")
    assert "typed_amount" in check(action="Grow 900% by {ready_by}.") and "typed_amount" in check(hook="Sales doubled.")
    assert "typed_month" in check(action="Order in June for {ready_by}.")
    assert failures("no", f) == ["json"]
    assert f["figure"] in fill(good["peak"], f) and f["month"] in fill(good["peak"], f)
    for seed in range(500):
        g = facts(seed)
        assert failures(json.dumps(EXAMPLE), g) == [], (seed, failures(json.dumps(EXAMPLE), g))
        head = prompt(g).split("Return only JSON")[0]
        assert not re.search(r"\d", head.split("Facts:")[1]) and g["month"] not in head
    print("ok")
