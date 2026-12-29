"""Bar-top error of a generated chart against the layout it was made from.

A bar top is the first sharp step that runs across most of the bar's width. Soft shadows and gradients change too
slowly to count, so they do not move the measurement. Assumes nothing else with a hard edge sits above a bar.
"""
import numpy as np

SPAN = 6  # rows averaged on each side of a candidate edge


def bar_tops(image, boxes, threshold=14, coverage=0.7):
    """For each (left, top, right, base) box, the row of the bar's top edge, or `base` if there is none."""
    a = np.asarray(image.convert("RGB"), dtype=np.float32)
    ceiling = max(SPAN, min(b[1] for b in boxes) - int(a.shape[0] * 0.12))
    tops = []
    for left, _, right, base in boxes:
        inset = (right - left) // 6
        column = a[ceiling - SPAN:base, left + inset:right - inset]
        total = np.concatenate([np.zeros_like(column[:1]), column.cumsum(0)])
        window = (total[SPAN:] - total[:-SPAN]) / SPAN  # window[i] is the mean of rows i..i+SPAN-1
        step = np.linalg.norm(window[SPAN:] - window[:-SPAN], axis=2)  # [rows, columns]
        share = (step > threshold).mean(axis=1)
        found = np.flatnonzero(share >= coverage)
        if not found.size:
            tops.append(base)
            continue
        # the run of rows that see this edge peaks exactly on it
        first = found[0]
        strength = np.median(step[first:first + SPAN + 1], axis=1)
        tops.append(ceiling + int(first + strength.argmax()))
    return tops


def error(image, boxes):
    """Largest and mean top error, as a share of the tallest bar."""
    tallest = max(base - top for _, top, _, base in boxes)
    e = [abs(found - top) / tallest for found, (_, top, _, _) in zip(bar_tops(image, boxes), boxes)]
    return max(e), sum(e) / len(e)
