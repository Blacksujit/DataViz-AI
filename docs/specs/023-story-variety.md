# 023 Story variety and real-world files

**Status:** built and live (2027-01-01). All three phases are built, including Hindi script and captions and the cuts
between scenes. Open: a Hindi voice, and the Look check by a second person. Acceptance checks below were run; results are under "Results".

## Problem
Every video tells the same story the same way: "one month carried the year", shown as twelve bars, in four scenes.
Two shops with different files get videos that differ only in colour. And files that real shops have are often not
read at all. These were checked on 2027-01-01 against the engine on master:

| File a shop might have | What happens today |
|---|---|
| 12 monthly totals from an Excel summary | No year story: the engine needs at least 24 rows |
| Indian financial year, April to March | No year story: only calendar years count |
| `15/10/2025` dates and `3,45,000` lakh amounts | Title says "Net Amount held at 120,000" while October was 2.9 times the rest |
| One month of daily sales with a 9× spike day | Only the last 24 days are shown and the story is "rose 21.7%" |
| Two big months (Diwali and wedding season) | No year story, because no single month stands out |
| A flat year | A line chart titled "fell 1%" |
| Refunds as negative rows | Treated as a sale month |
| Quantity but no amount | Two-point line chart |
| Labels on screen | Raw dates like `15/10/2025` instead of "October" |

## What others do (checked 2027-01-01)
- **Chart tools** ([Flourish](https://flourish.studio/blog/animated-charts/), Canva, Visme, chart-race makers): good
  animated charts, but the user picks the chart and writes the story, and video export is often on the top plan
  ([comparison](https://alienart.io/blog/best-animated-chart-video-software)).
- **AI reel makers** (product-video and Reels tools for shops): stock footage and captions, with no real data in them.
- **Year-in-review products** are the closest in spirit. [Spotify Wrapped](https://figuresandfigures.substack.com/p/how-spotify-wrapped-nails-data-storytelling)
  shows one big number per card, a few curated facts, an identity label, and a card that works alone when shared.
  [Swiggy's 2025 report](https://www.swiggy.com/corporate/press-release/how-india-swiggyd-2025-a-feast-for-the-fast-the-foodie-and-the-future/)
  uses per-minute rates, records, the biggest single order, festival spikes, top-N lists and year-on-year growth.
- **Research:** [a review of 46 data video tools](https://arxiv.org/html/2502.04801v1) finds automated tools produce
  basic charts; variety comes from pairing each fact with its own visual and motion (grow for bars, wipe for lines,
  camera moves to a target) and from staggered reveals. Data-fact taxonomies (value, difference, proportion, trend,
  rank, extreme, outlier) come from [DataShot](https://zhdsun.github.io/papers/sun_tvcg19_appen.pdf) and Calliope.

Nobody combines all three: facts found automatically from a shop's own file, a different visual for each kind of fact,
and a guarantee that every number is real. That is where DataViz AI should sit.

## What makes ours distinct
1. **Wrapped for a shop, from its own file.** A video built from the three or four most surprising facts in that file,
   not one fixed template.
2. **Every figure checked, and the video says so.** The end card shows "Every number from your 1,248 rows" with the
   check mark. It is the signature, and no competitor can copy it without the same rule.
3. **Made for Indian shops.** Lakh and crore figures, April-to-March years, a festival calendar (Diwali, Navratri, Eid,
   Christmas, wedding season) so "October was Diwali" is said when the dates line up, and later Hindi captions.
4. **Music from the numbers** (already built), so the sound changes with the data too.

## Behaviour

### 1. A library of facts, each computed by code
Each fact has a test for when it applies, a strength score, a sentence template and its own scene layout.

| Fact | Applies when | Example line | Visual |
|---|---|---|---|
| Peak month | a month at least 1.3× the others | "November brought in ₹7.3 lakh, 2.8× a normal month" | bars, camera pushes into the peak |
| Two peaks | two months each at least 1.3× | "Two seasons carried your year: March and October" | bars with two highlights |
| Best day | daily dates | "23 November: 9× a normal day" | calendar heatmap that lights one day |
| Best weekday | daily dates over 8+ weeks | "Saturdays bring 31% of your sales" | seven-segment ring |
| Festival | peak inside a festival window | "Diwali week sold 4× a normal week" | calendar with the festival marked |
| Top seller | a product column | "Kaju katli: 34 of every 100 rupees" | unit grid of 100 squares |
| Rising star | a product that grew most since its first quarter | "Cold coffee tripled since March" | race bars that overtake |
| Year on year | two years of data | "November up 18% on last year" | two bars side by side |
| Streak | consecutive months above the yearly average | "7 months in a row above ₹1 lakh" | row of dots filling in |
| Milestone | yearly total crosses a round figure | "Your first ₹10 lakh year" | counter crossing a line |
| Daily rate | a quantity column | "42 boxes of kaju katli a day" | big number with a ticking counter |
| Biggest order | invoice or order id column | "Biggest single order: ₹47,106" | receipt that prints out |
| Steady year | no peak, low spread | "Steady all year: every month within 10% of ₹1.2 lakh" | flat band with the months inside it |

Every number in a line comes from the fact's computed values, and `checks.js` checks it as today.

### 2. Picking the story
- Compute every fact that applies, score it by surprise (how far from normal) and by how many rows back it.
- Choose an opener, two or three middle facts of different kinds, and an action line. Never two facts with the same
  visual in one video.
- The choice is seeded by the file, so the same file always gives the same video and two files rarely match.
- The studio shows the facts it found as cards, so the owner can swap one in or out before the video is made.

### 3. Real-world files
- Accept 12 monthly rows. Accept any 12 consecutive months, labelled "April 2025 to March 2026" for a financial year.
- Read `Rs.`, `₹`, `INR` and lakh grouping. Show figures in lakh and crore when the currency is rupees.
- Show month names, never raw dates. Say "returns" for negative rows and leave them out of peaks.
- With gaps in the months, say which months are missing instead of guessing.
- When nothing stands out, tell the steady story honestly rather than calling a 1% change a fall.
- Each row of the table under "Problem" becomes a test in `tests/` with a made-up file.

### 4. Visual variety
- Each style draws every layout above, so variety comes from layout × style, not colour alone.
- Openers vary: a question, a big number, or a date.
- One camera move per scene toward the fact's target, and transitions that carry the highlighted mark from one scene
  to the next. Motion follows `DESIGN.md`.

## How it is checked
- **Edge-case suite:** every file in the Problem table gives a correct story; 0 wrong figures.
- **Variety benchmark:** 30 made-up shop files of different kinds. Target: no two of them get the same sequence of
  fact types, and at least 8 different layouts appear across the 30.
- **Look:** a frame from the middle scene of 10 different files, side by side, reviewed by a person before release.
- **Truth:** every line in all 30 videos passes `checks.js`.

## Phases
1. Real-world files (section 3) and five facts: two peaks, best day, best weekday, year on year, steady year, with their
   layouts.
2. Festival calendar, top seller unit grid, rising star race, streak, milestone, the fact cards in the studio, the
   "Every number from your rows" end card.
3. Daily rate and biggest order, a five-card image pack for Instagram carousels and WhatsApp, Hindi captions.

## Results (2027-01-01)
| Check | Result |
|---|---|
| Edge-case suite | Every file in the Problem table is covered across `tests/variety.test.js`, `tests/variety2.test.js` and `tests/variety3.test.js`; all pass, 0 wrong figures |
| Variety benchmark | `tests/benchmark.test.js`: 30 files, 30 different sequences of scenes, more than 8 layouts |
| Truth | Every line in all 30 videos passes `unknownFigures`. Every new scene passes `checkScene` in every style at 9:16, 1:1 and 16:9; the phase 3 scenes, the openers and the Festive style also at 4:5 |
| Look | **Pending.** Frames from the sample shops and test files were checked in the browser preview by the builder; the review by a second person is still to do |

What shipped, by phase:
1. **PR 14.** 12 monthly rows, April-to-March years, Rs./INR and lakh amounts, readable dates, daily files led by their
   spike; two peaks, steady year, year on year, best day (calendar heatmap), busiest weekday (ring).
2. **PRs 21 and 25.** Festival in the best month (Diwali, Eid al-Fitr and Christmas dates, checked 2027-01-01) with the
   festival week compared to a normal week; top seller as 100 squares; rising star as a race (it has to outgrow the shop,
   not only the season); streak above the average; milestone such as a first ₹10 lakh year; fact cards in the studio
   (keep up to three); every video ends on "Every number from your N rows". Returns are kept out of the totals.
3. **PRs 23 and 28.** Daily rate from a quantity column; biggest single order from an order or invoice number; three
   openers (the year's line, the year's total, a question); a third middle fact when the file has a strong one; a pack
   of five 4:5 cards after recording; the findings page names missing months.

After the phases, the same night:
- **PR 31:** best week of the year ([issue 18](https://github.com/Blacksujit/DataViz-AI/issues/18)).
- **PR 33:** a seventh style, Festive ([issue 20](https://github.com/Blacksujit/DataViz-AI/issues/20)).
- **PR 35:** Hindi script and captions ([issue 19](https://github.com/Blacksujit/DataViz-AI/issues/19), first part).
- **PR 39:** cuts between scenes (section 4): the last frame of a scene fades out over 0.35 seconds while the accent
  sweeps across, so the eye moves to the next fact. Checked in the browser preview; a test pins it to the first third
  of a second of each scene.

Not done:
- A Hindi voice-over: still open in issue 19, for a contributor who knows an open Hindi voice model.

## Out of scope
- Model-written numbers, ever.
- Uploading files to a server.
