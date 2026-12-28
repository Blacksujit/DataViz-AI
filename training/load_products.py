"""Loads and cleans real product listings from Amazon Berkeley Objects (ABO).

Licence: CC BY 4.0 (https://amazon-berkeley-objects.s3.amazonaws.com/index.html).
Credit: data and images (c) Amazon.com. Trademarks in the listings stay with their owners.

Usage (Colab; downloads 83 MB):  python load_products.py --out data/products
       python load_products.py --selftest
"""
import argparse, gzip, hashlib, html, json, pathlib, re, tarfile, urllib.request

URL = "https://amazon-berkeley-objects.s3.amazonaws.com/archives/abo-listings.tar"
BANNED = re.compile(r"\b(best|guaranteed?|number one|no\.? ?1|cure[sd]?|heals?|clinically|fda|lifetime warranty)\b|#1|https?://|www\.", re.I)

def english(field):
    return [x["value"] for x in field or [] if str(x.get("language_tag", "")).startswith("en") and isinstance(x.get("value"), str)]

def clean(text):
    text = html.unescape(re.sub(r"<[^>]+>", " ", text))
    text = re.sub(r"[^\x20-\x7e\u00a0-\u024f\u2010-\u2027\u20a0-\u20bf]", " ", text)  # emoji, control chars
    return " ".join(text.split())

def record(raw):
    """One clean product, or None."""
    title = english(raw.get("item_name"))
    bullets = [clean(b) for b in english(raw.get("bullet_point"))]
    bullets = list(dict.fromkeys(b for b in bullets if 20 <= len(b) <= 200 and not BANNED.search(b)))
    kind = (raw.get("product_type") or [{}])[0].get("value")
    image = raw.get("main_image_id")
    if not (title and kind and image and len(bullets) >= 2):
        return None
    title = clean(title[0])
    if not 10 <= len(title) <= 160 or BANNED.search(title):
        return None
    brand = (english(raw.get("brand")) or [""])[0].strip()
    return {"id": raw["item_id"], "title": title, "brand": brand, "type": kind, "bullets": bullets[:5], "image_id": image}

def split_of(rec):
    """By brand, so no brand is in both splits."""
    key = (rec["brand"] or rec["id"]).lower()
    return "test" if int(hashlib.sha1(key.encode()).hexdigest(), 16) % 10 == 0 else "train"

def build(raws):
    seen, out = set(), []
    for raw in raws:
        rec = record(raw)
        if not rec:
            continue
        key = re.sub(r"\W+", "", rec["title"].lower())
        if key in seen or rec["id"] in seen:
            continue
        seen.update((key, rec["id"]))
        out.append({**rec, "split": split_of(rec)})
    return out

def cap_types(rows, limit=3000):
    """Keeps at most `limit` products of one type, so one category cannot dominate. Same pick every run."""
    kept, count = [], {}
    for rec in sorted(rows, key=lambda r: hashlib.sha1(r["id"].encode()).hexdigest()):
        count[rec["type"]] = count.get(rec["type"], 0) + 1
        if count[rec["type"]] <= limit:
            kept.append(rec)
    return kept

def read_tar(path):
    with tarfile.open(path) as tar:
        for member in tar:
            if member.name.endswith(".json.gz"):
                with gzip.open(tar.extractfile(member), "rt", encoding="utf-8") as f:
                    for line in f:
                        yield json.loads(line)

def selftest():
    en = lambda v: {"language_tag": "en_IN", "value": v}
    good = {"item_id": "A1", "item_name": [en("Steel water bottle 1 litre")], "brand": [en("Acme")],
            "product_type": [{"value": "BOTTLE"}], "main_image_id": "x",
            "bullet_point": [en("Keeps drinks cold for a full working day"), en("Fits a standard car cup holder &amp; bag"), en("The best bottle, guaranteed to please you")]}
    other = {**good, "item_id": "A2", "item_name": [en("Steel water bottle 750 ml")]}
    rows = build([good, good, other, {**good, "item_id": "A3", "bullet_point": []}])
    assert [r["id"] for r in rows] == ["A1", "A2"]
    assert len(rows[0]["bullets"]) == 2 and "&" in rows[0]["bullets"][1]
    assert rows[0]["split"] == rows[1]["split"]
    assert len(cap_types(rows, 1)) == 1
    print("ok")

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="data/products")
    ap.add_argument("--selftest", action="store_true")
    args = ap.parse_args()
    if args.selftest:
        selftest()
    else:
        out = pathlib.Path(args.out)
        out.mkdir(parents=True, exist_ok=True)
        tar = out / "abo-listings.tar"
        if not tar.exists():
            urllib.request.urlretrieve(URL, tar)
        clean_rows = build(read_tar(tar))
        rows = cap_types(clean_rows)
        for split in ("train", "test"):
            (out / f"{split}.jsonl").write_text("".join(json.dumps(r) + "\n" for r in rows if r["split"] == split), encoding="utf-8")
        types = {}
        for r in rows:
            types[r["type"]] = types.get(r["type"], 0) + 1
        summary = {"source": URL, "licence": "CC BY 4.0", "credit": "Amazon.com", "clean_before_cap": len(clean_rows), "products": len(rows),
                   "train": sum(r["split"] == "train" for r in rows), "test": sum(r["split"] == "test" for r in rows),
                   "top_types": dict(sorted(types.items(), key=lambda kv: -kv[1])[:20])}
        (out / "manifest.json").write_text(json.dumps(summary, indent=1))
        print(json.dumps(summary, indent=1))
