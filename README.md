# DataViz AI

**Video ads made from your real numbers, in your browser.**

Live: https://dataviz-ai-sujit.fly.dev

![The DataViz AI studio](docs/studio.png)

Paste a sentence or a CSV and get a five-scene infographic ad: hook, headline figure, chart, takeaway and
call to action, with music and an optional English AI voice-over. Every figure is computed from your data
and drawn as text and shapes. It is not a photorealistic video generator.

## Quick start

```bash
git clone https://github.com/Blacksujit/DataViz-AI.git
cd DataViz-AI
npm install
npm run dev      # http://localhost:5173
npm test         # engine tests
npm run build    # static site in dist/
```

## Layout

| Path | What it is |
|---|---|
| `src/engine/` | Parsing, scene planning, canvas rendering, audio, export. No React |
| `src/components/` | Landing, pricing and studio (React) |
| `docs/specs/` | What is built next, and why (start here) |
| `adstudio/` | Python skeleton for the video-model pipeline, see `docs/PLAN.md` |
| `docs/` | Pricing model and model plan |
| `notebooks/`, `legacy/` | The original Python prototype and its experiments, kept for reference |

## Backdrops

Upload a photo, or generate one with FLUX.1-schnell on its public Hugging Face Space. Only your typed
description is sent; free GPU quota is small.

## Limitations

- Export records in real time, so keep the tab visible
- The first voice-over downloads a model of about 90 MB and can take minutes
- Charts use the first numeric column; voice-over is English only

## License

MIT, see [LICENSE](LICENSE).
