# 033 Lean repository automation for more contributors

**Status:** plan (2027-01-01). The owner asked (1 January) for free, open-source automation of the development
workflow, from assigning issues to security, so the project can take many more contributors without a person
handling each one, and without making the repository bulky.

The test for every tool: does it save real work once there are 20 or more contributors, more than the upkeep and
noise it adds? Each runs on GitHub Actions or GitHub itself, is free for a public repository, is configured as code
in `.github/`, and gets the least permissions it needs.

## Already in place

| Need | What does it |
|---|---|
| Code scanning | CodeQL (JavaScript and Actions) |
| Secrets in commits | Gitleaks on pushes to `master` and `v2` and on every pull request |
| Vulnerable packages | `npm audit` and GitHub's dependency review on pull requests |
| Package, action and image updates | Dependabot, weekly, minor and patch grouped |
| Supply-chain score | OpenSSF Scorecard, weekly |
| Tests, benchmarks, browser tests, Docker smoke | `ci.yml`, `smoke.yml` |
| Nightly health check that files and closes issues | the ML factory (`factory.yml`, spec 028) |
| `v2` is exactly what was staged | release gate (manual until pull_request_target is allowed) |
| Star, fork and a linked issue on each pull request | contribution-rules check |
| Reply to "can I work on this?" with the rules, and assign once met | contributor guide |
| Review routing | CODEOWNERS (owner on everything, required on `.github/`, the figure check and benchmark floors) |
| Consistent issues and pull requests | three issue forms that label themselves, a pull request template with Before and After |
| First review on every pull request | Sourcery and CodeRabbit (apps already on the repository) |

## Gaps, and what we add

| Gap at scale | Add | Saves | Upkeep |
|---|---|---|---|
| People claim an issue and vanish, so it sits assigned for weeks | **claim timeout**: a daily scheduled job. An assigned issue with no linked pull request and no comment from the assignee for 14 days gets a friendly reminder; at 21 days the assignee is removed with a note, and the issue is free again | a maintainer chasing every stale claim | one small workflow, `issues: write` only |
| A broken or unsafe workflow file only shows up when it fails (the rules check once never ran because of one `!`) | **actionlint** on every pull request that touches `.github/workflows/` | catching a dead workflow before merge | one CI job, read-only, pinned by digest |
| Reviewers can't tell at a glance what a pull request touches | **area labels** by path (`engine`, `site`, `docs`, `ci`, `bench`) with GitHub's own labeler | routing reviews and filtering the list | one config file; needs a setting, below |
| Security reports arrive as public issues | **private vulnerability reporting**, linked from SECURITY.md | a vulnerability being public before it's fixed | a toggle |
| A secret is pushed before Gitleaks sees it | **push protection** for secret scanning | a leaked key in history | a toggle |

## Left out on purpose

- **Closing stale issues automatically.** Our issues are roadmap work, not support tickets; closing them by age
  loses the roadmap. The claim timeout frees the issue instead.
- **Welcome bots and contributor lists** (All Contributors and the like): comments on every pull request add noise,
  and the credit is already in the README and release notes.
- **A second vulnerability scanner** (OSV-Scanner, Snyk, Trivy): audit, dependency review and Dependabot already read
  the same advisory database.
- **Auto-merge and merge queues:** off by the owner's setting; merges follow spec 028's merge definition.

## What needs the owner

These are settings or approvals the agent can't change:

1. **Settings → Actions → General:** allow workflows triggered by `pull_request_target`. The area labeler and the
   release gate need it to label or check pull requests from forks. Both check out no pull-request code.
2. **Settings → Code security:** turn on private vulnerability reporting and secret scanning push protection.
3. **Labels:** delete the two duplicates `good%20first%20issue` and `help%20wanted` (GitHub refuses the delete from
   the agent). Issues carrying them move to the right labels first.
4. **Settings → Branches:** require the `test`, `e2e`, `docker`, `contribution rules` and `actionlint` checks on
   `master`.

No tool here needs a new token or a third-party app.

## Phases

1. Claim timeout (`claim-timeout.yml`, `scripts/claim-timeout.mjs`) and actionlint (`workflow-lint.yml`); no settings
   needed. Shellcheck inside actionlint stays off until the existing scripts are cleaned up.
2. Area labels, once setting 1 is on.
3. SECURITY.md points to private reporting once setting 2 is on.

## Acceptance checks

- A1 An assigned issue with no pull request and no assignee comment for 14 days gets exactly one reminder; at 21
  days it is unassigned; an issue with a linked open pull request is never touched.
- A2 A pull request that adds a workflow with a syntax error fails the actionlint job.
- A3 No new workflow has more than `contents: read` plus the one write permission it needs.
- A4 The nightly factory stays green with all of these on.
