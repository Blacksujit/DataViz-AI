# Decisions

Architecture and process decisions, newest first. Each says what was decided, why, what was given up, and who
decided. The owner set the rule on 1 January 2027: ordinary technical decisions are made and recorded here while
work ships; anything that spends money, changes the licence or privacy promise, changes repository security policy,
books a launch, turns on data collection, or can't be undone waits for him.

| Date | Decision | Why | Given up | Decided by |
|---|---|---|---|---|
| 2027-01-01 | A browser test that passes on its retry no longer fails the run; it is listed in the job summary. The browser test job stops at 30 minutes | one flake was blocking every merge; GitHub's own numbers show retrying catches most flakes (docs/research/engineering-notes.md) | a real intermittent bug can pass once; it still shows in the summary | maintainer (agent), within the owner's "don't be too strict" rule |
| 2027-01-01 | A Google Sheet link is read in the browser from Google's CSV export; the page may now connect to docs.google.com and *.googleusercontent.com (where Google redirects the export) | issue 74: shops keep their sales in Sheets, and reading it in the page keeps the promise that no file reaches our servers | a private sheet can't be read; the message says how to share it by link. No Google sign-in is asked for | maintainer (agent) |
| 2027-01-01 | Browser installs in CI are capped at 5 minutes a try and tried up to 3 times (`scripts/install-browsers.sh`) | the apt step of Playwright's install hung twice today, holding merges until the job timed out | nothing; a real outage still fails after 3 tries | maintainer (agent) |
| 2027-01-01 | Vercel comes back for `master` only, as a second copy of staging that never gates anything; branch and pull-request builds stay off | the owner wants one Vercel deployment kept, as long as it never blocks shipping; building only `master` stays inside the free daily limit | a preview per branch | owner |
| 2027-01-01 | Fly.io is the only deployment; Vercel builds are off. Preview and staging are the production image built and served in CI | the owner's call: Vercel's free build limit ran out and its failed status showed on every pull request; CI runs the exact image Fly serves, with no sign-in | a clickable preview address per branch | owner |
| 2027-01-01 | Semgrep Community Edition runs on every pull request as an always-on reviewer; merges don't wait for a review app that is out of allowance | Sourcery's free monthly allowance ran out and CodeRabbit is rate-limited; Semgrep is free, needs no account and reads our own code | nothing paid; Semgrep's rules are narrower than an AI reviewer's | owner asked for more reviewers; tool choice by maintainer (agent) |
| 2027-01-01 | Merge priority: security and figure-check problems first and released the same day, then launch needs, then features and docs; style-only suggestions never hold a merge | ship faster without weakening what protects users (spec 033) | some style comments wait | owner |
| 2027-01-01 | Model judges replace a person on every item in two places: the look of a preview (spec 032) and intake of shared data (spec 031). Figures are never judged by a model | a person on every item doesn't scale; code already owns every number | a model can miss what a person sees; each judge must pass calibration first | owner |
| 2027-01-01 | All code and pull requests stay in one line of work rather than several in parallel | parallel work on one repository collides and slows merges | some parallelism | coordinator, agreed by maintainer (agent) |
| 2027-01-01 | Product Hunt launch on Saturday 9 January, live 12:01 AM Pacific | the owner's choice; leaves a week for the audience posts and the #145 fix | an earlier launch | owner |
