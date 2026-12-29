"""Writes index.html from data.json. Every figure in the ad is computed here, none is typed."""
import json
d = json.load(open("data.json"))
a, b = d["2003"], d["2004"]
others = lambda y: (sum(y) - y[10]) / 11
times = b[10] / others(b)
assert a[10] == max(a) and b[10] == max(b) and min(a[10] / others(a), times) > 3
lines = d["lineSales"]
top = max(lines, key=lines.get)
share = round(100 * lines[top] / sum(lines.values()))
m = lambda k: f"{k / 1000:.2f}M"
big = max(a + b)
H = 700
bars = "".join(f'<div class="col{" nov" if i == 10 else ""}">'
               f'<b style="height:{v / big * H:.1f}px"></b><i style="height:{a[i] / big * H:.1f}px"></i><span>{"JFMAMJJASOND"[i]}</span></div>' for i, v in enumerate(b))
cells = "".join(f'<i class="{"on" if i < share else ""}"></i>' for i in range(100))
months = "".join(f'<i class="{"nov" if i == 10 else ""}">{n}</i>' for i, n in enumerate("JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC".split()))
t = json.load(open("timing.json"))
caps = "".join(f'<div class="cap" data-at="{c["at"]}" data-until="{c["end"] + 0.1:.2f}"><span>{c["text"]}</span></div>'
               for s in t["scenes"] for c in s["chunks"])
page = open("template.tpl").read()
for key, value in {"MONTHS": months, "BARS": bars, "CELLS": cells, "NOV": m(b[10]), "NOV_PREV": m(a[10]), "NOV_RAW": str(b[10]),
                   "TIMES": f"{times:.1f}", "SHARE": str(share), "TOP": top, "OCT": str(b[9]), "SEP": str(b[8]), "SOURCE": d["source"], "CAPTIONS": caps, "TIMING": json.dumps(t), "DURATION": str(t["duration"])}.items():
    page = page.replace("{{" + key + "}}", value)
assert "{{" not in page
open("index.html", "w").write(page)
print(m(b[10]), m(a[10]), f"{times:.1f}x", share, top)
