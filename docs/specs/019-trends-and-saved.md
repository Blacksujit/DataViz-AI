# 019 Trend stories, saved videos and offline use

Status: built 2026-12-30.

## Trend stories
For a dated export without a stand-out month, in this order:

| Story | Rule |
|---|---|
| Fall | last three whole months at least 10% below the three before |
| New best seller | a category that did not lead before now leads the last three months by 10% or more |
| Steady growth | last three months at least 15% above the first three, and 70% of months beat the one before |

A first or last month with only part of its days is left out, because half a month looks like a collapse.
Six unbroken months are the minimum. If a file is only a steady climb that ends in December, growth is told
instead of "December carried your year".

## Saved videos
The last eight exports, with their settings, in the browser's IndexedDB. A backdrop or product picture is not kept.

## Offline
The build writes `sw.js` with every built file. Pages load from the network first.

## Done when
- [x] `npm test` covers each story and the half month.
- [x] Export, reopen and delete work at desktop and phone widths.
- [x] The studio opens with the network off.
- [ ] Tried on real phones.
