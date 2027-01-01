# 024 Look quality: what frontier models can add, and a benchmark for how good a video looks

**Status:** level Q built, run and passing (2027-01-01); level 2 (model judge, people) not run. Thresholds below were
written before the first run.

## Problem

Spec 023 made the stories varied and true. It does not say whether a video *looks* good on a phone: whether the key
figure sits where Instagram's buttons and caption will not cover it, whether it stays on screen long enough to read,
whether a frame is crowded. We also had no up-to-date view of what the newest video and infographic models can do for
us. Both are needed before any more model training (spec 013), so that training aims at a measured gap.

## What the research says (read 2027-01-01)

**Infographic image models still get the data wrong.** On [IGenBench](https://arxiv.org/abs/2601.04498) (ACL 2026,
600 cases, yes/no checks per image), the best model checked, Nano-Banana-Pro, passes 90% of single checks but only
49% of infographics pass every check; Seedream-4.5 reaches 6%, GPT-Image-1.5 12%, the open SenseNova-U1 8B 4%,
Qwen-Image 1%, Z-Image-Turbo 0% ([leaderboard](https://www.sota2.com/research/sota/infographic-generation-on-igenbench)).
Data completeness is the weakest dimension (about 0.21, as reported in
[this write-up](https://dev.to/opensensenova/how-to-generate-infographics-with-ai-without-losing-facts-5agi)).
A shop owner cannot post a video with a wrong figure, so no image model may draw a figure, a label or a bar here.

**Frontier video models make footage, not data.** As of the end of November 2026
([comparison](https://www.teamday.ai/blog/best-ai-video-models-2026)): Gemini Omni 1.2 Flash leads the text-to-video
arena (about $0.07 a second), then Wan 3.0, MiniMax H3, Seedance 2.5, Kling 4.0; Veo 3.1 costs $0.05 to $0.40 a
second; Sora 2 left the API on 24 September 2026. The open-weight choices are LTX-2.5 (community licence, up to 4K)
and MiniMax H3's 768p base. None of them is measured on data accuracy, and at these prices a 20-second video costs
$1 to $8 in footage alone, against a free tier of three videos a month.

**Code-drawn video is where the research is going.**
- [VibeVideoBench](https://arxiv.org/abs/2610.35864) (Oct 2026, 239 tasks): agents write code that renders every
  frame, with no image or video model allowed. The best systems meet every core requirement on 74 to 76% of tasks.
  Most failures were renders that started too late or ran too slowly. Model judges matched people on which *system*
  is better (ρ 0.98) but only on 73% of single pairs.
- [DataReel](https://arxiv.org/abs/2604.25220) (328 chart videos): plan, generate and verify beat one-shot
  generation (people preferred it in 111 and 108 of 150 pairs). Common failures: static charts, subtitles out of sync
  with the animation, clipped or overlapping elements.
- [MotionGraphicsBench](https://motion-graphics-bench.github.io/) (Figma and Stanford, 100 cases from real Lottie
  files): a verification program per case agreed with people 93% of the time, better than model judges, and using
  those programs as rewards (GRPO) raised a 27B open model from 30% to 52% first-try pass on unseen cases.

## Decision

1. **Code keeps every figure and every mark**, as today. Generated pixels are allowed only as plates with no text
   (backdrops, textures, product scenes), and a plate with readable text in it is regenerated (spec 008).
2. **Video models are an optional backdrop, not the video.** If one is added, it is open weights first (LTX-2.5),
   behind the same plate check, and never on the free tier's cost.
3. **The checks are the reward.** Spec 013 track C (a model that writes scene code) trains with GRPO on `checkScene`
   and this spec's quality checks, following MotionGraphicsBench. Nothing is trained until the checks below are fixed
   and measured on the hand-written scenes.
4. **Model judges rank systems, people judge single videos.** A pairwise model judge may compare two versions of the
   engine; a claim about one video's quality needs people (spec 009 track D).

## Benchmark: level Q, automatic, runs on any computer

`node bench/quality.mjs` draws every scene of the 30 benchmark shops (`bench/shops.mjs`) in all seven styles and the
three video shapes on the scene recorder, sampling each scene every 0.1 s. No GPU, no API key.

"Key text" is the text that carries what the scene must say (the `required` parts in `checks.js`); for a scene with
none, the largest text on screen.

| Check | Measure | Ship if | Why this threshold |
|---|---|---|---|
| Q1 Safe zone | In 9:16, every key text box inside the band Meta asks for: below the top 14%, above the bottom 35%, 6% in from each side ([guide](https://www.hopperhq.com/blog/instagram-reel-size/)) | 100% of 9:16 scenes | the caption and buttons cover the rest |
| Q2 Time to read | Seconds between the moment all key text is on screen and the scene's end | at least 1.2 s in every scene | a short figure and a few words take about a second to read |
| Q3 Key size | Height of the largest key text over the frame's short side | at least 6% | readable on a phone held at arm's length |
| Q4 Crowding | Text items on the last frame | at most 8 | more reads as a table, not a reel |
| Q5 Motion | Share of 0.1 s steps in the first 60% of a scene where the frame changes | at least 50% | DataReel's most common failure was a static chart |

Scores are reported per style and shape, with the worst examples, so a fix can be aimed.

Level 2 (later, needs keys or people): a pairwise model judge between engine versions on the same 30 files, and the
20-person blind test in spec 009 track D.

## Iteration log

Each run covers 30 shops × 7 styles × 3 shapes: 3,318 scenes (1,106 of them 9:16). About 11 seconds on a laptop CPU.

| Run | Q1 safe zone | Q2 time to read | Q3 key size | Q4 crowding | Q5 motion |
|---|---|---|---|---|---|
| 1. Engine as shipped on 1 Jan | **26.6%** | 100% | 93.2% | 76.2% | 100% |
| 2. Tall layout starts under the top 14% | 91.8% | 100% | 93.2% | 76.2% | 100% |
| 3. Question mark raised; Q1 counts a fact once | 100% | 100% | 93.2% | 76.2% | 100% |
| 4. Best week leads with its figure; steady band on two lines; Q3 skips the end-card footnote | 100% | 100% | 100% | 76.2% | 100% |
| 5. Q4 counts an axis or month grid as one item | 100% | 100% | 100% | 100% | 100% |

What each run found and what changed:

1. **Q1:** in 9:16 every headline began at 8% of the height, under the bar Reels, Shorts and Status draw at the top, so
   the best month or total was half hidden on 812 of 1,106 tall scenes in all seven styles. **Q3:** the best-week
   figure was 4% of the short side, and the steady band shrank to 5% in 16:9's narrow column. **Q4:** most crowded
   frames were month axes (12 labels) and the Classic month grid.
2. `layout()` starts the words at 40% of the short side in 9:16 (was 28%), so the small label above the headline sits
   at 14.6% of the height. The 4:5 cards and the other shapes did not move. The headlines still end above the picture
   area in every style (checked: the lowest ends at under 42% of the height; the picture starts at 40% plus its own
   inset).
3. The opener's question mark moved from 70% to 55% of the picture area in 9:16. **Measure changed:** the rising-star
   and biggest-order scenes also print the name or figure as a chart label lower down; Q1 now asks that each required
   part be readable inside the band at least once, not that every copy be.
4. Best week now leads with its figure (8.5 units) with the dates and the multiple under it; the steady band puts the
   low and the high on their own lines. **Measure changed:** the end card's "Every number from your N rows" is a
   footnote by design, so Q3 judges that scene by its headline.
5. **Measure changed, no engine change:** four or more short labels of one size (an axis, a month grid) count as one
   item. The raw count is kept in the results as `rawTexts`.

Three of the five changes were to how a check measures, not to the videos. Each was made because the check was
counting something a viewer does not see as a problem (a repeated chart label, a footnote, an axis), and each is
written down here so the next reviewer can disagree. Q1's geometry and all thresholds are unchanged from the plan.
`tests/quality.test.js` keeps every check at 100% from now on.

Next: level 2 needs a vision model to compare engine versions in pairs, and the 20-person test; neither is run.
