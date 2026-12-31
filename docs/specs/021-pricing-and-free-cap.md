# 021 Pricing and the free export cap

**Status:** shipped in code (2026-12-31). Prices are early-access picks, not yet tested with buyers.

## Problem
Unlimited free exports gave nobody a reason to pay, and $149 shown in rupees (about ₹13,000) priced out the Indian
shops we are writing to. Gumroad only allows the done-for-you work (a commission with files delivered on the order);
it refuses paid access to an AI tool used on our own site. Dodo Payments takes software sales once our account is
verified, but refuses custom client work.

## What others do (checked 2026-12-31 on their own pricing pages)
| Tool | Free | First paid plan |
|---|---|---|
| HeyGen | 3 videos a month, up to 1 minute, watermark | $29/month |
| Pictory | 14-day trial: 3 videos, 720p, watermark | $29/month ($25 yearly) |
| InVideo AI | watermark, limited weekly credits | $25/month (about ₹2,075) |
| Flourish | unlimited charts, public and branded | paid removes branding, adds exports |

The pattern: a small free allowance (3 videos is common), then a creator plan around $25 to $30 a month.

## From first principles
- Rendering happens in the viewer's browser, so a free video costs us nothing but hosting. The cap is for conversion,
  not cost.
- We have no accounts or server, so the count lives in the browser (`localStorage`). It is a fair-use limit that a
  determined user can reset; the code is MIT licensed anyway. Enforcing it properly needs sign-in and a server.
- What a business really buys is our time and judgement: brand setup and made-for-you ads. That is what we can sell
  today, on Gumroad.

## Behaviour
- Free: 3 video exports per calendar month per browser. Previews, playback and infographic PNGs stay unlimited.
  The studio shows "N of 3 free videos left this month"; at 0 the Export button is off and links to Pricing.
- Pricing page shows India (₹) or International ($), guessed from the time zone and switchable.

| Plan | India | International | Sold through |
|---|---|---|---|
| Free | ₹0, 3 exports a month | $0, 3 exports a month | studio |
| Creator (soon) | ₹499/month, 30 exports | $12/month, 30 exports | Dodo Payments, after verification |
| Brand setup | ₹2,999 once | $149 once | Gumroad commission (50% now, 50% on delivery) |
| Done for you, 20 ads | ₹9,980/month (₹499 per ad, ₹3,999 minimum) | $249/month ($12.45 per ad, $99 minimum) | agreed directly |
| Distribution partner | $2,500 + 30% of sales | same | agreed directly |

Creator is priced well under the $25 to $30 entry plans above, because we do one job (sales data to video) and want
volume first.

## Acceptance checks
- [x] `node --test tests/quota.test.js`: full allowance on a new browser, one used per finished export, never below
  zero, resets on the 1st, survives corrupt or blocked storage.
- [x] A cancelled export does not use the allowance (the count is taken after the file is saved).
- [x] `npm run build` passes and `/pricing` lists both Gumroad listings.

## Tasks
- [x] `src/engine/quota.js` and tests
- [x] Cap wired into `useStudio.exportVideo`, Editor and classic Steps
- [x] Pricing page with regions, Free cap, Creator (soon), Gumroad links
- [ ] Creator checkout once Dodo verification passes (needs sign-in and a server-side count)
- [ ] Watermark on free exports, if conversion stays low (HeyGen and Pictory both do this)

## Out of scope
Accounts, server-side quota, coupons, yearly billing.
