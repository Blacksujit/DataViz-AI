<div align="center">

<img src="docs/banner.svg" alt="DataViz AI: video ads and infographics from real numbers" width="100%">

<h3>Drop a sales export, get a narrated data-story video that matches it</h3>

<p><b>Read · Plan · Generate · Verify · Animate</b></p>

[![Live demo](https://img.shields.io/badge/Live_demo-open_the_studio-35e0a1?style=for-the-badge&labelColor=1a1a1a)](https://dataviz-ai-sujit.fly.dev/studio)
[![Benchmarks](https://img.shields.io/badge/Benchmarks-published-4F46E5?style=for-the-badge&labelColor=1a1a1a)](docs/specs/009-benchmarks-and-roadmap.md)
[![License](https://img.shields.io/badge/license-MIT-3B82F6?style=for-the-badge&labelColor=1a1a1a)](LICENSE)

<img src="docs/demo.gif" width="300" alt="A 25-second sales video made from the sample sales file">

</div>

[Why](#why-this-exists) · [What it does](#what-it-does) · [Architecture](#architecture) · [Models](#models) · [Benchmarks](#benchmarks) · [Roadmap](#roadmap) · [Quick start](#quick-start)

---

## Why this exists

Image models make beautiful infographics that are often wrong: a bar at the wrong height, a figure nobody gave
them. In [IGenBench](https://arxiv.org/abs/2601.04498), the best model tested passed every check on only 49% of
images. An ad with a wrong number is worse than a plain one.

So we split the job. **Code owns the data. Models own the look.**

## What it does

Drop a CSV of dated sales. The studio finds the standout month, writes a voice script around it, and records a
captioned video in your browser. Every figure is computed in code from your rows, and your file is never uploaded.

| Step | What you do | What happens |
|---|---|---|
| **1. Add a file** | Drop a CSV, try a sample, or paste a table | Peak month, whether it repeated, and the leading category are computed |
| **2. Read the findings** | For the sales-year story, pick Cinematic, Kinetic or Classic, previewed with your figures | The script and scenes are planned |
| **3. Edit** | Script, style, colour, logo, voice, music | A figure that is not in your data blocks the export |
| **4. Export** | Pick 9:16, 1:1 or 16:9 | MP4 or WebM video, and a PNG infographic |

Your brand name, colour and logo are kept on your device for the next video.

![The editor: preview, scene strip and script](docs/studio.png)

The sales-year story needs a date column, an amount column, at least one full calendar year and a month at least
1.3 times the average of the others. Other inputs (shares, rankings, short series) get a five-scene ad with hook
variants, product photo and backdrop.

## Architecture

### Running today

```mermaid
flowchart LR
  subgraph Browser["Your browser"]
    IN[Sentence or CSV] --> S[story.js<br/>facts and chart choice]
    IN --> SF[season.js<br/>sales-year facts and script]
    S --> P[ad.js<br/>scene plan]
    SF --> P
    P --> R[canvas renderers<br/>three sales-year styles]
    PH[Your photo] --> R
    P --> TTS[Kokoro-82M<br/>voice in a web worker]
    SF --> M[mixer.js<br/>music composed from your numbers]
    M --> A[audio.js<br/>music, effects and voice]
    TTS --> A
    R --> X[export.js<br/>MP4 or WebM]
    A --> X
  end
  D[Scene description only] --> HF[Z-Image-Turbo<br/>Hugging Face ZeroGPU]
  HF --> R
```

The app is a static Next.js export served by nginx. Only the scene description leaves the browser, and only if you
ask for an AI backdrop. The voice model is downloaded to the browser on first play (about 90 to 330 MB).

**Sound.** The mixer sets tempo, major or minor key, drum kit and melody from your series: one note per value, higher
for more. It plays CC0 drum samples, or synthesises them if they cannot load.

### Being built: data-locked generation

```mermaid
flowchart LR
  D[CSV or sentence] --> E[Data engine]
  E --> C[Flat control chart]
  E --> M[Mark masks]
  C --> G[FLUX.2 klein 4B<br/>paints material and light]
  U[Style words] --> G
  G --> Q{Fidelity gate<br/>bars match data?}
  M --> Q
  Q -- no --> G
  Q -- yes --> K[Draw exact text, figures<br/>and your product]
  K --> V[Animate by mask<br/>and export]
```

Design and ship thresholds: [spec 008](docs/specs/008-data-locked-generation.md). This path is not in the app yet.

## Models

| Role | Model | State |
|---|---|---|
| Voice-over | [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) | in the app |
| AI backdrop | [Z-Image-Turbo](https://huggingface.co/Tongyi-MAI/Z-Image-Turbo) | in the app |
| Ad copy | LoRA on Qwen2.5-0.5B, trained by us | trained, not in the app |
| Infographic look | [FLUX.2 klein 4B](https://huggingface.co/black-forest-labs/FLUX.2-klein-4B) | probe written, not run |
| Backing tracks | [ACE-Step 1.5 turbo](https://github.com/ACE-Step/ACE-Step-1.5) | nine tracks generated, not in the app |

### Backing-track library

The [notebook](training/music_library.ipynb) ran on a free Kaggle T4 on 29 December 2026 and finished in under five
minutes. It made nine 30-second instrumentals, about 13 seconds each: three moods (club, bright, deep) at 96, 108 and
120 BPM, with an `index.json` tagging each one. They have not been listened to or wired into the mixer yet. That run
skipped ACE-Step's wavelet correction because a package was missing; the notebook now installs it, so the next run
may sound different.

### Ad-copy training

```mermaid
flowchart LR
  B[1,800 briefs<br/>from the app's engine] --> T[Teacher<br/>Qwen2.5-7B]
  T --> F{Grounding filter}
  F -- pass --> P[(Training pairs)]
  F -- fail --> X[Rejected]
  P --> L[LoRA on<br/>Qwen2.5-0.5B]
  L --> E[Evaluate on 200<br/>held-out briefs]
```

The [notebook](training/train_ad_script.ipynb) runs on a free T4. On 200 briefs from three unseen businesses, 97% of
outputs pass every check and 77% of hooks are distinct. The checks confirm that numbers come from the data, not that
they are used correctly: some lines still claim a change that never happened ([details](docs/specs/003-script-model.md)).

## Benchmarks

Thresholds are fixed before training. Method and all tracks: [spec 009](docs/specs/009-benchmarks-and-roadmap.md).

| Track | What it measures | Result | Target |
|---|---|---|---|
| Data reading, dev (40) | labels and values exactly right | 37 pass, 0 wrong charts | used for fixing |
| Sales-year story | facts, dates, script figures (unit tests) | pass | all pass |
| Data reading, held-out (20) | same, unseen inputs | **11 pass, 0 wrong charts** | >= 90% |
| Story model scripts that break no rule, unseen business types | 200 cases | 78.5% (untrained: 5.0%) | beat untrained |
| Data fidelity of generated bars | bar height against data | not run | median <= 1% |
| Scene programs, untrained Qwen2.5-Coder-7B (16) | checker pass rate | 0% (mean score 25.6%) | beat this |
| IGenBench Q-ACC / I-ACC | whole-infographic checks | not run | report |
| Blind preference, 20 people | generated against template | not run | >= 65% |

```bash
npm run bench
```

### Where the look stands

![Last frame of each scene: our templates, ChatGPT and Gemini](docs/images/scene-comparison.png)

The same facts and brief, last frame of each scene. This is a quality reference, not a like-for-like benchmark: our
row is code written with an AI assistant (Claude) and revised many times against the checker, while ChatGPT and Gemini
had one attempt each. Claude was not compared on the same one-attempt terms. Method and scores:
[spec 014](docs/specs/014-benchmark.md). Next work on motion: [spec 016](docs/specs/016-motion-design.md).

## Roadmap

| | Stage | Gate to pass | State |
|:--:|---|---|---|
| 0 | Four-step studio with narrated sales-year story, backdrops, exports ([001](docs/specs/001-data-ad-studio.md), [002](docs/specs/002-backdrops.md)) | tests and browser checks | done |
| 0 | Next.js interface with style picker, saved brand and data-composed music ([017](docs/specs/017-next-and-mobile.md), [design](DESIGN.md)) | tests and browser checks at desktop and phone widths | live |
| 1 | Zero-shot probe of FLUX.2 klein | gate pass >= 50% | not run |
| 2 | LoRA on paired chart renders, only if stage 1 fails | median bar error <= 1% | planned |
| 3 | Data fidelity as a training reward, only if stage 2 fails | same | hypothesis |
| 4 | Generate, verify, repair; wire into the studio | <= 30 s per accepted image | planned |
| 5 | Motion, then video backgrounds ([004](docs/specs/004-video-shots.md)) | blind preference >= 65% | planned |

It does not generate photorealistic video today.

A hand-authored version of the same story, used as the quality bar, is in [examples/reference-ad](examples/reference-ad).

## Research

Data-video research such as [Data Player](https://arxiv.org/abs/2308.04703),
[Data Director](https://arxiv.org/abs/2408.03876) and [DataReel](https://arxiv.org/pdf/2604.25220) points to the same
recipe: analyse, plan, generate, then verify. Commercial tools already turn text into videos, so our bet is narrower:
**figures you can trace to your data**. More in [docs/RESEARCH.md](docs/RESEARCH.md).

## Quick start

```bash
git clone https://github.com/Blacksujit/DataViz-AI.git
cd DataViz-AI
npm install
npm run dev      # http://localhost:3000
npm test
npm run bench
npm run build    # static site in out/
```

| Path | What it is |
|---|---|
| `src/engine/` | Parsing, sales-year story, scene planning, rendering, mixer, export |
| `src/app/` | Next.js pages: landing, studio, pricing, and the previous studio at `/classic` |
| `src/components/`, `src/ui/` | Studio screens and shadcn/ui components |
| `bench/` | Benchmark inputs, runner and results |
| `training/` | Model training, evaluation and probes |
| `docs/specs/` | Spec-driven plan: what is built next and why |
| `adstudio/` | Python skeleton for the video-model pipeline ([plan](docs/PLAN.md)) |
| `Code-notebooks/` | Model experiments ([audit](docs/NOTEBOOK_AUDIT.md)) |
| `project-system-design/` | Original system design |
| `data/`, `example-prompts/`, `assets-of-app/` | Sample data, prompts and screenshots |
| `legacy/` | The original Flask app |
| `docs/HISTORY.md` | Hackathon brief, first version and notebooks |

## Contributing

Fork, create a branch, add a spec in `docs/specs/` for anything new, run `npm test`, open a pull request.

## Background

Started at the 100x Engineers GenAI Buildathon. The brief, the first Flask version and the research notebooks are in
[docs/HISTORY.md](docs/HISTORY.md), with a [walkthrough video](https://youtu.be/G9khu1KDEic).

## License

MIT, see [LICENSE](LICENSE).

## Credits

| Work | Licence | How it is used |
|---|---|---|
| [shadcn/ui](https://github.com/shadcn-ui/ui) | MIT | interface components |
| [tweakcn](https://github.com/jnsahaj/tweakcn) Darkmatter theme | Apache-2.0 | colours and theme |
| [Lucide](https://github.com/lucide-icons/lucide) | ISC | icons |
| [design.md](https://github.com/google-labs-code/design.md) | Apache-2.0 | format of DESIGN.md |
| [Sonic Pi samples](https://github.com/sonic-pi-net/sonic-pi/tree/dev/etc/samples) (freesound.org contributors and Arovane) | CC0 1.0 | drums, melody key and effects in the mixer |
| [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) | Apache-2.0 | voice-over |
| [ACE-Step 1.5](https://github.com/ACE-Step/ACE-Step-1.5) | MIT | backing-track library (`training/music_library.ipynb`, not yet in the app) |
