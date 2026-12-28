# DataViz AI

**Turn a spreadsheet or a sentence into an animated chart video, entirely in your browser.**

![The DataViz AI studio](docs/studio.png)

## Why

Making an animated infographic takes design and motion skills, and updating one is slow.
Generative video models can make pretty frames but are unreliable with figures.
DataViz AI computes every number from your data and draws it as real text and shapes.

## Features

- Paste CSV, TSV or a sentence such as `60% use phones and 40% use laptops`
- Picks a trend line, ranking bars or a donut from the shape of the data
- 16:9, 9:16 and 1:1, in three looks, with an editable headline
- MP4 export where the browser supports it, WebM otherwise
- No upload, no account, no backend
- Optional headline rewrite with the browser's built-in model, when one is available.
  A rewrite containing a number that is not in your data is rejected.

## Quick start

```bash
git clone -b v2 https://github.com/Blacksujit/DataViz-AI.git
cd DataViz-AI
npm run dev     # any static file server works
npm test        # story engine tests (Node 18+)
```

## Architecture

```mermaid
flowchart LR
  A[CSV or sentence] --> B[story.js<br/>parse and analyse]
  B --> C[render.js<br/>canvas frames]
  C --> D[export.js<br/>MediaRecorder]
  B -. optional .-> E[ai.js<br/>on-device model]
  E -. number check .-> B
```

| Path | Responsibility |
|---|---|
| `src/story.js` | Parsing, chart choice, facts and the number guard. No DOM |
| `src/render.js` | Draws one frame from (story, theme, time) |
| `src/export.js` | Records the canvas to a video file |
| `src/ai.js` | Optional on-device headline rewrite |
| `src/app.js` | Studio UI wiring |

## Limitations

- No voice-over yet
- Export records in real time, so keep the tab visible
- Charts use the first numeric column
- It does not generate photorealistic imagery

## Roadmap

- [ ] Voice-over with an on-device speech model
- [ ] Multiple series and multi-scene stories
- [ ] Brand kits (logo, colours, fonts)
- [ ] Local model for story planning (WebGPU)
- [ ] Optional generated backgrounds behind exact charts (needs a GPU service)
- [ ] Fine-tune a small model for headlines, once there is an evaluation set

The earlier Python prototype, built for the 100x Engineers GenAI Buildathon, is on the
[`master`](https://github.com/Blacksujit/DataViz-AI/tree/master) branch.

## Contributing

Issues and pull requests are welcome. Run `npm test` before opening one.

## License

See [LICENSE](LICENSE).
