# 031 Opt-in data sharing for model training

**Status:** approved by the owner (2027-01-01), with the intake judge in place of a person reviewing every item.
Nothing here is built, and no user data is collected, until its security review (phase 2) passes.

## The promise this must keep

The studio says "your file never leaves your device", and for everyone who doesn't opt in that stays exactly true.
Sharing is off by default, is asked for one file at a time, and never changes what the studio does with the file on
the device. The figure check, the local rendering and the free allowance work the same with or without it.

## Why

The story writer and scene models (specs 013, 028) train on briefs the engine makes from synthetic and public files.
Real shops' files would teach them what real exports look like. The only honest way to get them is to ask.

## What the user sees

After an export, below the download, one unticked checkbox:

> **Help improve DataViz AI.** Share this video's story with us for model training.
> [What's shared] [Privacy]

"What's shared" opens a panel that shows, before anything is sent, the exact data in plain words and as a preview.
It gives three levels. The first is the default when the box is ticked, and each level up is its own choice:

| Level | What is sent | What is never sent |
|---|---|---|
| 1. Story (default) | the story facts the engine found (month totals, top-category shares, the peak, the festival week), the script as edited, the style and format chosen | any row of the file, any name, phone, email, address or tax number |
| 2. Story with feedback | level 1, plus the user's own labels: "was this the right story?" and which lines they changed and how | the same |
| 3. The file itself | the file's rows, after the studio drops columns that look personal (names, phones, emails, addresses, GSTIN and PAN), shown to the user first | the dropped columns; the user can drop more before sending |

Level 3 sits apart, under its own heading, with its own unticked box and its own sentence: "This sends your sales
rows. Share only your own business's data."

The panel also says how long it's kept (24 months at most), what it's used for (training and benchmarking DataViz AI's
own models, never sold or passed on), and how to have it removed (the receipt code below).

## What happens when they share

1. The studio builds the payload on the device and shows it. Nothing is sent before the user presses **Share**.
2. It sends the payload once to one endpoint, `POST /api/share`, over HTTPS.
3. The service stores the payload and a consent record: a random receipt code, the time, the level, the version of
   the notice text that was shown, and the app version. It stores no IP address, cookie or account with it.
4. The studio shows the receipt code and a link to remove the data, and keeps both on the device under My videos.
5. If the owner chooses a reward, it is added on the device the same way the free allowance is counted: one extra
   free export for each shared story, at most one a month.

Removal: anyone with the receipt code can delete the data at `/share/remove`. Deletion runs within 7 days, well inside
the 90 days India's rules allow for erasure requests. Data that has already gone into a trained model's weights
can't be taken out of those weights. The notice says so, and the next training run leaves the data out.

## Architecture

This is the first data that leaves the browser, so it gets its own small service and nothing else changes.

| Part | Choice | Why |
|---|---|---|
| Endpoint | a separate app (`share.dataviz.sujit.top`), not the static site | the site stays static and cache-only; the service can be turned off without touching it |
| Storage | a private bucket, encrypted at rest, readable only by the owner's training account | no public reads, no third party |
| Limits | 256 KB for levels 1 and 2, 5 MB for level 3; CSV and JSON only; rate limit per hour | stops abuse and accidental large uploads |
| Consent log | append-only table next to the payloads, keyed by receipt code | proves what was agreed and when |
| Training use | shared data goes into the training set only after it passes the intake checks below; never into the held-out benchmark (spec 028) | keeps the benchmarks honest |

### Intake checks before training (no person on every item)

Each shared item passes two layers before it can join the training set. A person looks only at what they flag.

1. **Code checks:** the payload matches its level's schema; the story's figure check is re-run against the shared
   figures; the personal-column filter is re-run on level 3 files; exact and near duplicates are dropped.
2. **Model judge:** an open-weights model scores each story for whether it is a real sales story, whether its
   wording is clear, and whether any personal detail slipped through (a name, a phone number, an address). It
   never decides a figure. It runs on the owner's own training machine, not a hosted API, so the shared data still
   reaches no third party.

The judge is calibrated the way [spec 032](032-look-judge.md) calibrates the look judge: on generated items with a
known answer (stories with a planted phone number or name, junk text, and clean stories). It is trusted when it
catches at least 95% of the planted problems and wrongly flags no more than 5% of the clean items. Until then, a
person reviews a sample, as first planned. Flagged items are held, never trained on, and deleted with their receipt
code like any other.

The site's content policy gains `connect-src https://share.dataviz.sujit.top`, and nothing else.

## What the law asks (read 2027-01-01)

India's Digital Personal Data Protection Rules were notified on 14 November 2025, with 18 months for phased
compliance. They require a separate, clear consent notice that states the purpose, consent that can be withdrawn at
any time, and erasure requests answered within 90 days ([PIB](https://pib.gov.in/PressReleasePage.aspx?PRID=2190655)).
Visitors in the EU bring the GDPR's equivalent rules. Level 1 and 2 payloads hold no personal data by design. Level 3
can, which is why personal columns are dropped by default and the user sees the rows first. A lawyer's read of the
notice text before launch is the owner's decision.

## Phases

1. **This spec**, approved by the owner on 2027-01-01.
2. **Security review** of the service design: threat model, storage access, the personal-column filter tested on
   the 30 benchmark shops plus files with customer names and phones, and the intake judge calibrated.
3. **Level 1 only**, behind a flag, with the privacy page (#57) updated the same day to say exactly what sharing
   sends.
4. Levels 2 and 3, each after the one before has run for two weeks without a problem.

## What stays with the owner

Approving this spec, the notice wording, the reward, hosting and paying for the service and bucket, the retention
period, and a legal review.

## Acceptance checks

- With sharing off, the browser makes no request carrying any part of the file or story (a browser test watches every
  request during an export).
- The payload a user sees in the preview is byte for byte what is sent.
- A level 1 or 2 payload from each benchmark shop holds no row of the file and no personal column.
- The personal-column filter drops every name, phone, email, address, GSTIN and PAN column in the test files.
- A receipt code removes its data, and the removal is logged.
- The intake judge catches at least 95% of planted personal details and junk stories, and flags no more than 5% of clean ones.
- The figure check, the look benchmark and the speed budget are unchanged with sharing on and off.
