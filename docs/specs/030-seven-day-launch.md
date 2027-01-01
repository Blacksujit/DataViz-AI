# 030 Seven days to launch: 1 to 7 January 2027

**Status:** plan (2027-01-01). The owner asked for a launch in days, not months, with features that set the product
apart rather than more of the same. This spec picks what ships each day and why, from what was read on 1 January.
Spec 029 says where we launch; this says what we launch with.

## What the market shows today

| Finding | Source, read 2027-01-01 | What it means for us |
|---|---|---|
| The closest tool, Chasca, turns a CSV into a narrated chart video for $9.99 a month, in 16:9 only | its own comparison page, [14 Nov 2026](https://trychasca.com/blog/best-animated-data-visualization-video-tools) (a vendor page, so read with care) | the category is real and priced. Our edge is what it lacks: 9:16 for Reels and Status, the story found for you, the figure check, free and open |
| Canva, Visme, Animaker and Vyond animate charts, but you pick the chart, type or place the numbers, and time the voice yourself; Flourish exports silent video on its enterprise plan only | same page | nobody else chooses the story from the file and guarantees its figures |
| More than 92% of businesses on Meta's apps in India are small businesses; over 200,000 of them run click-to-WhatsApp campaigns each month | Meta's figures, [27 Jun 2026](https://www.bizzbuzz.news/national/over-92-of-businesses-on-meta-platforms-in-india-are-msmes-1395757) | our first buyers already post on Instagram and WhatsApp; a video should reach WhatsApp in one tap |
| HeyGen's open-source HyperFrames grew from about 44,000 GitHub stars in September to about 118,000 now, installed into coding agents with one `npx skills add` command | [pixo.video, 4 Sep 2026](https://pixo.video/blog/open-source-ai-video-pipelines); [HyperFrames](https://hyperframes.heygen.com/) | people now make video through their agents. A DataViz AI skill and server would put us where that audience already works |
| Product Hunt's Q2 2026 launches: AI averaged 252 upvotes and Open Source 192; Open Source launches rose 143% in a year | [Product Hunt, Q2 2026](https://www.producthunt.com/p/general/product-hunt-s-state-of-tech-discovery-q2-2026) (averages, no medians) | tag the launch AI and open source; the audience on the day decides the result (spec 029) |
| January 1 is the week every shop looks back on its year | the calendar | a "your 2026 in one Reel" video is the one every shop can post this week, and the engine already tells the sales-year story |

## The three things that make it spread

1. **Your 2026 in one Reel.** A year-in-review mode: drop last year's sales, get the year's story (best month, best
   festival week, top product) as a Reel with "2026" on it. It is timely for the next few weeks only, so it ships first.
2. **Every video brings the next user.** A small end card on free exports (#133), sharing straight to WhatsApp and
   Instagram (#136), and link previews that show a real frame (#134).
3. **Make one from your agent.** A command-line renderer (#70), then an agent skill and an MCP server: "make a sales
   video from this CSV" in Claude Code, Codex or Cursor. It renders locally with the same engine and the same checks.

Each rests on code that exists: the sales-year engine, the figure check, the renderer.

## Day by day

| Day | Ships | Done when |
|---|---|---|
| Fri 1 Jan | release with the ML factory, speed budget, the video font on every device; spec 029 and the launch kit | live on dataviz.sujit.top |
| Sat 2 Jan | "Your 2026 in one Reel": a landing section and a studio preset that frames the sales-year story as a year in review | a 2026 file gives a Reel that passes the look benchmark and the figure check |
| Sun 3 Jan | the growth loop: end card (#133), share to WhatsApp and Instagram (#136), link previews (#134) | on an Android phone a video reaches WhatsApp in one tap; shared links show a frame |
| Mon 4 Jan | more files in: Shopify and WooCommerce order exports (#75), a Google Sheet link (#74); Tally and Vyapar with #116 if its author finishes | each format has a test file in the reading benchmark with 0 wrong |
| Tue 5 Jan | the agent path: command-line renderer (#70), an agent skill, an MCP server, all on the same engine | `npx` renders a CSV to MP4 on a clean machine, and an agent makes one from a prompt |
| Wed 6 Jan | the readiness gate of spec 029: examples gallery (#135), a page per kind of business (#137), changelog (#139), first-visit guide (#140); open-source launch posts (step A) | the gate passes on the live site; the posts are the owner's |
| Thu 7 Jan | Final check of the launch build: #145 live, kit images re-taken if the site changed | the kit in `/mnt/project-files/dataviz/producthunt/` matches the live site |
| Sat 9 Jan | Product Hunt launch, the day the owner chose on 1 January: live at 12:01 AM Pacific, 1:31 PM IST (spec 029, step B) | the badge (#143) shows on the site; every comment answered within the hour |

Each day's work goes through the usual path: pull request, tests, benchmarks and the speed budget, review findings
fixed, staging, then production. A day that can't meet its "done when" moves its feature to the next day and the
launch keeps its date with what is ready. Nothing half-built goes out.

## What is not in these seven days

Sign-in and workspaces (M2), the render API (M3) and model training (spec 028, phase 3). They need buyers first.

## What stays with the owner

The launch day, every public post, and the analytics tool (#138). The agent skill and MCP server are listed under his
accounts on their registries.

## Acceptance checks

- Each day's row is live by the end of its day, or the spec records why it moved.
- After launch, spec 029's weekly funnel line is filled in for the launch week.
