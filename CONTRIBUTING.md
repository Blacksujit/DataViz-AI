# Contributing to DataViz AI

Thanks for helping. DataViz AI turns a small shop's sales file into a short video, in the browser, with every figure
taken from the file. Fixes, new stories, new styles, sample shops, translations and files that are read wrongly are
all welcome.

## Find something to work on

- **[Good first issues](https://github.com/Blacksujit/DataViz-AI/issues?q=is%3Aopen+label%3A%22good+first+issue%22)**
  are small, well described and have a pointer to the file to change.
- **[Help wanted](https://github.com/Blacksujit/DataViz-AI/issues?q=is%3Aopen+label%3A%22help+wanted%22)** are larger.
## Rules for pull requests

These are strict, and a pull request that misses one is not merged:

1. **Star and fork the repository first.** Work on a branch in your fork and open the pull request from there.
   (Maintainers branch in this repository.)
2. **Link an issue.** Comment on it before you start, so two people don't build the same thing, and write
   `Closes #N` in the description.
3. **Pass every check:** tests, the build, Docker, CodeQL, secret scanning, `npm audit` and the dependency review.
4. **Answer every review finding,** with a commit that fixes it or a reply that says why not.
5. **No secrets, no copied code.** Never commit a key or a token. Only add code or assets whose licence is compatible
   with MIT, and say where they came from.

The **contribution rules** check on every pull request shows which of rules 1 and 2 is still missing. After you star
the repository, push or edit the description to run it again.

When you ask for an issue in a comment, an automatic reply lists what's still missing, and the issue is assigned to you
as soon as you've starred and forked and nobody else has it. Comment again after you star or fork to get it assigned.

A pull request is ready to merge when it meets the [merge definition](docs/specs/028-ml-factory.md#what-a-merge-looks-like):
linked issue done, every check green, **no benchmark going backwards**, every review finding fixed or answered, and
for contributors the star and fork. The same bar applies to maintainers and to agents.

- Comment on an issue before you start, so two people don't build the same thing.

## Set up

Pick one of three ways. Each gives you the studio at `http://localhost:3000` with hot reload.

### 1. Node on your machine (fastest)

Node 20.9 or newer; the repository pins 22 in `.nvmrc` (`nvm use` picks it up).

```bash
git clone https://github.com/Blacksujit/DataViz-AI.git
cd DataViz-AI
npm ci            # installs exactly what package-lock.json lists
npm run dev       # http://localhost:3000
```

### 2. Docker (nothing to install but Docker)

```bash
git clone https://github.com/Blacksujit/DataViz-AI.git
cd DataViz-AI
docker compose up dev              # the studio with hot reload, http://localhost:3000
docker compose run --rm test       # the full test suite, as CI runs it
docker compose run --rm bench      # every benchmark
docker compose up prod             # the production build, http://localhost:8080
```

### 3. GitHub Codespaces or a VS Code dev container

Open the repository in a Codespace (Code, then Codespaces) or "Reopen in Container" in VS Code. `npm ci` runs on
its own; then run `npm run dev` and open the forwarded port 3000.

### Check your setup

Open `http://localhost:3000/studio?sample=cafe`. You should see "What we found" with the café's best month within a
few seconds. Then, with Node or in a Codespace:

```bash
npm test          # unit tests, the 30-shop variety benchmark and the look benchmark (about a minute)
npm run build     # the production build
npm run bench:look   # only the look benchmark, with a table per check
```

Golden frames (`tests/e2e/golden.spec.mjs`, issue 52) compare 45 frames of the toy shop's video with the WebP frames in
`tests/golden/`. If your change is meant to alter the look, say so in the pull request; a maintainer redraws the
baselines with the **golden update** workflow, because text renders a little differently on each system.

With Docker only, the same checks:

```bash
docker compose run --rm test     # npm test
docker compose up prod           # npm run build, served at http://localhost:8080
docker compose run --rm bench    # every benchmark, the look benchmark included
```

### If something goes wrong

| What you see | What to do |
|---|---|
| `npm ci` fails on an older Node | `node -v` must say 20.9 or newer; `nvm use` |
| Port 3000 is in use | `npm run dev -- -p 3001` |
| Edits don't reload in Docker on macOS or Windows | the dev service polls for changes; if it still misses one, restart `docker compose up dev` |
| Docker says a package is missing after a pull | each service runs `npm ci` on start; if it persists, `docker compose down -v` removes the old `node_modules` volume |
| The voice takes a long time on the first export | the voice model (about 92 MB on phones, up to 330 MB on computers) downloads once; turn the voice off in the studio to test without it |
| A test fails that you did not touch | pull the latest `master`; if it still fails, say so in your pull request |

## The one rule

Every figure on screen or in the voice-over is computed in code from the user's data. Generated pixels and generated
text never introduce a number. In the studio, the editor checks every recorded line and the button text before it
allows a download: with `unknownFigures` (`src/engine/season.js`) for a sales-year story, and with
`numbersAreGrounded` (`src/engine/story.js`) for the shorter chart stories. `src/engine/checks.js` checks every drawn
scene in the tests and benchmarks. A change that weakens either will not be merged.

## Where things live

| You want to | Look in |
|---|---|
| Add a sample shop | `src/components/site/shops.js` (label made-up figures as samples) |
| Find a new kind of story | `src/engine/season.js`, `src/engine/trends.js`, with a test in `tests/` |
| Add or change a video style | `src/engine/season-*.js` and `SEASON_STYLES` in `src/engine/ad.js` |
| Change how a file is read | `src/engine/columns.js`, `src/engine/story.js` |
| Change the site or studio look | `DESIGN.md` first, then `src/app/(v2)/theme.css` and the components |
| Know why something is built the way it is | `docs/DECISIONS.md`, then the spec it names |

## Making a change

1. Comment on the issue you want, so two people don't build the same thing. A maintainer assigns it to you.
2. Branch from `master`: `git checkout -b <issue-number>-<short-name>`.
3. For a new feature, add a short spec in `docs/specs/` from `000-template.md`: the problem, the behaviour and how to
   check it. A fix or a good first issue needs no spec.
4. Keep the pull request focused on one issue. Run `npm test` and `npm run build`.
5. For anything visible, attach screenshots at desktop and phone width, and follow `DESIGN.md`: use its tokens and
   its purpose-named motion tokens, and keep the reduced-motion fallback.
6. Open the pull request into `master` and fill in the template. Automated reviewers comment within minutes; fix each
   comment or reply with why not. A maintainer reviews and merges once CI is green and nothing is open.

### Working with a coding agent

`DESIGN.md` and the specs are written so an agent can follow them. Point your agent at `DESIGN.md` for anything
visible and at the relevant spec for behaviour. You are still responsible for reading and testing what it writes.

## Data and privacy

Never attach a file with real customer data to an issue or a pull request. Replace names and figures first; the
[wrong file form](https://github.com/Blacksujit/DataViz-AI/issues/new?template=wrong-file.yml) asks for the column
names and three made-up rows, which is usually enough.

## Credit and licences

Reuse other people's work only when its licence allows it, and credit it in the README's Credits table. By
contributing you agree that your work is released under this repository's [LICENSE](LICENSE).

Everyone taking part follows the [code of conduct](CODE_OF_CONDUCT.md).

## From pull request to production

Pull requests go into `master`, which is staging. A maintainer merges once CI is green and every review comment is
fixed or answered. Production (`v2`, dataviz.sujit.top) only takes release pull requests from `master` and
`hotfix/` branches. The whole process is in [docs/RELEASING.md](docs/RELEASING.md).

