---
version: alpha
name: DataViz AI
description: Dark studio interface where the user's sales video is the brightest thing on screen. Theme Darkmatter.
colors:
  primary: "#e78a53"
  on-primary: "#121113"
  background: "#121113"
  on-background: "#c1c1c1"
  surface: "#121212"
  surface-muted: "#222222"
  on-surface-muted: "#8f8f8f"
  outline: "#222222"
typography:
  display:
    fontFamily: Geist Mono Variable
    fontSize: 3rem
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: -0.025em
  headline:
    fontFamily: Geist Mono Variable
    fontSize: 1.875rem
    fontWeight: 700
    lineHeight: 1.2
  title:
    fontFamily: Geist Mono Variable
    fontSize: 1rem
    fontWeight: 600
    lineHeight: 1.5
  body:
    fontFamily: Geist Mono Variable
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: Geist Mono Variable
    fontSize: 0.75rem
    fontWeight: 400
    lineHeight: 1.35
rounded:
  sm: 7px
  md: 10px
  lg: 12px
  xl: 17px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
components:
  app:
    backgroundColor: "{colors.background}"
    textColor: "{colors.on-background}"
    typography: "{typography.body}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 36px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-background}"
    rounded: "{rounded.xl}"
    padding: "{spacing.lg}"
  hint:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.label}"
  divider:
    backgroundColor: "{colors.outline}"
    height: 1px
---

# DataViz AI · Product design

## Overview
A shop, café or online seller with a sales export, on a phone, with no editor and little money.
Job: turn that file into a video worth posting, in a few minutes.
It is not a dashboard and not a video editor: no drill-down, no timeline, no layers.

Principles:
1. The video is the interface. It is on screen from the moment the file is read.
2. Show the finding before asking for a choice.
3. Every default is good enough to export.
4. Orange marks the peak and the one next action.
5. A figure that is not in the file is flagged. A model never types one.

## Colors
Theme [Darkmatter from tweakcn](https://github.com/jnsahaj/tweakcn) (Apache 2.0), dark only.
`primary` orange sits next to the video's peak colour. Everything else is neutral so the video carries the colour.
The CSS source is `src/app/(v2)/theme.css`.

## Typography
Geist Mono Variable (open font licence), as the theme ships it. Sentence case. Keep lines short, since a monospace face reads slowly.

## Layout
4 px grid. Phone first at 390 px. At 1024 px and up the editor puts its panel beside the video.
The studio uses the shadcn sidebar, which becomes a drawer on phones.

Screens: landing, new video (upload), findings, editor, exporting, done, pricing.
Flow: upload → findings → editor → export → share. "Try sample sales" skips the upload.

## Elevation & Depth
Flat. Surfaces are separated by 1 px outlines, not shadows.

## Shapes
Controls 10 px, cards 17 px, the video 12 px.

## Motion & Micro-interaction
Only in answer to an action: drawer opens, progress fills. Respect reduced motion. The video carries the spectacle.

## Voice & Content Strategy
Plain words, active voice. A button says what happens: "Make my video", "Download video".
Errors say what is wrong and what to do next.

| Situation | Message and next step |
|---|---|
| No date or amount column | "We need a date and an amount for each sale." Pick the columns. |
| Under 3 months of data | A year story needs more months; offer the ranking or share video. |
| First voice use | State the download size before it starts; offer "No voice". |
| Browser cannot record | Say so on the upload screen. |
| Figure not in the file | Mark the line; block export until fixed. |

## Components
[shadcn/ui](https://github.com/shadcn-ui/ui) (MIT), copied into `src/ui`: button, card, badge, tabs, toggle group, slider, switch, textarea, label, separator, sidebar, sheet, tooltip, skeleton, input, progress. Icons: [Lucide](https://github.com/lucide-icons/lucide) (ISC).
The screens are in `src/components/app`.

## Do's and Don'ts
- Do keep one orange button per screen.
- Do show real frames from the engine, never drawn placeholders.
- Don't add a second accent colour, gradients or shadows.
- Don't show model names or parse details.

## Status and next steps
Live at dataviz-ai-sujit.fly.dev: landing, upload, findings with a style picker, editor, export, ready and pricing.
The previous studio stays at `/classic` until the new one is proven, then gets removed.
The brand name, colour and logo are saved on the device. My videos and accounts are not built, so they are not in the menu.
Export has no cancel button, because the recorder cannot be stopped yet.

Done when a person who has never seen it goes from file to shared video on their own phone without help.
