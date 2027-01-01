# 026 The problem we solve, for whom, and how it scales

**Status:** plan (2027-01-01). The market facts below were read on that day; the capacity numbers are to be measured,
not assumed. This spec sits over [025](025-enterprise-roadmap.md): 025 says what gets built in what order, 026 says
why and how it holds up at volume.

## The problem, in one paragraph

Sales numbers reach people as dashboards and spreadsheets. Our hypothesis, still to be tested with buyers (see the
acceptance checks), is that the people who act on them (a shop's customers on Instagram, a sales team in its WhatsApp
group, a client reading an agency's monthly report) respond better to short, narrated video. Turning a sales file into that video takes an editor a day or two and $50 to $400 each time
([spec 011](011-who-pays.md)), so it is done rarely or not at all. DataViz AI makes it about a minute (once the in-browser voice has
downloaded; the first video on a slow connection takes longer): a sales file in, a narrated video out, with the story
found for you and every figure checked against the file.

**Vision: video editing for sales teams.** What an editor does for one video in a day, a sales team does for every
store, product and month in minutes, with no wrong number.

## Who has this problem

| Who | The video they need | How often | What they cannot do today |
|---|---|---|---|
| Shop owners (India first) | "Our best month", "festival week" for Reels and Status | monthly, at festivals | no editor, no time; dashboards don't post |
| Agencies | a report video per client | monthly, dozens of clients | each one is hand-built in an editor |
| Chains and franchises | one video per branch or region | weekly or monthly | the same video twenty times by hand |
| Sales teams | a recap for reps and managers; a product-of-the-month clip for customers | weekly | BI tools summarise in text; video means an editor |

## What exists today (read 2027-01-01)

| Category | Examples | What they do well | Where they stop |
|---|---|---|---|
| BI summaries | [Tableau Pulse](https://www.tableau.com/products/pulse) | finds changes in metrics and sends digests to Slack, Teams and email | text and charts, no video for an audience |
| Animated chart makers | Flourish, [Alien Art Charts](https://alienart.io/blog/best-animated-chart-video-software), Canva, Visme | animate a chart; some read CSV and export MP4 (Flourish only on enterprise plans) | you pick the chart and write the story; narration is yours |
| Sales video platforms | [Sendspark](https://blog.sendspark.com/ai-video-pricing-what-sales-teams-need) ($49 to $699 a month), Vidyard, Tavus | personalised videos of a person or an avatar, at scale | about the seller, not the numbers |
| AI video generators | Veo, Kling, Seedance, Wan ([spec 024](024-look-quality.md)) | realistic footage | not measured on data; the best image models get about half of infographics fully right |

Nobody in that table takes a sales file and returns a narrated video whose story is chosen for you and whose every
figure is guaranteed to come from the file. That combination is the product.

## Why it is hard to copy

1. **The guarantee.** Code computes every figure; the studio refuses to export a line, a button or a number in words
   that the file does not support (`figureProblems`, `checks.js`). Its limits are written down: the word "one" and
   words that are part of a name in the file are allowed, since telling them from a claim needs language
   understanding. A generator cannot promise even this much.
2. **The story engine.** Fourteen kinds of fact (peak, festival week, rising star, biggest order and more), chosen
   and ordered per file, benchmarked on 30 shops with no two alike (spec 023).
3. **Measured quality.** Every scene the engine can make is checked for safe zones, reading time, size, crowding and
   motion across 7,626 benchmark scenes before a change ships (spec 024). The studio does not yet run these checks on a
   user's own edited scenes at export; that is issue #110.
4. **Local first and open.** In the studio the file never leaves the device; anyone can inspect, run or host the code.
   The render service below is opt-in, for teams that choose to send rows to it.

## Architecture at scale

```mermaid
flowchart TB
  subgraph Client["Browser (today, and the default forever)"]
    F[File] --> EN[Engine] --> RC[Canvas renderer] --> MP4[Video]
  end
  subgraph API["Render service (M3)"]
    IN[API and CLI] --> Q[(Job queue)]
    Q --> W1[Worker] & W2[Worker] & Wn[Worker ...]
    W1 & W2 & Wn --> OS[(Object storage)] --> CDN[Download links, webhooks]
    C[(Cache by job hash: rows, brand kit, options, engine version)] -.-> W1
  end
  subgraph WS["Workspace service (M2)"]
    WAPI[Workspace API: sign-in, SSO, per-workspace access] --> DB[(Postgres with row-level security: workspaces, brand kits, drafts, audit log, job states)]
  end
  IN --> WAPI
  Client -. brand kits and drafts, signed in .-> WAPI
```

1. **The browser stays the default.** Rendering on the user's own device costs us nothing per video and keeps the
   file private; self-serve volume grows with users' devices, not our servers. A team that uses the API or batch
   sends its rows to the service by choice, and the plan says so.
2. **Every request goes through the workspace API.** Neither the browser nor the API touches the database directly;
   the workspace API signs the caller in and checks the workspace, and Postgres row-level security enforces the same
   boundary a second time, so one workspace can never read another's brand kits, drafts or jobs.
3. **Workers are stateless and pinned to an engine version.** A job is (rows, brand kit, options, engine version).
   Each engine version has its own queue and its own workers, and a deploy keeps the old version's workers until its
   queue is empty, so a job always renders with the version it recorded and a retry gives the same frames. Workers
   scale on queue depth.
4. **Rendering is deterministic, so it caches.** A result is stored under a hash of the whole job (rows, brand kit,
   options and engine version), so a repeat request is a lookup and a new engine version never returns old output.
5. **Completion happens once.** Each job's state lives in Postgres (queued, rendering, done, failed, cancelled). A
   worker records "done" with the output's location in one transaction, and a webhook outbox delivers it with retries
   and the job id, so a redelivered job is ignored and a receiver can drop duplicates. A reconciler finds outputs
   without a recorded completion and finishes them.
6. **Raw rows are deleted when a job stops, however it stops.** The queue carries only the job id; the rows sit
   encrypted in object storage with a 24-hour expiry, and are deleted when the job reaches done, failed, cancelled or
   the dead-letter queue, unless the workspace turns storage on. The audit log records what was exported, never the
   data.
7. **One engine, many surfaces.** Studio, CLI, API, batch and schedules all call `src/engine`; a fix lands everywhere.

### To measure before building M3

| Question | How | Decides |
|---|---|---|
| Seconds of work per second of video, per vCPU | render the 30 benchmark shops headless on a CI runner | worker size and cost per 1,000 videos |
| Headless Chromium or a Node canvas | same test, compare speed and frame equality with the browser | the worker runtime |
| Queue | compare a managed queue with a Postgres-backed one at 10,000 jobs a day | the simplest thing that holds |

### Service targets for the enterprise plan (to validate, not yet promised)

- API available 99.5% of a month; a batch of 100 videos done within an hour.
- No figure in any output that is not in the input: the same check as the studio, on every job.
- Data deleted when the job ends unless storage is on; audit log kept for a year.

## What we promise each buyer

| Plan | Who | What they get |
|---|---|---|
| Free | shop owners | 3 videos a month in the browser, every style and shape |
| Brand setup and Done for you | shops without time | our team makes the videos (live today on Gumroad) |
| Team | agencies, small chains | workspaces, brand kits, batch by branch, review and approval |
| Enterprise | chains, sales organisations, partners | API, SSO, audit log, schedules, self-hosting or white label, the targets above |

## Acceptance checks for this spec

- The test in spec 011, unchanged: show the reference ad to five agencies or shop owners and ask would you post this,
  what would you change, what do you pay for such a video now, and what would you pay us. Then the same questions
  with three sales leads, for the sales-team buyer this spec adds. Both recorded here; until then the problem
  statement above is a hypothesis.
- The three measurements above, recorded here, before the render service is built.
- Every enterprise issue (#51 to #83) traces to a row in the tables above.
