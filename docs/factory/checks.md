# The checks ledger (spec 028, station 9)

Every check the factory runs, the mistake it stops, and where it came from. When a reviewer catches the same kind of
mistake twice and no check covers it, add a check here within the week: a test, a benchmark case, a lint rule or a
workflow step. File-reading mistakes also go in `bench/ledger.jsonl`, which `bench/stress.mjs` keeps up to date.

| Check | Stops | Runs | Added |
|---|---|---|---|
| `npm test` (unit tests) | engine and studio logic breaking | every PR, nightly | from the start |
| Figure check (`figureProblems`, `tests/grounding.test.js`) | a figure, number word, sign or unit on screen or in the button that isn't in the file | every PR, nightly, and in the studio before any download | #104, #107 |
| File-reading benchmark (`bench/reading.mjs`, held-out set) | a sales file read with the wrong column, date or amount | every PR, nightly | spec 023 |
| Stress cases (`bench/stress.mjs`, `bench/ledger.jsonl`) | odd exports: totals rows, repeated headers, quantity-only files, two currencies | every PR, nightly | 2026-12-29; in CI since #124 after it missed a crash |
| Story variety (`bench/run.mjs`) | two different shops getting the same video | every PR, nightly | spec 023 |
| Look benchmark Q1 to Q5 (`bench/quality.mjs`) | text under the Reels bars, too small, too brief, crowded, or a still picture | every PR, nightly | spec 024 |
| Real-browser tests (`tests/e2e`) | a broken sample, script editor, figure check or export in Chromium and WebKit | every PR, nightly | #120, #122 |
| Docker job | the production image failing to build or serve, missing security headers | every PR | #106, #119 |
| CodeQL, Gitleaks, `npm audit`, dependency review | unsafe code, leaked secrets, vulnerable or wrongly licensed packages | every PR | #109 |
| Release gate | unreviewed or unstaged code reaching production | release PRs into `v2` | #86, #107 |
| Smoke check | a deploy that doesn't serve the app or its headers | after every deploy | #86, #119 |
