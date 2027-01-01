# 034 Command-line renderer

Status: shipped (issue 70). Part of spec 030, Tue 5 Jan: the agent path.

## Problem
Volume work, the API and coding agents need a video made without a person at a browser. Spec 030 puts DataViz AI where
people now make video, in their agents, and that starts with a command.

## Design
`dataviz render sales.csv --style festive --shape 9:16 --out video.mp4`, in `bin/dataviz.mjs`.

- **Same engine, unchanged.** It reads the file with `buildStory`, plans scenes with `planAd`, adds the Made with
  DataViz AI end card as on free exports, and draws each frame with `drawAd`. No engine file changes.
- **Same gate.** `figureProblems` runs before a frame is drawn; a figure the file doesn't hold exits with code 2 and
  names it.
- **Node canvas, not headless Chromium.** Frames are drawn with `@napi-rs/canvas` (MIT, prebuilt binaries, no system
  libraries) and piped as raw RGBA to `ffmpeg` (H.264, yuv420p, faststart). Headless Chromium would reuse the studio's
  recorder and audio but means a 150 MB browser download and real-time recording; the canvas renders a 32 s Reel in
  about 10 s on two cores. The engine's one DOM need, a second canvas for cuts, is met by an `OffscreenCanvas` shim.
- The video's own typeface (Archivo, from the installed font package) is registered so text measures and wraps as in
  the studio.
- Exit codes: 0 made, 1 bad input, 2 figure check failed, 3 ffmpeg missing or failed.

Not in this phase: voice and music (the studio's voice model and mixer are browser-only), Excel files (save as CSV),
and publishing to npm (that is the owner's). Until then it runs from a clone, or `npx github:Blacksujit/DataViz-AI render`.

## Acceptance
- `npm run test:cli` in CI renders all 30 benchmark shops at 10 fps and one at 30 fps, and `ffprobe` reads each back at
  its planned length (issue 70's done-when). Locally: 31 of 31.
- `tests/cli.test.js`: every shop's plan passes the figure check and ends on the end card; bad input exits 1.

## Benchmark impact
None: the engine is unchanged, so reading, stress and look scores stay as they are.

## Phase 2: agents (shipped)
- `bin/dataviz-mcp.mjs`, an MCP server that speaks the stdio transport itself (JSON-RPC 2.0, one message a line; the official SDK pulls in a package under the JSON licence, which our dependency review refuses), with two tools: `read_sales_file` (the script
  scene by scene and the figure check's verdict, read-only) and `render_sales_video` (calls `render`; output must end
  in `.mp4`; files over 50 MB and Excel files are refused).
- `skills/dataviz/SKILL.md`, an agent skill: show the script first, ask the shape, render, never edit a figure.
- `tests/mcp.test.js` talks to the server over stdio as a client: tool list, a read, errors, and a render where
  ffmpeg is installed.

## Next
Voice and music in Node; an npm package once the owner publishes one.
