# 029 Go to market: who we reach first, where, and how we know it worked

**Status:** plan (2027-01-01). Product Hunt, Canva and Shopify rules below were read on that day from their own pages, linked. The other
platforms are listed with their submission pages; read each one's rules on the day of posting. Targets are the
owner's to set; this spec fixes what gets measured so they can be.

[Spec 026](026-problem-and-scale.md) says who has the problem. This spec says how they hear about DataViz AI, in what
order, and what has to be true before each step. The rule from spec 028 holds here too: no step ships slop. Every
claim on a listing is one the product already keeps, and every example video comes from a real file with its owner's
permission. No invented testimonials, reviews or numbers.

## Who we reach first

| Order | Who | Why first | Where they already are |
|---|---|---|---|
| 1 | Freelance editors and small social agencies | they make data videos by hand every month, and pay for time saved | Product Hunt, X, LinkedIn, Fiverr and Upwork, agency Slack and Discord groups |
| 2 | Shop owners in India | the Reel and Status format and the festival stories are built for them | WhatsApp, Instagram, Tally and Vyapar users (their exports are #116), accountants who file their books |
| 3 | Developers and open-source users | stars and contributors make every later step cheaper | GitHub, Hacker News, Peerlist, DevHunt, open-source directories |
| 4 | Sales teams and chains | the enterprise plan (spec 025, milestone M3) | Shopify and Canva marketplaces, direct outreach |

## The one line, and the proof behind it

**Your sales file, turned into a narrated Reel. Every number comes from your rows.**

The proof is product, not copy: a sample that plays in one tap with no upload, the figure check refusing a figure
the file doesn't back (its known gap, a bare 100, is #142), and the file staying on the device. A listing says only these three things and the price.

## Channels, in launch order

| Step | Channel | What it takes | Whose |
|---|---|---|---|
| A | Launch week, open-source first: Show HN, Peerlist Launchpad, DevHunt, OpenAlternative | the readiness gate below; the repo's social preview (#103) | posting is the owner's |
| B | Product Hunt, about a week after A, so A's feedback is fixed first | the [launch kit](../launch/product-hunt.md): name up to 40 characters, tagline up to 60, description up to 500, a 240×240 logo, gallery images at 1270×760, a maker comment up to 5,000, video by YouTube or Loom link; it goes live at 12:01 AM Pacific (1:31 PM IST in winter, 12:31 PM in summer) ([Product Hunt](https://help.producthunt.com/en/articles/17834537-4-build-your-product-page)). Asking for upvotes breaks its rules, so every post asks for feedback. The account's last launch had no one arriving on the day; the kit's "Before launch day" list fixes that | the owner's account |
| C | Directories, spread over the two weeks after B (submission pages below) | the same kit, reworded per site | the owner's |
| D | Selling where buyers look: Gumroad (live), a Fiverr and Upwork gig for the Brand setup plan | the [gig text](../launch/gig.md), once the owner adds how buyers' files are stored and deleted | the owner's accounts |
| E | Built into the product: an end card on free exports (#133), sharing straight to WhatsApp and Instagram (#136), a page per kind of business (#137), a first-visit guide (#140), a changelog (#139) | those issues | contributors and us |
| F | Marketplaces: a Canva app that turns a sheet into a video on the page (#132); a Shopify app that reads orders (#75) | Canva reviews every public app, asks that a listing carry no outside links, and recommends free apps ([Canva](https://www.canva.dev/docs/apps/submission-checklist)). Shopify requires identity verification and removes apps with no installs after six months ([Shopify, Nov 10 2026](https://shopify.dev/changelog/posts/shopify-app-store-submission-requirements-build-grow-then-expand)) | specs first; accounts and terms are the owner's |

### Submission pages for steps A and C

From a [list checked in June 2026](https://dev.to/_41cda9e439997374d9a9f/i-manually-checked-100-startup-launch-directories-here-are-16-free-ones-to-start-with-1mgg);
each is free to start.

| Where | Submit at | For |
|---|---|---|
| Peerlist Launchpad | https://peerlist.io/launchpad | developers, indie products |
| DevHunt | https://devhunt.org/ | developer tools |
| OpenAlternative | https://openalternative.co/submit | open-source products |
| BetaList | https://betalist.com/submit | early products |
| Uneed | https://uneed.best/submit-a-tool | indie, SaaS, AI |
| MicroLaunch | https://microlaunch.net/ | small SaaS |
| SaaSHub | https://www.saashub.com/submit | SaaS |
| Futurepedia | https://www.futurepedia.io/ | AI tools |
| Indie Hackers | https://www.indiehackers.com/products | indie builders |

Show HN posts follow Hacker News' own guidelines: the thing must be something people can try.

## Readiness gate before step A

1. A visitor sees a real video play on the landing page within three seconds, with no upload.
2. An examples gallery shows one video per kind of business, each with the sample file that made it (#135).
3. Every page has a link preview image, so a shared link shows the product in WhatsApp and on X (#134).
4. The privacy page says exactly what leaves the device (#57).
5. The funnel below is being counted (#138).
6. The figure check has no known gap: a bare 100 is checked like any other figure (#142, fix in #145).

## What we measure

A weekly line in `docs/growth.md`. The first five are counted on the site without cookies or personal data (#138; the
tool is the owner's choice):

| Step | Counted as |
|---|---|
| Visit | a page view on dataviz.sujit.top |
| Try | the studio opened, with a sample or a file |
| Preview | the first preview frame drawn |
| Export | a video downloaded |
| Pricing | a click on a pricing page button |
| Orders (reported by the owner, not counted on the site) | paid orders on Gumroad, Fiverr and Upwork |
| Reach | GitHub stars, and launch-page comments answered within a day |

## What stays with the owner

Posting anywhere under his name, the Product Hunt account and launch date, marketplace and gig accounts and their
terms, the analytics tool, prices, and the targets for each number above.

## Acceptance checks

- The readiness gate passes on the live site before step A.
- The launch kit's text is within every field limit above, and each claim in it is true of the live product.
- `docs/growth.md` has a line for each week from step A on.
