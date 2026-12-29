"""Bar-top error of a generated chart against the layout it was made from. Assumes a plain background."""
import numpy as np


def bar_tops(image, boxes, threshold=28):
    """For each (left, top, right, base) box, find the first row where the bar differs from the gap beside it."""
    a = np.asarray(image.convert("RGB"), dtype=np.float32)
    ceiling = max(0, min(b[1] for b in boxes) - int(a.shape[0] * 0.12))
    tops = []
    for left, _, right, base in boxes:
        inset = (right - left) // 5
        bar = np.median(a[ceiling:base, left + inset:right - inset], axis=1)
        gap = np.median(a[ceiling:base, max(0, left - 14):left - 4], axis=1)
        hit = np.linalg.norm(bar - gap, axis=1) > threshold
        # first row that starts a run of 8 differing rows, so specks and glints are ignored
        run = np.convolve(hit, np.ones(8), "valid")
        found = np.flatnonzero(run == 8)
        tops.append(ceiling + int(found[0]) if found.size else base)
    return tops


def error(image, boxes):
    """Largest and mean top error, as a share of the tallest bar."""
    tallest = max(base - top for _, top, _, base in boxes)
    e = [abs(found - top) / tallest for found, (_, top, _, _) in zip(bar_tops(image, boxes), boxes)]
    return max(e), sum(e) / len(e)
