# DataViz AI · Product design

Status: **draft for approval**. No UI code is written from this until it is approved.

## 1. Who it is for, and the one job
A shop, café or online seller with a sales export, on a phone, with no editor and little money.
Job: **turn that file into a video worth posting, in a few minutes.**

It is not a dashboard (no filters, no drill-down) and not a video editor (no timeline, no layers).

## 2. Principles
1. **The video is the interface.** It is on screen from the moment the file is read.
2. **Show the finding before asking for a choice.** "November carried your year" comes before fonts or colours.
3. **Every default is good enough to export.** Editing is optional.
4. **Orange means the peak.** `--peak` marks the figure the story is about and nothing else.
5. **Figures are never typed by a model.** A figure that is not in the file is flagged.

## 3. Flow
```
Start ─▶ Findings ─▶ Look ─▶ Editor ─▶ Export ─▶ Share
  │          │                  ▲
  │          └─ columns wrong? ─┘ fix columns
  └─ try a sample (skips the upload)
```

## 4. Screens (phone first, 390 px)
```
1 START               2 FINDINGS            3 LOOK
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│ DataViz AI       │  │ ‹ Back           │  │ ‹ Back           │
│                  │  │ November carried │  │ Pick a look      │
│ Your sales file, │  │ your year.       │  │ ┌──────┐┌──────┐ │
│ told as a video  │  │                  │  │ │ your ││ your │ │
│ [ playing video ]│  │ ▁▁▁▁▁▁▁▁▁▁█▂     │  │ │ data ││ data │ │
│                  │  │ 1.09M · 3.2×     │  │ └──────┘└──────┘ │
│ [ Choose a file ]│  │ Classic Cars 39% │  │ Night    Daylight│
│ Try a sample     │  │ [ Make my video ]│  │ [ Use this look ]│
│ Stays on device  │  │ Wrong columns?   │  │                  │
└──────────────────┘  └──────────────────┘  └──────────────────┘

4 EDITOR              5 EXPORT              6 DONE
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│ 9:16 ▾    Export │  │ Recording…       │  │ Your video       │
│ ┌──────────────┐ │  │ ┌──────────────┐ │  │ ┌──────────────┐ │
│ │    video     │ │  │ │    video     │ │  │ │    video     │ │
│ └──────────────┘ │  │ └──────────────┘ │  │ └──────────────┘ │
│ ▶ ━━━●────  0:09 │  │ ███████░░░  68%  │  │ [    Share     ] │
│ [1][2][3][4]     │  │ Keep this screen │  │ Save to phone    │
│ Script Look      │  │ open             │  │ Save as image    │
│ Sound  Brand     │  │ Cancel           │  │ Make another     │
└──────────────────┘  └──────────────────┘  └──────────────────┘
```
In the editor, **Script, Look, Sound and Brand open as bottom sheets** over the lower half, so the video stays visible. On wide screens the same sheets become a left panel.

### Web (1280 px)
Same flow and tokens, with the room used to remove steps:
```
1 LANDING                    2 FINDINGS + LOOK            3 EDITOR                         4 DONE
┌──────────────┬─────────┐   ┌─────────────┬──────────┐   ┌────┬─────────┬─────────────┐   ┌─────────┬───────────────┐
│ headline     │         │   │ finding     │ pick a   │   │tool│ panel   │   video     │   │         │ ready         │
│ [file] [try] │  video  │   │ 12 months   │ look     │   │rail│ (script)│ ▶ ━━●──     │   │  video  │ [download]    │
│              │         │   │ fact cards  │ [make]   │   │    │         │ [1][2][3][4]│   │         │ share · image │
└──────────────┴─────────┘   └─────────────┴──────────┘   └────┴─────────┴─────────────┘   └─────────┴───────────────┘
```
- Findings and Look share one page.
- The phone's bottom sheets become the panel beside a tool rail.
- Under 900 px the phone layout applies.
- Pricing is not drawn yet.

## 5. What the user sees and does not see
| Shown | Hidden unless asked | Never shown |
|---|---|---|
| The finding, in one sentence | Drum kit, tempo | Model names |
| The video and its four scenes | Scene length | Parse details, scores |
| Script, look, sound on/off, brand | Columns used | Settings with one sensible value |

## 6. Failure and waiting states
| Situation | Message and next step |
|---|---|
| No date or amount column | "We need a date and an amount for each sale." Pick the columns. |
| Under 3 months of data | Say a year story needs more months; offer the ranking or share video. |
| First voice use | State the download size (about 90 to 330 MB) before it starts; offer "No voice". |
| Browser cannot record | Say so on the start screen, not after editing. |
| Figure not in the file | Mark the line; block export until fixed. |

## 7. Visual system
### Colour
| Token | Hex | Use |
|---|---|---|
| `--ink` | #141B34 | text, stage, selected state |
| `--paper` | #F6F7FB | app background |
| `--card` | #FFFFFF | sheets and cards |
| `--line` | #DCE1EE | borders |
| `--muted` | #545E7A | secondary text |
| `--action` | #2F4BE0 | the one primary button per screen |
| `--peak` | #FFA826 | the peak figure, in app and video |
| `--danger` | #B4233C | errors |

### Type
One family: **Archivo variable** (open font licence, already bundled). It has a width axis, so headlines and big figures go wide (112 to 120%) and body text stays normal.
Scale: 13 · 16 · 20 · 26 · 34 · 56. Figures use tabular numerals. Sentence case throughout.

### Shape and space
4 px grid. Radius: 8 controls, 16 cards, 24 sheets. Touch targets 48 px. Shadow only on sheets and the video.

### Signature
The **twelve-month strip**: twelve bars with the peak in orange. It appears on Findings, as the progress bar while recording, and as the app icon. It is the product's one decoration.

### Interface motion
Only in answer to an action: sheet opens (220 ms), strip bars rise once on Findings, progress fills. Respect reduced motion. The video carries the spectacle.

## 8. Video looks (templates the user picks)
| Look | Character | Status |
|---|---|---|
| Night | dark ground, orange peak (today's style 2) | built |
| Daylight | white ground, ink type, for feeds and decks | to design |
| Poster | flat bold colour from the brand, huge figures | to design |
| Ledger | receipt-paper feel for shops and cafés | to design |

Each look is one set of tokens plus scene drawing code, so a new look does not change the story logic.

## 9. Reuse, not from scratch
| Need | Choice | Licence | Note |
|---|---|---|---|
| Buttons, sheets, tabs, sliders, forms | [shadcn/ui](https://github.com/shadcn-ui/ui) on Tailwind | MIT | code is copied in, so we own it |
| Landing and pricing blocks | [themes.dev free blocks](https://github.com/themesdev/free-shadcn-blocks) | MIT | take sections, restyle with our tokens |
| Interface motion | [Motion](https://github.com/motiondivision/motion) | MIT | sheets and transitions |
| Accent effect on landing, at most one | [Magic UI](https://github.com/magicuidesign/magicui) free set | MIT | not the paid set |
| Icons | [Lucide](https://github.com/lucide-icons/lucide) | ISC | |
| Video motion | our canvas engine | ours | no change |

Not used: **Remotion** (paid licence for companies of 4 or more), **GSAP** (free to use, not open source, not needed), paid template packs.
Licences are from public pages checked on 29 Dec 2026; read each LICENSE file when installing and credit it in the README.

## 10. Build order, after approval
1. Tokens, Tailwind, shadcn components.
2. Start and Findings.
3. Editor with bottom sheets.
4. Export and Share.
5. Landing and pricing.
6. Daylight look.

Each step ends with screenshots at 390 px and 1280 px, then a real Android phone.

## 11. Done when
A person who has never seen it, on their own phone, goes from file to shared video without help. Test with 5 of the first 10 businesses and write down where they stop.
