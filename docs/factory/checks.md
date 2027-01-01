# The checks ledger (spec 028, station 9)

Every check the factory runs, the mistake it stops, and where it came from. The benchmarks run in CI's `test` job on every pull request since #124 and fail below their floors in `bench/baseline.json`; the nightly run repeats the functional checks (tests, benchmarks, build, browser tests), while Docker and the security checks run per pull request and CodeQL weekly. When a reviewer catches the same kind of
mistake twice and no check covers it, add a check here within the week: a test, a benchmark case, a lint rule or a
workflow step. File-reading mistakes also go in `bench/ledger.jsonl`, which `bench/stress.mjs` keeps up to date.

| Check | Stops | Runs | Added |
|---|---|---|---|
| `npm test` (unit tests) | engine and studio logic breaking | every PR, nightly | from the start |
| Figure check (`figureProblems`, `tests/grounding.test.js`) | a figure, sign or unit on screen or in the button that isn't in the file, and number words other than "one" and एक, which it can't tell from ordinary prose | every PR, nightly, and in the studio before any download | #104, #107 |
| File-reading benchmark (`bench/reading.mjs`, development set) | a sales file read with the wrong column, date or amount | every PR, nightly | spec 023 |
| Held-out file reading (`npm run bench:heldout`) | measures, never gates: how well changes generalise | once per release, recorded in the release description | spec 028 review |
| Floor check (`scripts/check-baseline.mjs`, CODEOWNERS on `bench/baseline.json`) | a pull request lowering a benchmark floor to pass | every PR | release 126 review |
| Stress cases (`bench/stress.mjs`, `bench/ledger.jsonl`) | odd exports: totals rows, repeated headers, quantity-only files, two currencies | every PR (since #124), nightly, with the ledger kept in the run's artifact | 2026-12-29; in CI since #124 after it missed a crash |
| Story variety (`bench/run.mjs`) | two different shops getting the same video | every PR, nightly | spec 023 |
| Look benchmark Q1 to Q5 (`bench/quality.mjs`) | text under the Reels bars, too small, too brief, crowded, or a still picture | every PR, nightly | spec 024 |
| Real-browser tests (`tests/e2e`) | a broken sample, script editor or figure check in Chromium and WebKit, a broken export in Chromium (WebKit on Linux can't record a canvas; Safari export is #59), and any page or console error | every PR, nightly | #120, #122 |
| Speed budget (`scripts/speed.mjs`, `bench/speed.json`) | the studio's first load growing more than 10%, or the time from a sample file to the first preview frame more than 50% (warned past 10%; #129 tightens it) | every PR, nightly | #54 |
| Docker job | the production image failing to build or serve, missing security headers | every PR | #106, #119 |
| CodeQL, Gitleaks, `npm audit`, dependency review | unsafe code, leaked secrets, vulnerable or wrongly licensed packages | every PR | #109 |
| Release gate | unreviewed or unstaged code reaching production | release PRs into `v2` | #86, #107 |
| Smoke check | a deploy that doesn't serve the app or its headers | after every deploy | #86, #119 |
