"""Turn a brand brief into a timed shot list. Deterministic, so claims are never invented."""
from dataclasses import dataclass, asdict

REQUIRED = ("brand", "product", "benefits", "cta", "images")


@dataclass
class Shot:
    role: str        # hook | benefit | cta
    seconds: float
    caption: str     # on screen
    voice: str       # narration
    image: str       # reference photo of the real product
    prompt: str      # for an image-to-video model


def build(brief: dict, seconds: float = 15.0) -> list[Shot]:
    missing = [k for k in REQUIRED if not brief.get(k)]
    if missing:
        raise ValueError(f"brief is missing: {', '.join(missing)}")
    benefits = brief["benefits"][:3]
    lines = [("hook", brief.get("hook") or f"Meet {brief['product']}")]
    lines += [("benefit", b) for b in benefits]
    lines.append(("cta", brief["cta"]))
    hook, cta = 0.18 * seconds, 0.22 * seconds
    middle = (seconds - hook - cta) / len(benefits)
    look = brief.get("style", "clean studio lighting, shallow depth of field")
    moves = ["slow push-in", "gentle orbit to the left", "slow pull-back", "rising tilt"]
    shots = []
    for i, (role, text) in enumerate(lines):
        length = {"hook": hook, "cta": cta}.get(role, middle)
        shots.append(Shot(
            role, round(length, 2), text,
            f"{text}. {brief['brand']}." if role == "cta" else f"{text}.",
            brief["images"][i % len(brief["images"])],
            f"{brief['product']}, {look}, {moves[i % len(moves)]}, product shape and label unchanged",
        ))
    return shots


def to_dicts(shots):
    return [asdict(s) for s in shots]
