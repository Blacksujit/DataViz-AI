# 022 Identity, interface and launch

**Status:** draft for review (2026-12-31). Nothing built yet. The direction (A or B below) is the owner's choice.

## Problem
The owner's verdict on the live site: it looks like generic AI output. He is right on the evidence.
The site is the stock shadcn kit on the tweakcn Darkmatter theme: near-black ground, one orange, Geist,
equal rounded cards in threes, a three-step row and an accordion FAQ. Guides that list the tells of generated
sites name these same things: one sans everywhere, identical radius and padding on every card, decorative
colour, generic fade-ins, and "navy or black with amber" as a stock palette
([925 Studios](https://www.925studios.co/blog/ai-slop-web-design-guide),
[Kosta Canatselis](https://world.hey.com/kostac/spot-the-slop-a-ui-designer-s-guide-to-fixing-ai-defaults-4c448c9c),
[Superdesign](https://superdesign.dev/blog/fix-generic-ai-landing-page)).
Nothing on the page could only belong to a product that turns a shop's sales file into a video ad.

## From first principles
Who it is for: a shop, café or online seller with a sales export and no editor (DESIGN.md).
What they hold: a till roll, a spreadsheet, a month that went well.
What they want: a video worth posting, with figures they can trust.

So the identity should come from the material the user already holds (receipts, cells, figures) and from the
one promise no other video tool makes: every figure is checked against the file.
The look borrows from data journalism, which solved "make numbers worth watching" long ago: a title that states the
finding, direct labels on the chart, one strong colour for the key item and grey for the rest
([John Burn-Murdoch, FT](https://gijn.org/stories/data-visualization-storytelling-tips-john-burn-murdoch/)).

Rules that hold in both directions:
1. The headline states what happened in the data, never a slogan.
2. One accent colour, and it always means the same thing: the peak, the checked figure, the one next action.
3. Figures are set in mono with tabular digits, everywhere.
4. Real frames from the engine, never drawn placeholders or stock pictures.
5. Card sizes, radius and spacing vary with what the card holds. No row of three equal tiles.
6. Motion answers an action or tells the data story (a bar growing to its value). No fade-in on scroll.

## Two directions

### A. Till roll (recommended)
The site looks like the paper a shop already has: an itemised receipt, read top to bottom, that becomes a video.
- Ground: white paper `#fbfbf9`, ink `#131313`, rules in `#d9d6cf`, receipt dashes for tear edges.
- Accent: price-sticker red `#ff3a3a`, only on the peak figure, the checked mark and the main button.
- Type: Archivo Expanded 800 for headlines (shop-sign width), Archivo for text, JetBrains Mono for every figure.
- Signature parts: dotted leaders between a label and its figure ("November ........ ₹4,82,000"); a "checked against your file" stamp on each figure.
- The studio stays dark graphite (`#18181a`) so the video is the brightest thing on screen, with the same type and red.

### B. Cell to screen
The site looks like a spreadsheet whose selected cell turns into a frame of video.
- Ground: white, ink `#101418`, a faint cell grid `#e6e9ee`.
- Accent: selection blue `#1f5eff` as a selection box with corner handle, drawn round the finding.
- Type: Schibsted Grotesk 800 headlines, Schibsted Grotesk text, IBM Plex Mono figures.
- Signature parts: column letters and row numbers on section edges; a selected cell expanding into the player.
- Risk: reads as an office tool, which pulls against "ad worth posting".

A is recommended because the receipt is closer to the small shop than the spreadsheet, it carries the
"every figure checked" promise visually (itemised and stamped), and red on white is far from the
black-and-orange look the owner wants to leave.

## Contextual design tokens
Named for what they mean in this product, not for their colour, so a page cannot use the accent as decoration
(the token approach those guides recommend). Values shown for direction A.

| Token | Meaning | A value |
|---|---|---|
| `--paper` | page ground | `#fbfbf9` |
| `--ink` | text and figures | `#131313` |
| `--ink-soft` | secondary text | `#5c5a55` |
| `--rule` | lines, receipt dashes | `#d9d6cf` |
| `--peak` | the peak figure and the one main action | `#ff3a3a` |
| `--checked` | a figure matched to the file | `--ink` with the stamp mark |
| `--flag` | a figure not in the file; blocks export | `#b00020` with an underline |
| `--rest` | data that is not the story | `#b9b5ac` |
| `--screen` | the studio and player surround | `#18181a` |
| `--figure-font` | money, percentages, dates, timecode | JetBrains Mono, tabular |
| `--sign-font` | headlines | Archivo Expanded 800 |
| `--space-*` | 4, 8, 12, 20, 32, 56, 96 px | |
| `--radius-*` | 2 px for receipts and chips, 10 px for the player only | |

## Components, in build order
Each with the thought behind it. Shared parts come first so each screen is assembly.

| # | Component | What it does for the user | Where |
|---|---|---|---|
| 1 | Tokens and type | the rules above as CSS variables | `theme.css` |
| 2 | Figure | any number: mono, tabular, optional stamp or flag | everywhere |
| 3 | Line item | label, dotted leader, figure; the unit of every list | landing, findings, pricing |
| 4 | Receipt | a stack of line items with a torn edge and a total | upload result, pricing |
| 5 | Annotated chart | the finding as a title, peak in red, rest grey, labels on the bars | findings, landing |
| 6 | Top bar | name, Pricing, GitHub, one red button | all pages |
| 7 | Hero | finding-as-headline beside a real playing video | landing |
| 8 | Drop zone | "Drop your sales file", shows the columns it found as a receipt | upload |
| 9 | Style strip | real first frames of each style, selected one outlined | findings |
| 10 | Script line | each voice-over line with its figures stamped or flagged | editor |
| 11 | Render bar | timecode progress while recording, then the file size | export |
| 12 | Rate card | pricing as an itemised receipt per plan, India and International | pricing |
| 13 | Questions | plain list, no accordion chrome | landing, pricing |
| 14 | Footer | MIT note, GitHub, email, ProgrammerNeeds badge | all pages |

## Launch video
45 to 60 seconds, 16:9 for the README and listings, plus a 9:16 cut for Reels and Shorts.
1. 0 to 3 s: a real till-roll export scrolls by; title "Your sales file is an ad you haven't made yet."
2. 3 to 10 s: the file is dropped in; the receipt of columns prints.
3. 10 to 20 s: the finding lands as an annotated chart: "November carried your year."
4. 20 to 35 s: the finished ad plays with voice and music, made by DataViz AI itself.
5. 35 to 45 s: the same ad in vertical, square and wide; a flagged figure blocks export.
6. 45 to 55 s: "3 free videos a month. Or we make them for you." and the URL.

Tool: [Remotion](https://www.remotion.dev/) (React, renders MP4; free for individuals and companies of up to three people,
per [PkgPulse](https://www.pkgpulse.com/guides/remotion-vs-motion-canvas-vs-revideo-programmatic-video-2026)),
because the repo is already React and the composition can import the real components and tokens.
Fallback: [HyperFrames](https://github.com/heygen-com/hyperframes) (Apache 2.0, HTML to video) if the team grows past
Remotion's free tier. Motion Canvas is MIT but exports image sequences and its last stable release is from December 2024.
The data scenes are rendered by our own engine, so the launch video is also a demo of the product.

## Listing
After the redesign is live: list DataViz AI on [ProgrammerNeeds](https://programmerneeds.com/submit), category
AI & Automation, free tier (needs their badge on the site, placed in the footer, component 14).
The listing uses the new screenshots and the launch video. The final Save on that site is the owner's to press.

## Acceptance checks
- [ ] None of the tells listed above remain: one sans everywhere, equal three-card rows, accordion FAQ, accent used as decoration.
- [ ] The accent appears only on the peak, checked marks and the one main button per screen (grep the token use).
- [ ] Every figure on every page uses `--figure-font` with tabular digits.
- [ ] Text contrast at least 4.5:1 on every surface.
- [ ] At 390 px wide: no sideways scroll, every target 44 px or more.
- [ ] `npm test` and `npm run build` pass; reduced motion turns off every non-essential animation.
- [ ] Launch video renders to MP4 at 1920×1080 and 1080×1920, under 60 s, with voice and music.

## Tasks
- [ ] Owner picks A or B
- [ ] Tokens, Figure, Line item, Receipt, Annotated chart
- [ ] Landing, then upload and findings, then editor and export, then pricing
- [ ] Launch video in `launch/` with Remotion
- [ ] Deploy on the owner's word, then the ProgrammerNeeds listing

## Out of scope
Accounts, the Android app, a light/dark switch.
