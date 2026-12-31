# Pricing model (early access, not yet tested with buyers)

Assumptions: our time costs $25/hour; a done-for-you ad takes 20 minutes. Rendering happens on the
viewer's device, so compute per video is $0. Hosting is two Fly shared-cpu-1x 256MB machines,
about $4/month, plus egress.

| Plan | Price | Cost basis | Gross margin |
|---|---|---|---|
| Free (3 exports a month) | $0 | hosting only | none (acquisition) |
| Creator (soon) | $12 / ₹499 a month | hosting only | high once live |
| Brand setup | $149 once, ₹2,999 in India | 4 h = $100 | 33% abroad; India is priced for volume |
| Done for you, 20 ads | $249/month | 6.7 h = $167 | 33% |
| Distribution partner | $2,500 + 30% of sales | 80 h localisation = $2,000 | 20% on setup |

Market reference: self-serve AI video tools such as Creatify and Pictory sell entry plans for
roughly $15 to $39 a month, so we do not charge for self-serve until it does more than they do.

Risk: the repository is MIT licensed. Anyone, including a partner, may run or resell the code.

Current plans, regional prices and the free cap: [spec 021](specs/021-pricing-and-free-cap.md).
