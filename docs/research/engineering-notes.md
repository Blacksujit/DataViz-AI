# Engineering notes: what large teams learned, and what we take from it

A running log, started 2027-01-01 at the owner's ask: read how top engineering teams build for scale while we ship,
and write down only what changes how we work. Each entry names the source, the finding, and the change we make. Add
new entries at the top.

## The ledger: how fast against how safe

The owner's rule (1 January): checks exist to ship faster without breaking things. A check that blocks merges
without protecting users is a cost, not a safeguard. Each check sits in one of two columns:

| Blocks a merge (protects users) | Warns only (tells us something) |
|---|---|
| unit tests, the figure check, the look checks Q1 to Q5 | the preview-time budget between 10% and 50% over (#129) |
| secrets, CodeQL, Semgrep new findings, audit | a browser test that passed on its retry (flaky), listed in the job summary |
| the production image builds and serves (`docker`) | review apps that are out of allowance |
| browser tests that fail twice | style-only review suggestions |
| star, fork and linked issue for contributors | |

A check moves to the left column only when it has caught a real problem; a check on the left that fails without a
real problem twice in a week is fixed or moved right.

## Entries

### Release speed is bought with an error budget, not with fewer checks

- **Source:** Google, [Example error budget policy](https://sre.google/workbook/error-budget-policy/), The Site
  Reliability Workbook.
- **Finding:** teams agree a reliability target, and the gap below 100% is a budget for change. While the budget
  holds, releases go out freely; once it is spent, only P0 and security fixes ship until the service is back inside
  its target. The workbook notes that changes cause most outages.
- **What we take:** our merge priority in spec 033 already lets P0 and security fixes go first. When the site gets
  real traffic, we set a target for the site and the export (for example, exports that finish), track it, and freeze
  feature releases only when it is missed, instead of adding checks up front.

### Don't let a flaky test block everyone; find it and hand it to its owner

- **Source:** GitHub, [Reducing flaky builds by 18x](https://github.blog/engineering/engineering-principles/reducing-flaky-builds-by-18x/)
  (December 2020).
- **Finding:** about 1 in 11 of GitHub's commits once had a red build from a flaky test. Rerunning a failed test
  (in the same process, with time moved forward, and on another machine) caught about 90% of flaky failures. A build
  that fails only because of a confirmed flaky test is allowed through, and the failure is logged; a test that flakes
  often gets an issue assigned to whoever last changed it. Flaky builds fell below 1 in 200 commits.
- **What we take:** our browser tests retry once in CI but failed the run when a retry passed
  (`failOnFlakyTests`), so any flake blocked merges. We now let a test that passes on its retry through and list
  it in the job summary; filing an issue for a test that flakes on more than one night is an open issue.
  The job also stops after 30 minutes, since a hung browser install once held a merge for most of an hour.

### Rendering on the user's device scales to zero server cost

- **Source:** web.dev, [How Free AI Video Upscaler uses WebGPU + WebCodecs to serve 250k MAU with zero server
  costs](https://web.dev/case-studies/ai-video-upscaler-case-study) (March 2026).
- **Finding:** a one-person open-source tool processes about 10,000 videos a day in the browser with no server
  processing cost: WebCodecs for decode and encode, WebGPU for the model, and the Streams API with backpressure so a
  slow encoder slows the decoder instead of filling memory. It grew from word of mouth and one Reddit post.
- **What we take:** it backs our design (spec 026): the file is read, the story found and the video drawn on the
  device, so a launch-day spike costs us nothing but static hosting. It also shows a gap: we export with
  `MediaRecorder`, which records in real time, so a 30-second video takes 30 seconds. Encoding frames with WebCodecs
  can finish faster than real time. Filed as an issue, with the Streams backpressure pattern.
