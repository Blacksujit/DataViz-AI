---
name: dataviz
description: Make a narrated-style sales video (Instagram Reel, WhatsApp Status, YouTube Short or wide) from a shop's sales CSV with DataViz AI, on this computer. Use when someone asks for a sales video, a "year in one Reel", or a data story video from a sales file.
---

# DataViz AI: a sales file to a video

DataViz AI turns a sales file into a short video. Code computes every figure from the file; nothing is invented, and
a figure check runs before any frame is drawn.

## What the file needs
A CSV or TSV with a date column and an amount column (Shopify and WooCommerce order exports work as they are). The
full year story needs one calendar year with a stand-out month. Excel files: save as CSV first.

## How to make one
With the MCP server connected (tools `read_sales_file` and `render_sales_video`):
1. Call `read_sales_file` and show the person the script it returns.
2. Ask which shape they post to if they haven't said: 9:16 for Reels, Status and Shorts; 1:1 for feeds; 16:9 wide.
3. Call `render_sales_video` and give them the MP4's path.

Without the server, from a clone of https://github.com/Blacksujit/DataViz-AI after `npm ci`:

```bash
node bin/dataviz.mjs render sales.csv --style kinetic --shape 9:16 --out video.mp4
```

Styles: cinematic, kinetic, classic, daylight, ledger, blueprint, festive. `--review` opens and closes the video as
"Your year in one Reel". `--brand "Shop name"` speaks the name on the last scene. Needs ffmpeg.

## Rules
- Never edit or add figures in the script. If the figure check fails (exit code 2), say which figure and stop.
- The video is silent from here; voice and music are in the studio at https://dataviz.sujit.top/studio.
- The file stays on this computer. Don't upload it anywhere to make the video.
