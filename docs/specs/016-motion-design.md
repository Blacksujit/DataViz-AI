# 016 Motion design and the reference set

**Status:** 2026-12-29. Approach agreed; style 1 built, waiting for review.

## Problem
Figures are correct, but the product's motion is flat: every element fades or grows with one ease. The hand-built
reference ad (`examples/reference-ad`) has the motion we want.

## Approach
Code draws every figure. Motion is a library of named patterns that a style is composed from. We improve our own
output; frontier model output is a quality reference, not a race we claim to have entered.

The reference ad runs in HyperFrames, which renders on a server. The product renders in the browser so that a sales file
is never uploaded, so the patterns are ported to the canvas renderer (`src/engine/season-kinetic.js`).

## Motion patterns, style 1 ("kinetic")
| Pattern | What moves | Used for |
|---|---|---|
| mask-rise | a line rises out of a hidden strip | headlines |
| overshoot-pop | grows past its size, then settles | calendar cells, pill, button |
| spotlight | one item grows and glows, the rest dim | the peak month |
| late-hero | every bar grows, then the peak springs up | monthly bars |
| count-up | the figure climbs as it is spoken | peak value, share |
| fill-in | squares light one by one | share of sales |
| stair | columns rise to real heights | run-up to the peak |
| wipe | a band clears the screen | between scenes |

Beats follow the sentences of the voice line.

## Gates
1. `node bench/run.mjs src/engine/season-kinetic.js` passes every scene.
2. The owner prefers it to the current style. Only then does the studio use it.
3. Blind choice, 20 people, 65% (spec 015).

## Reference set
Needed for judging, for later training, and as the list of what to build next. Each item carries tags: scene type,
data shape, motion pattern, aspect ratio, source and licence.

1. **Our own renders.** Frames and clips from the benchmark briefs. Tags are known by construction and there is no
   licence question. Grows with each new style.
2. **Openly licensed outside work**, listed below. Licences are as each page states them; check the licence file before
   any download. Nothing has been downloaded.

| Source | What it is | Licence stated | Use |
|---|---|---|---|
| [Opus Motion Library](https://github.com/GovinduSasanka/opus-motion-library) | 600+ code motion templates, incl. charts | MIT | patterns and code |
| [Animation2Code](https://arxiv.org/html/2606.28593v1) | 1,069 web animations with code | CC BY 4.0 | code-to-motion examples |
| [YouTube AI Motion Graphics](https://github.com/sirioberati/YouTube-AI-Motion-Graphics) | 74 animated explainer boards | MIT | layout and timing |
| [MotionGraphicsBench](https://huggingface.co/datasets/figma-ai/motion-graphics-bench) | motion-graphics benchmark | data CC BY-NC-SA 4.0 | not for training a sold product |

Videos scraped from social sites or company ads are left out: we would have no right to train a sold product on them.

## Not doing now
Training our own video or scene model (spec 015 step 3 gate still applies). The image LoRA run was cancelled: it makes
still images.
