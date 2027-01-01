# Releasing: preview, staging, production

Every change reaches users in three steps, each with its own check. Nothing goes to production that has not run on
staging first.

| Environment | Branch | Where | Deploys | Who can open it |
|---|---|---|---|---|
| Preview | any pull request | Vercel, one address per branch | on every push | the maintainers (Vercel sign-in) |
| Staging | `master` | https://dataviz-ai-git-master-black-shadows-projects.vercel.app | on every merge to `master` | the maintainers (Vercel sign-in) |
| Production | `v2` | https://dataviz.sujit.top (Fly.io) | by a maintainer, after a release pull request | everyone |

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
2. **Every review finding is dealt with.** Each comment from a reviewer (a person, Sourcery, CodeRabbit or Copilot)
   is either fixed in a new commit or answered on the pull request with the reason it is not being changed. Then the
   review runs again on the latest commit and shows no open findings.
3. **Anything visible was looked at on the preview**, at phone and desktop width, and the pull request says what was
   checked.
4. **The description says what changed for a shop owner**, in the Before and After form of the template.

Merge with a merge commit, not a squash, so the release notes can list pull requests.

## 2. Staging check

After each merge, Vercel builds `master`. Before a release, a maintainer:

- opens staging (signed in to Vercel) and plays one sample shop in each style and shape that the release touches, and
  opens the landing, studio and pricing pages; the smoke script cannot pass Vercel's sign-in, so this check is by hand;
- runs `npm run bench` and compares with `docs/BENCHMARKS.md`;
- notes the `master` commit that was checked. That commit, and no later one, is what gets released.

## 3. Release to production

1. Open a pull request from `master` into `v2` titled `Release YYYY-MM-DD`, listing the pull requests it carries, with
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
   commit or as a cherry-pick (`git cherry`). Write the fix on the hotfix branch itself.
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
