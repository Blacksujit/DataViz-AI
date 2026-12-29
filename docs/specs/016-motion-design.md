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

## Style 2 ("cinematic"), `src/engine/season-cinematic.js`
Review of style 1: every cut moves upward. Style 2 makes each cut different and keeps one object on screen across it.

| Cut | What happens |
|---|---|
| hook to peak | the lit month swells to fill the frame, then pours into its bar, with a shockwave on landing |
| peak to share | the peak bar breaks into 100 squares that fly into the grid |
| share to action | the lit squares fly apart and rebuild as the run-up columns |

Headlines also differ by scene: drop in from close, or cross from both sides. The variety goal came from reading the
transition and motion lists of Opus Motion Library (MIT). No code from it is copied.

## Iteration 2 of style 2
Chosen as the lead style. Added: sales raining into the peak bar, run-up columns built from falling bricks, specks at
three depths, style 1's rising headline. Fixed: on a phone, app buttons cover about the top 220 and bottom 320 px of a
1080 x 1920 frame, so captions and charts now sit inside that.

## Design critic loop (planned, not built)
Tuning by eye does not scale. Loop: render many variants of one scene from our own code; drop any that fail the
checker; a vision model ranks contact sheets against a written rubric (one focal point, readable, the eye is led,
nothing covered); keep the best and vary again. The owner picks between finalists now and then, and those picks test
whether the model's ranking can be trusted. The picks and renders are our own training data.

## Sound: the DJ mixer
`src/engine/mixer.js` composes a track per dataset. `src/engine/sfx.js` supplies the effects. All synthesised.

| From the data | In the music |
|---|---|
| each value in the series | one melody note, higher for more |
| peak over median | tempo, 92 to 126 bpm |
| year up or down on the one before | major or minor |
| total | key |

Scenes set the arrangement: sparse opening, drums from the second scene, busiest last scene, a riser into each cut.
The music pumps around the kick, drops under the voice, and the backdrop glow follows the beat.

Revision after the owner heard glitches: every voice fades in and out, one melody note at a time, no feedback echo,
at most one effect at once, drums thinned. The studio lets the user set volume, kit, tempo, drums and melody.

Not yet done: a second listening test; style 2 pictures in the studio.

## Outside models and code
| Source | Licence | What we take |
|---|---|---|
| [SenseNova Code2Video](https://huggingface.co/sensenova/SenseNova-6.8-Code2Video), 27B | weights Apache-2.0 (model card); no licence file in the GitHub repo | candidate scene coder; safe-margin advice |
| [AdProducer](https://github.com/lky-ang/AdProducer) | code Apache-2.0; datasets CC BY-NC 4.0 | reward design for later training; not its data |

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

Videos scraped from social sites or company ads are left out. Being open source and citing a source does not give a
licence to copy its work, YouTube's terms forbid scraping, and the product is meant to be sold. Ads may be watched and
their techniques described by hand; a creator or company may also give written permission.

## Not doing now
Training our own video or scene model (spec 015 step 3 gate still applies). The image LoRA run was cancelled: it makes
still images.
