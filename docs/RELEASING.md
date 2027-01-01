# Releasing: preview, staging, production

Every change reaches users in three steps, each with its own check. Nothing goes to production that has not run on
staging first.

| Environment | Branch | Where | Deploys | Who can open it |
|---|---|---|---|---|
| Preview | any pull request | CI: the production Docker image, built and served inside the `docker` job, plus the browser tests (`e2e`) | on every push | anyone, in the checks and their artifacts |
| Staging | `master` | the same CI jobs on `master` | on every merge to `master` | anyone, in the checks and their artifacts |
| Production | `v2` | https://dataviz.sujit.top (Fly.io) | by a maintainer, after a release pull request | everyone |

Fly.io serves production. Staging is the exact image Fly runs, built from `master` and checked in CI, so no step
waits on a second host. Vercel also builds `master`, and only `master` (`vercel.json`: `git.deploymentEnabled` is
false for every other branch), as a second copy of staging behind Vercel's sign-in. It is never a gate: a Vercel
failure or its free daily build limit doesn't hold a merge, a release or the staging check. Branch and pull-request
builds stay off because they used up that limit on 1 January.

```mermaid
flowchart LR
  B[feature branch] -->|pull request| P[Preview]
  P -->|CI green, review findings fixed| M[master = Staging]
  M -->|staging checked| R[release pull request master to v2]
  R -->|CI green| V[v2]
  V -->|deploy on Fly| L[Production]
  H[hotfix/ branch] -->|pull request| V
  V -.->|merge back| M
```

## 1. Pull request into `master` (to staging)

A pull request merges only when all of these hold:

1. **CI is green.** The `test` job runs `npm test` (unit tests, the 30-shop variety benchmark and the look benchmark
   in spec 024) and `npm run build`.
2. **Every review finding is dealt with.** Each comment from a reviewer (a person, Semgrep, CodeQL, Sourcery, CodeRabbit
   or Copilot) is either fixed in a new commit or answered on the pull request with the reason it is not being
   changed. A merge doesn't wait for a review app that is out of allowance (spec 033).
3. **Anything visible is covered by the browser tests**, which run in Chromium and WebKit against the built site; a
   change they don't cover, such as a phone-width layout, says in the pull request what was checked by hand.
4. **The description says what changed for a shop owner**, in the Before and After form of the template.

Merge with a merge commit, not a squash, so the release notes can list pull requests.

## 2. Staging check

After each merge, CI builds `master` into the production image, serves it, and runs the smoke check and the browser
tests against it. Before a release, a maintainer:

- checks that the `docker` and `e2e` jobs passed on the `master` commit being released;
- runs `npm run bench` and compares with `docs/BENCHMARKS.md`;
- notes the `master` commit that was checked. That commit, and no later one, is what gets released.

## 3. Release to production

1. Add what the release changes for users to `CHANGELOG.md` on `master` first, in plain words, under the day's date
   (newest day first; a day with several releases shares one list). It becomes the public page at `/changelog`. Then open a pull request from `master` into `v2` titled `Release YYYY-MM-DD`, listing the pull requests it carries, with
   the line `Staged: <commit>` naming the commit checked on staging. If `master` moved since, check staging again.
   The `release-gate` check (`.github/workflows/release-gate.yml`) refuses the pull request when that line does not
   match its head, when it comes from a fork, when `v2` holds a hotfix that `master` lacks, or when it comes from any
   branch other than `master` or `hotfix/`. It runs from `v2`'s own copy of the workflow, so a pull request cannot
   change its own gate, and it only fetches the branches and compares them with git; no code from the pull request
   runs. Any failed step fails the gate.
2. Merge once CI is green and the release's own review shows no open findings. Run `npm run bench:heldout` and record
   its numbers in the release description: the held-out set is measured here, once, and never gates a change.
3. Deploy `v2` on Fly (Deploy app, check the commit shown, Start Deploy).
4. Run `node scripts/smoke.mjs https://dataviz.sujit.top` and open the studio once.
5. Tag the release (`git tag vYYYY.MM.DD` on the `v2` commit) and publish release notes.

## Rolling back

On Fly, redeploy the previous release's commit (Deploy app shows the latest `v2` commit; revert the release pull
request on `v2` first, then deploy). Then fix forward on `master`.

## Hotfixes

For a production bug that cannot wait for the next release:

1. Branch `hotfix/<name>` from the current `v2` and open the pull request into `v2`. The gate refuses a hotfix that is
   not based on `v2`, or that carries a change from `master` that production doesn't have yet, whether as the same
   commit or as a cherry-pick (`git cherry`). Write the fix on the hotfix branch itself, with its line in
   `CHANGELOG.md`; the merge back into `master` in step 4 carries the line over.
2. Merge it once CI is green and its review shows no open findings, exactly as in section 1.
3. Deploy, smoke check and tag, as in release steps 3 to 5.
4. Merge `v2` back into `master` the same day. Until then the gate blocks the next release, so staging cannot fall
   behind production.

## Settings only the owner can change

GitHub branch protection is what makes this binding. On both `master` and `v2`:

- require a pull request before merging, so nobody pushes straight to either branch;
- require conversation resolution, so every review comment is resolved before the merge button works;
- require an up-to-date branch and these checks, and block force pushes: `test`, `e2e`, `docker`, `secrets`, `audit`,
  `dependencies`, `analyze (javascript-typescript)` and `analyze (actions)` (see [SECURITY](../SECURITY.md));
- require review from code owners (`.github/CODEOWNERS`);
- on `v2`, also require the `release-gate` check.

The release gate runs on `pull_request_target`, so the copy that runs is always the reviewed one on the default branch,
never the pull request's own. GitHub blocks that trigger on public repositories by default, so until the owner allows
it (Settings > Actions > General, the `pull_request_target` policy), the gate ends in "Startup failure" and the checks in
section 3 are done by hand.

Also turn on, under Settings > Code security: private vulnerability reporting, secret scanning with push protection,
and Dependabot alerts and security updates.

A required approving review needs a second maintainer, since GitHub does not let authors approve their own pull
requests; turn it on once there is one. Until then, conversation resolution only shows that a thread was closed, not
why, so the rule is held by writing it down: a thread is resolved only after a commit that fixes it or a reply that
says why not, and the release pull request's description lists the findings that were answered rather than fixed.
