# 017 · Next.js front end, phones first

Status: steps 1 to 4 are live (2026-12-30). Offline use is built. The Android package is not started; real phones are untested.

## Why
Most of the videos are for phones, and the people who post them work on phones.

## Scope, in order
1. Move `/`, `/pricing`, `/studio` to the Next.js app router. Static export: the same nginx image serves it, no Node server.
2. Old links (`/studio.html`, `/pricing.html`) keep working.
3. Phone layout: preview on top, tools in a bar at the bottom, touch targets of 44 px or more.
4. Installable from the browser (web app manifest).
5. Later, after real users: offline use (service worker), then an Android package.

The engine (`src/engine`) does not change. It stays framework-free so the Android app can reuse it.

## What runs where
| Work | Where |
|---|---|
| Reading the CSV, computing figures, drawing, recording | the user's device |
| Voice (Kokoro-82M) | the user's device; first use downloads about 90 to 330 MB |
| Music tracks | made in advance, shipped as files |
| Training | cloud GPUs only |

## Done when
- `npm test` and `npm run build` pass.
- At 390 px wide: no sideways scrolling, a sample opens, edits apply, a video records.
- Not covered by an automated check: real phones (Android Chrome, iOS Safari).
