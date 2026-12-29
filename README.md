<div align="center">

# 🚀 DataViz AI

**Video ads made from your real numbers. Figures stay exact, your data stays in your browser.**

[![Live demo](https://img.shields.io/badge/Live_demo-open_the_studio-35e0a1?style=for-the-badge)](https://dataviz-ai-sujit.fly.dev/studio.html)
![React](https://img.shields.io/badge/React-Vite-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Z-Image-Turbo](https://img.shields.io/badge/Z--Image--Turbo-Hugging_Face-FFD21E?style=for-the-badge&logo=huggingface&logoColor=black)
![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)

<img src="docs/demo.gif" width="300" alt="A generated data ad">

</div>

[What it does](#what-it-does) · [Architecture](#architecture) · [Models](#model-training) · [Research](#research) · [Quick start](#quick-start) · [Roadmap](#roadmap)

## What it does

Paste a sentence or a CSV and get a short video ad and an infographic. Figures are computed in code, so they match
your data.

| | |
|---|---|
| **Input** | A sentence or CSV: shares, rankings, time series; $, ₹, €, £, lakh and crore |
| **Output** | Five-scene video (MP4 or WebM), one-page infographic (PNG), four hook variants |
| **Your brand** | Logo, colour, six looks, three formats, and your product photo with its pixels unchanged |
| **Sound** | Music, captions, English AI voice-over that runs in your browser |
| **Backdrop** | Your photo or clip, or an AI image from a scene description |

It does not yet generate photorealistic video. The plan for generated visuals is
[spec 008](docs/specs/008-data-locked-generation.md).

![The studio](docs/studio.png)

## Architecture

```mermaid
flowchart LR
  subgraph Browser["Your browser"]
    IN[Sentence or CSV] --> S[story.js<br/>facts and chart choice]
    S --> P[ad.js<br/>five-scene plan]
    P --> R[render.js<br/>canvas frames]
    PH[Your photo] --> R
    TTS[Kokoro-82M<br/>voice in a web worker] --> A[audio.js<br/>music and voice]
    P --> TTS
    R --> X[export.js<br/>MP4 or WebM]
    A --> X
  end
  D[Scene description only] --> HF[Z-Image-Turbo<br/>Hugging Face ZeroGPU]
  HF --> R
  R -. next .-> V[Image-to-video shots<br/>spec 004]
  S -. next .-> M[Ad-script model<br/>spec 003]
```

## Model training

```mermaid
flowchart LR
  B[1,800 briefs<br/>from the app's engine] --> T[Teacher<br/>Qwen2.5-7B]
  T --> F{Grounding filter}
  F -- pass --> D[(Training pairs)]
  F -- fail --> X[Rejected]
  D --> L[LoRA on<br/>Qwen2.5-0.5B]
  L --> E[Evaluate on 200<br/>held-out briefs]
```

Run [training/train_ad_script.ipynb](training/train_ad_script.ipynb) on a free T4
([open in Colab](https://colab.research.google.com/github/Blacksujit/DataViz-AI/blob/master/training/train_ad_script.ipynb)).
**Status:** on 200 briefs from three businesses it never trained on, 97% of outputs pass every check in
`eval.py` and 77% of hooks are distinct. The checks confirm that numbers come from the data, not that they are
used correctly: some lines still claim a change that never happened. It has not been compared with the template
by people ([details](docs/specs/003-script-model.md)). The app does not use this model yet.

**Next:** [data-locked generation](docs/specs/008-data-locked-generation.md): an open image model paints the look, a
fidelity gate rejects any image whose bars drift from the data, and our renderer draws all text and figures.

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
npm run dev      # http://localhost:5173
npm test
npm run build
```

| Path | What it is |
|---|---|
| `src/engine/` | Parsing, scene planning, rendering, audio, export |
| `src/components/` | Landing, pricing and studio (React) |
| `training/` | Ad-script model: briefs and notebook |
| `docs/specs/` | Spec-driven plan: what is built next and why |
| `adstudio/` | Python skeleton for the video-model pipeline ([plan](docs/PLAN.md)) |
| `Code-notebooks/` | Model experiments ([audit](docs/NOTEBOOK_AUDIT.md)) |
| `project-system-design/` | Original system design |
| `data/`, `example-prompts/`, `assets-of-app/` | Sample data, prompts and screenshots |
| `legacy/` | The original Flask app |
| `docs/HISTORY.md` | Hackathon brief, first version and notebooks |

## Roadmap

- [x] Data ad studio ([001](docs/specs/001-data-ad-studio.md))
- [x] Photo, video-clip and AI backdrops ([002](docs/specs/002-backdrops.md))
- [ ] Ad-script model in the app ([003](docs/specs/003-script-model.md))
- [ ] Data-locked generated infographics ([008](docs/specs/008-data-locked-generation.md))
- [ ] Product footage and video shots ([005](docs/specs/005-model-quality.md), [004](docs/specs/004-video-shots.md))

## Contributing

Fork, create a branch, add a spec in `docs/specs/` for anything new, run `npm test`, open a pull request.

## Background

Started at the 100x Engineers GenAI Buildathon. The brief, the first Flask version and the research notebooks are in
[docs/HISTORY.md](docs/HISTORY.md), with a [walkthrough video](https://youtu.be/G9khu1KDEic).

## License

MIT, see [LICENSE](LICENSE).
