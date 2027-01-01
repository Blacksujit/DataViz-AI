# Security

DataViz AI reads sales files in the browser and has no upload endpoint. Protecting that promise, and the rule that no
wrong figure can reach a video, is what this policy is about.

## Supported versions

| Branch | What it is | Security fixes |
|---|---|---|
| `v2` | production, [dataviz.sujit.top](https://dataviz.sujit.top) | yes, as a hotfix (see [RELEASING](docs/RELEASING.md)) |
| `master` | staging | yes |
| anything older | | no |

## Reporting a vulnerability

Please don't open a public issue. Use **Security > Report a vulnerability** on GitHub, or email
nirmalsujit981@gmail.com with the steps to reproduce. You'll get a reply within three working days, and a fix or a plan
within fourteen. We credit reporters in the release notes unless you'd rather we didn't.

In scope: a way for a user's file or figures to leave their device; a wrong figure getting past `src/engine/checks.js`;
script injection through a file, a brand kit or a URL; anything in the build or release workflows that lets unreviewed
code reach production.

## How the code is protected

Every pull request and every push to `master` and `v2` runs:

| Check | Tool | Blocks a merge when |
|---|---|---|
| Static analysis of JavaScript and workflows | [CodeQL](https://codeql.github.com/) (security-extended queries) | it finds a security problem |
| Leaked keys, tokens and passwords | [Gitleaks](https://github.com/gitleaks/gitleaks) over the whole history | any secret is found |
| Known vulnerable packages | `npm audit` on what the site ships | a high or critical advisory applies |
| New dependencies | [Dependency Review](https://github.com/actions/dependency-review-action) | one has a moderate or worse advisory, or a licence not compatible with MIT |
| Security practices | [OpenSSF Scorecard](https://github.com/ossf/scorecard), weekly | (reported as a score) |

Dependabot opens weekly pull requests for outdated packages, actions and the Docker base image. `CODEOWNERS` sends every
change to a maintainer, and the [release gate](docs/RELEASING.md) lets only reviewed, staged code reach production.

The site itself: it is a static export with no server code, no cookies and no third-party scripts; the voice model and
fonts are served from the same origin.
