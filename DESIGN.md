---
version: alpha
name: DataViz AI
description: Bright, phone-first product for small shops. The finished sales video is the hero; the interface stays white and quiet so the video carries the colour. Figma source of truth https://www.figma.com/design/BDfqJLSUfO9ugqaHwyL8oI
colors:
  primary: "#FFB000"
  on-primary: "#111111"
  ink: "#111111"
  ink-muted: "#5C5C5C"
  background: "#FFFFFF"
  surface: "#FAF8F3"
  surface-raised: "#FFFFFF"
  outline: "#E7E3DA"
  accent-soft: "#FFF4D6"
  match: "#15803D"
  match-soft: "#E9F7EE"
  flag: "#B91C1C"
  flag-soft: "#FDECEC"
  focus: "#1D4ED8"
  ad-red: "#E0201B"
  ad-green: "#1E4D3B"
  ad-plum: "#7A1F5C"
  ad-blue: "#1F3FB0"
typography:
  display:
    fontFamily: Hanken Grotesk
    fontSize: 3.5rem
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: -0.03em
  headline:
    fontFamily: Hanken Grotesk
    fontSize: 2.25rem
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: -0.02em
  title:
    fontFamily: Hanken Grotesk
    fontSize: 1.125rem
    fontWeight: 600
    lineHeight: 1.35
  body:
    fontFamily: Hanken Grotesk
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.55
  body-studio:
    fontFamily: Hanken Grotesk
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Hanken Grotesk
    fontSize: 0.75rem
    fontWeight: 500
    lineHeight: 1.35
  figure:
    fontFamily: JetBrains Mono
    fontSize: 1rem
    fontWeight: 700
    lineHeight: 1.2
    fontFeature: '"tnum" 1'
  figure-hero:
    fontFamily: JetBrains Mono
    fontSize: 3rem
    fontWeight: 800
    lineHeight: 1
    letterSpacing: -0.02em
    fontFeature: '"tnum" 1'
rounded:
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  phone: 36px
  pill: 999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
  section: 96px
motion:
  press:
    duration: 90ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0.38, 0.9)
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0.38, 0.9)
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0, 0, 0.38, 0.9)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 1, 0.9)
  file-accept:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0, 0, 0.3, 1)
  finding-reveal:
    duration: 400ms
    delay: 60ms
    timingFunction: cubic-bezier(0, 0, 0.3, 1)
  figure-count:
    duration: 700ms
    delay: 120ms
    timingFunction: cubic-bezier(0, 0, 0.3, 1)
  match-check:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.4, 0.14, 0.3, 1)
  flag-nudge:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0.38, 0.9)
  preview-swap:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0.38, 0.9)
  hero-loop:
    duration: 4000ms
    delay: 0ms
    timingFunction: cubic-bezier(0.4, 0.14, 0.3, 1)
components:
  page:
    backgroundColor: "{colors.background}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
  band:
    backgroundColor: "{colors.surface}"
    padding: "{spacing.section}"
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.background}"
    rounded: "{rounded.sm}"
    height: 44px
  button-buy:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    height: 48px
  button-secondary:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    height: 44px
  drop-zone:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "{spacing.md}"
  chip:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
  chip-match:
    backgroundColor: "{colors.match-soft}"
    textColor: "{colors.match}"
    typography: "{typography.figure}"
    rounded: "{rounded.sm}"
  chip-flag:
    backgroundColor: "{colors.flag-soft}"
    textColor: "{colors.flag}"
    typography: "{typography.figure}"
    rounded: "{rounded.sm}"
  plan-card:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
  plan-card-recommended:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
  phone:
    backgroundColor: "{colors.ink}"
    rounded: "{rounded.phone}"
    padding: "{spacing.sm}"
---

# DataViz AI · Product design

This file is for people and for coding agents. The YAML above is the source of truth for values; the prose says when and why to use them. It follows the [DESIGN.md format](https://github.com/google-labs-code/design.md) (version alpha). The motion tokens are also exported in the W3C format in `tokens/motion.tokens.json`.

## Overview
**Who:** the owner of a shop, café, sweet shop, boutique or online store, usually in India, usually on a phone, with a sales export from their billing app or Excel. Not an analyst and not a video editor.

**Job:** "Give me something worth posting on Instagram and WhatsApp Status this week, from numbers I already have."

**What they need to believe before they try it:** it will look like a real ad, the numbers will be right, their file stays private, and it costs little or nothing.

Principles:
1. **The finished video is the hero.** Show real ads on phones before any explanation.
2. **Let them try it with their own file at once.** The drop zone sits in the first screen, with sample shops for anyone without a file to hand.
3. **Show the finding before asking for a choice.**
4. **Every default is good enough to post.**
5. **A figure that is not in the file is flagged, and export waits until it is fixed.** A model never types a number.
6. **Trust is shown, not claimed:** a real email, payment terms, where the file goes.

## Colors
The pages are white and warm grey (`surface`) so the ads carry the colour.
- `primary` marigold is for buying and the single strongest action on a screen. One per screen.
- `ink` buttons are for ordinary actions such as "Make my video".
- `match` green appears only next to a figure that was checked against the file.
- `flag` red appears only next to a figure that is not in the file.
- `ad-*` colours belong to the videos, never to the interface.

Text must reach 4.5:1 on its background. `match` on `match-soft` is 4.5:1 and `flag` on `flag-soft` is 5.7:1; the brighter greens and reds in the first Figma mockup fail and are replaced by these. Marigold is 1.8:1 as text on white, so it is only ever a fill, with `ink` text on it (10.3:1).

## Typography
Hanken Grotesk sets words; JetBrains Mono sets figures with tabular digits, so money, percentages and dates line up and read as data. Hanken lacks ₹, ✓ and ½: use Inter as the fallback face for those characters, both in Figma and in the CSS font stack.

Sentence case everywhere. Body lines under 70 characters. The studio uses `body-studio` (14px); the site uses `body` (16px).

## Layout
4px grid. Phone first at 390px, desktop frames at 1440px. Sections on the site are separated by `spacing.section` and alternate white and `surface` bands.

Screens: landing, studio (file → story → style → voice and music → download), pricing.
Studio at 1024px and up: steps on the left, the phone preview in the middle, the edit panel on the right. On a phone, the preview stays on top and the panel becomes a sheet.

## Elevation & Depth
Mostly flat, separated by 1px `outline`. Two exceptions: phones cast one soft shadow so the ad reads as a real device, and the recommended plan has a marigold border.

## Shapes
Buttons and chips 8px; cards 16px; phones 36px; filter chips are pills.

## Motion & Micro-interaction
Motion exists to answer an action or to show that something was checked. It never decorates. Durations and curves are based on IBM Carbon's motion tokens ([Carbon motion](https://carbondesignsystem.com/elements/motion/overview/)): the quick "productive" curve for working steps and the softer "expressive" curve for the few moments worth noticing (a finding appearing, a figure passing its check).

Tokens are named for the moment they serve, not for their speed, so an agent picks `finding-reveal` rather than "slow":

| Token | Moment | What moves |
|---|---|---|
| `press` | button or chip pressed | scale to 0.98 and back |
| `state-change` | toggle, tab, selected style tile | colour and border only |
| `surface-enter` / `surface-exit` | sheet, menu, toast | fade and 8px rise; exit is faster than enter |
| `file-accept` | a file dropped on the drop zone | border turns solid, file name slides in |
| `finding-reveal` | "What we found" card appears | fade and 12px rise, then the bar chart grows from zero |
| `figure-count` | the hero figure first appears | counts up to the real value from the file, once |
| `match-check` | a figure passes its check | the green tick draws in |
| `flag-nudge` | a figure fails its check | one 4px horizontal nudge, no repeat |
| `preview-swap` | Reel / Feed / YouTube or style change | crossfade of the preview |
| `hero-loop` | landing phones | the two ads alternate slowly; pauses on hover and when off screen |

Rules:
- Animate only `transform` and `opacity` (and colour for `state-change`), so motion stays smooth on cheap phones.
- Nothing moves without an action except `hero-loop`, which stops after three cycles and has a pause control.
- Feedback within 100ms of every press. If reading the file takes over a second, show progress with rows read, never a spinner alone.
- **Reduced motion:** under `prefers-reduced-motion: reduce`, every token falls back to an opacity change of at most 100ms, `figure-count` shows the final figure at once, `flag-nudge` becomes a static red outline, and `hero-loop` shows one still ad. This follows WCAG's [Animation from Interactions](https://w3c.github.io/wcag/understanding/animation-from-interactions.html) and [web.dev's motion guidance](https://web.dev/learn/accessibility/motion).
- The videos themselves are the product and keep their own motion; the studio's play control always pauses them.

## Voice & Content Strategy
Plain words, active voice, the shop owner's words: "sales file", "best month", "Reel", "Status". A button says what happens: "Make my video", "Choose file", "Download video", "Order on Gumroad".

| Situation | Message and next step |
|---|---|
| No date or amount column | "We need a date and an amount for each sale." Pick the columns. |
| Under 3 months of data | A year story needs more months; offer the best-week or top-seller video. |
| First voice use | State the download size before it starts; offer "No voice". |
| Figure not in the file | "4.5× is not in your file. Did you mean 3.2×?" Export waits. |
| Free videos used up | Say how many are left before the last one, and when the count resets. |

Sample shops and sample figures are always labelled as samples.

## Components
| Component | Notes |
|---|---|
| `drop-zone` | dashed `outline`, file icon, one line on accepted files, `button-buy` "Choose file" |
| `phone` | ink frame around a real engine frame, never a drawn placeholder |
| `chip-match` / `chip-flag` | wraps the figure inside a voice-over line |
| `plan-card` / `plan-card-recommended` | price in `figure`, one icon per video included, one action |
| trust row | four items: figures from your file, file stays with you, pay half up front, a person replies |

## Do's and Don'ts
- Do keep one marigold action per screen.
- Do label sample shops and sample figures.
- Do use purpose-named motion tokens, never raw durations in components.
- Don't use gradients, glows or a second accent colour in the interface.
- Don't animate on scroll for its own sake, or loop anything except the hero.
- Don't show model names or parse details.
- Don't claim customers, ratings or sales the product doesn't have.
