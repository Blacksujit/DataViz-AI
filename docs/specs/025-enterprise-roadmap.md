# 025 From MVP to a product businesses can run on

**Status:** plan (2027-01-01). Each item is a GitHub issue; each large item gets its own spec before code.

## Where we are

One person can drop a sales file and get a true, varied, well-laid-out video in the browser, for free, three times a
month. That proves the engine. It does not yet serve the buyers in [spec 011](011-who-pays.md): agencies making
videos for many clients, shops with several branches, and partners who resell it under their own name. They need
reliability they can promise their own customers, teams and brands, volume, and a way to plug it into what they use.

## Rules that do not change

1. **Code owns every figure.** Nothing added here may let a model or a template print a number that is not in the
   data. Every new output path runs the same checks.
2. **Local first.** A solo user never needs an account, and their file never leaves the device. Teams opt in to sync;
   what syncs is brand settings, scripts and finished videos, never the raw file unless they choose to store it.
3. **Open core.** The engine, the studio and self-hosting stay MIT-based. Paid plans sell hosting, team features,
   volume and our time.
4. **Spec first.** Every milestone below opens with a spec that states acceptance checks, as in 023 and 024.

## Milestones

| Milestone | What it gives a business | Exit check | Issues |
|---|---|---|---|
| M1 Trust | It works every time, on the phones our buyers use, and is safe to put in front of clients | real-browser tests and golden frames in CI; WCAG 2.1 AA; security headers; privacy page; exports verified on the supported matrix below | #51 to #60, #45, #47 |
| M2 Teams | Several people, several brands, one place | workspaces, roles, brand kits, review and approval, audit log, SSO, billing | #61 to #68 |
| M3 Volume | Hundreds of videos a month without clicking | batch by column, a command-line renderer, an API with keys, webhooks, monthly schedules, imports from the tools they use | #69 to #77, #17 |
| M4 Partners | Resell it under your own name | self-hosting image, white-label config, a scene plug-in API, a translated interface | #78 to #81, #48 |
| M5 Models | A better look without risking a wrong figure | the scene coder trained on our checks (013 track C), text-free backdrop plates (the plate part of 008 only), more voices | #82, #83, #19 |

Order: M1 first, because every later milestone multiplies whatever breaks. M2 and M3 can run side by side once sign-in
exists. M4 needs M3's renderer. M5 runs in the background on free GPUs and ships only when it beats the hand-written
scenes on spec 024's checks.

## Supported devices for M1

An export passes M1 when it records, plays and uploads on every row, tested on a real device or the vendor's own
emulator. The matrix is reviewed each quarter against the phones our buyers report.

| Platform | Browser | Versions | Devices |
|---|---|---|---|
| Android 12 and later | Chrome | current and previous major | one low-end phone (4 GB of memory or less), one mid-range |
| Android 12 and later | Samsung Internet | current | one Samsung phone |
| iOS 17 and later | Safari | current and previous major | one iPhone that is at least three years old, one current |
| Windows 11 | Chrome, Edge, Firefox | current | one laptop with integrated graphics |
| macOS 14 and later | Safari, Chrome | current | one Apple silicon laptop |

Uploads are checked on Instagram Reels, WhatsApp Status and YouTube Shorts.

## How M5 relates to spec 008

Spec 008 proposed an image model that redraws the chart and a gate that checks its bars. Spec 024's research changed
that: no image model draws a mark, a label or a figure. M5 delivers only the part of 008 that fits: text-free backdrop
plates behind code-drawn charts. A text check (OCR) rejects plates with readable text; OCR can miss stylised or
partial letters, so it lowers the risk rather than removing it. Two more layers carry the rule: a plate never holds a
figure the viewer could read as data, because every figure is drawn by code on top of it, and the acceptance gate adds
a person checking a sample of 100 plates by eye. Spec 008's status says so.

## Architecture for M2 and M3

```mermaid
flowchart LR
  subgraph Browser
    F[Sales file] --> E[Engine: facts, script, scenes]
    E --> R[Renderer: canvas]
    R --> V[MP4]
  end
  subgraph "Optional workspace (M2)"
    B[Brand kits] --- S[Scripts and drafts]
    S --- A[Audit log]
    U[Users, roles, SSO] --- B
  end
  subgraph "Render service (M3)"
    C[CLI and API] --> E2[Same engine in Node]
    E2 --> R2[Headless renderer]
    R2 --> W[Webhook, storage]
  end
  E <-. brand and drafts .-> B
  C -. uses .-> B
```

The engine already runs in Node for the tests and benchmarks (`bench/quality.mjs` draws every scene without a
browser), so a server renderer reuses it rather than forking it. Pixel output needs a real canvas in Node or a
headless browser; that choice is the first part of the renderer's spec.

## What we will not build

Filmed-footage editing, avatars or lip-synced presenters, or a dashboard. Other tools do those; our edge is a true,
narrated data story in seconds.
