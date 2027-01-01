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

Every pull request runs all of these, and every push to `master` and `v2` runs all but the dependency review (direct
pushes are blocked by branch protection, so new dependencies arrive through pull requests):

| Check | Tool | Blocks a merge when |
|---|---|---|
| Static analysis of JavaScript and workflows | [CodeQL](https://codeql.github.com/) (security-extended queries) | it finds a warning or an error |
| Leaked keys, tokens and passwords | [Gitleaks](https://github.com/gitleaks/gitleaks) over the whole history | any secret is found |
| Known vulnerable packages | `npm audit` on what the site ships | a high or critical advisory applies |
| New dependencies | [Dependency Review](https://github.com/actions/dependency-review-action) | one has a moderate or worse advisory, or a licence not compatible with MIT (fonts under the SIL Open Font License are allowed) |
| Security practices | [OpenSSF Scorecard](https://github.com/ossf/scorecard), weekly | (reported as a score) |

Dependabot opens weekly pull requests for outdated packages, actions and the Docker base image. `CODEOWNERS` sends every
change to a maintainer, and the [release gate](docs/RELEASING.md) lets only reviewed, staged code reach production.

A check blocks a merge once branch protection requires it; [RELEASING](docs/RELEASING.md#settings-only-the-owner-can-change) lists the
checks to require.

The site itself is a static export with no server code and no cookies. Every page carries HSTS,
`X-Content-Type-Options`, `X-Frame-Options`, a `Referrer-Policy`, a `Permissions-Policy` that turns off the camera,
microphone, location and payment APIs, and a Content Security Policy that allows only this site, jsDelivr, Hugging Face
and the backdrop service. The policy is in report-only mode until the live studio shows no reports, and then it blocks. One piece of third-party code runs: when you
make a voice-over, the studio loads the Kokoro voice library (`kokoro-js`, pinned to 1.2.1) from the jsDelivr CDN, and
its model files from Hugging Face. The voice runs on your device; the narration text stays in the browser and is not
sent to either service, but both see that the files were requested. The sales file is never sent anywhere.
