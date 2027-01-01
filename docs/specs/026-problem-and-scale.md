# 026 The problem we solve, for whom, and how it scales

**Status:** plan (2027-01-01). The market facts below were read on that day; the capacity numbers are to be measured,
not assumed. This spec sits over [025](025-enterprise-roadmap.md): 025 says what gets built in what order, 026 says
why and how it holds up at volume.

## The problem, in one paragraph

Sales numbers reach people as dashboards and spreadsheets, but the people who act on them (a shop's customers on
Instagram, a sales team in its WhatsApp group, a client reading an agency's monthly report) respond to short,
narrated video. Turning a sales file into that video takes an editor a day or two and $50 to $400 each time
([spec 011](011-who-pays.md)), so it is done rarely or not at all. DataViz AI makes it a minute: a sales file in, a
narrated video out, with the story found for you and every figure exact.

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
   that the file does not support (`figureProblems`, `checks.js`). A generator cannot promise that.
2. **The story engine.** Fourteen kinds of fact (peak, festival week, rising star, biggest order and more), chosen
   and ordered per file, benchmarked on 30 shops with no two alike (spec 023).
3. **Measured quality.** Every scene is checked for safe zones, reading time, size, crowding and motion before it
   ships (spec 024).
4. **Local first and open.** The file never leaves the device; anyone can inspect, run or host it.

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
    C[(Cache by input hash)] -.-> W1
  end
  subgraph WS["Workspace service (M2)"]
    AU[Sign-in, SSO] --- DB[(Postgres: workspaces, brand kits, drafts, audit log)]
  end
  IN --> DB
  Client -. brand kits and drafts .-> DB
```

1. **The browser stays the default.** Rendering on the user's own device costs us nothing per video and keeps the
   file private; self-serve volume grows with users' devices, not our servers.
2. **Workers are stateless and run the same engine.** A job is (rows, brand kit, options, engine version). Workers pull
   jobs from a queue, render, write the file to object storage and fire a webhook. More jobs, more workers: they scale
   on queue depth.
3. **Rendering is deterministic, so it caches.** The same input and engine version give the same frames, so a job's
   result is stored under a hash of its input and a repeat request is a lookup.
4. **Raw files are not stored by default.** A job keeps the rows only until it finishes, unless the workspace turns
   storage on; the audit log records what was exported, never the data.
5. **One engine, many surfaces.** Studio, CLI, API, batch and schedules all call `src/engine`; a fix lands everywhere.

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

- Five conversations with shop owners, agencies or sales leads (the test in spec 011): would they post or send this,
  what do they pay now, what would they pay. Recorded here.
- The three measurements above, recorded here, before the render service is built.
- Every enterprise issue (#51 to #83) traces to a row in the tables above.
