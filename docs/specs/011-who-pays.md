# 011 Who pays, and what they need

**Status:** hypothesis (2026-12-29), from published price lists and our reference ad. No customer interviews yet.

## The job we take off an editor's desk

Turning a spreadsheet into a short, narrated, captioned video: finding the story, building animated charts, timing them
to a voice, mixing music, then doing it again for every product, region or month. We do not replace editing of filmed
footage.

## What that costs today

Published figures, mostly from companies that sell editing, so read them as rough:

- Short-form edits: $50 to $400 a video, 1 to 2 days ([Vidico](https://vidico.com/news/video-editor-cost/)).
- Subscriptions: from about $395 a month ([Awesomic](https://awesomic.com/blog/video-editing-services)).

## Who we think buys

| Buyer | Need | Why this fits |
|---|---|---|
| Video and marketing agencies | monthly client report videos, many variants | same structure every time, figures must be exact |
| Small e-commerce and retail teams | "what sold, what to stock" clips and ads | no editor, data already in a CSV |
| Publishers and analysts | data stories for social | accuracy matters more than filmed realism |

## What they need from us

Exact figures; their brand (colours, fonts, logo); editable scenes and script; 9:16, 1:1 and 16:9; a natural voice and
captions; batch from many rows; a price per video well below an edit.

## To find out before building more

Show the reference ad to 5 agencies or shop owners and ask: would you post this, what would you change, what do you pay
for such a video now, what would you pay us?

## Voice pipeline (built in the reference ad)

Script written for the ear, not read from the chart → speech per sentence (Kokoro 82M) → sentence timings drive the
animations and captions → music ducked under speech → loudness normalised.

Next candidates for a more expressive voice: [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS) (Apache 2.0, style by
instruction) and Chatterbox (MIT, emotion control). Both want a GPU; compare by ear on the same script.
