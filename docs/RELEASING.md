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

- opens staging and plays one sample shop in each style and shape that the release touches;
- runs `node scripts/smoke.mjs <staging address>` from a signed-in machine, or checks the same pages by hand;
- runs `npm run bench` and compares with `docs/BENCHMARKS.md`.

## 3. Release to production

1. Open a pull request from `master` into `v2` titled `Release YYYY-MM-DD`, listing the pull requests it carries.
   CI refuses any other branch into `v2` except `hotfix/` branches (`.github/workflows/release-gate.yml`).
2. Merge once CI is green and the release's own review shows no open findings.
3. Deploy `v2` on Fly (Deploy app, check the commit shown, Start Deploy).
4. Run `node scripts/smoke.mjs https://dataviz.sujit.top` and open the studio once.
5. Tag the release (`git tag vYYYY.MM.DD` on the `v2` commit) and publish release notes.

## Rolling back

On Fly, redeploy the previous release's commit (Deploy app shows the latest `v2` commit; revert the release pull
request on `v2` first, then deploy). Then fix forward on `master`.

## Hotfixes

For a production bug that cannot wait for the next release: branch `hotfix/<name>` from `v2`, open the pull request
into `v2`, follow steps 3 to 5, then merge `v2` back into `master` the same day so staging does not lose the fix.

## Settings only the owner can change

GitHub branch protection is what makes this binding. On both `master` and `v2`: require the `test` check, require
the branch to be up to date, and block force pushes; on `v2` also require the `release-gate` check.
