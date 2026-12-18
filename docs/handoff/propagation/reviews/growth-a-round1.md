# Growth family A: independent creative review

Pages: /services/paid-media, /services/local-seo, /services/cro, /services/marketing-analytics,
/services/email-marketing, served at http://localhost:3704 (worktree prop/services-growth-a, commit 3193ea2).
Compared against the originals at :4000, the approved benchmarks at :3000 (/services/seo,
/industries/hospitality-luxury, /), the earlier :3000 /services/paid-media, and Labs at :4100.
Everything below was judged from Playwright screenshots, recordings (webm) and ffmpeg frames in this
folder. Source code was read only to find control names and to explain things already seen.

## 1. Verdicts

| Page | Verdict |
|---|---|
| paid-media | **pass with fixes** |
| local-seo | **pass with fixes** |
| cro | **pass with fixes** |
| marketing-analytics | **pass with fixes** (one hero `must`) |
| email-marketing | **send back** |

The family is a faithful, well-made carry-over of the approved SEO benchmark: same hero, same three-act
"film" with a pausable tool rail, a working instrument, a scope sheet, a fit list, FAQ, rails and CTA.
At 1440 and 390 it sits at the benchmark's length (5.4 to 5.7 desktop screens, 6.3 to 6.6 phone
screens) and comfortably beats the originals (13.6 to 15.2 and 23 to 24.4 screens). The products inside
the films are the strongest work in the family. Google Ads, Ads Manager, the Business Profile merchant
panel, the rank grid, the heatmap, the experiment and the Klaviyo builder all read as the real tools, and
their numbers add up. I checked every total, cost per conversion, the bid-ceiling math, both
sample-size calculations and the confidence intervals: they are correct. That is rare and it is what
makes the pages sound expert.

What holds the family back:
- Two heroes (analytics, email) break the system's H1 rule. Their 10- and 13-word H1s run to four lines,
  so the film falls below the 900px fold.
- Email opens on a near-empty canvas, and its Postmaster panel shows a reputation metric Google has retired.
- The CRO heatmap shrinks a whole web page to 5 to 6px text on a phone.
- Every page has a stranded "How to choose the right partner" link floating in dead space.
- More broadly, five pages plus SEO now share one composition and one flat, one-app-at-a-time film.
  That is within the builder brief, but it falls short of §M ("several things happening at once",
  dimensionality) and of §J §1 ("identical compositions across unrelated services").

## 2. The eight acceptance answers (directive §J.12)

| # | Question | paid | local | cro | analytics | email |
|---|---|---|---|---|---|---|
| 1 | Independently art-directed | yes | yes | yes | yes | no |
| 2 | Real, professionally designed software | yes | yes | yes | yes | no |
| 3 | Proportionate | yes | yes | yes | **no** | **no** |
| 4 | Copy natural and necessary | yes | yes | yes | yes | yes |
| 5 | Phone exceptional (320 to 430) | yes | yes | **no** | **no** | **no** |
| 6 | Motion immediate and purposeful | yes | yes | yes | yes | **no** |
| 7 | Expertise without trying too hard | yes | yes | yes | yes | yes |
| 8 | Belongs on a globally respected company's site | yes | yes | yes | no | no |

Evidence, one line each:
1. Each film is a different product of its trade, not a re-skinned dashboard. Email's Flow act is the
   thinnest scene in the family (a vertical stack of three cards) and opens empty
   (`frames/sheet-first-1440.png`, bottom right).
2. Paid: Google Ads campaign table, "Limited by budget", Target CPA and the Ads Manager delivery table
   are right (`frames/crop-pm-gads-8.png`, `crop-pm-meta-12.png`). Local: the rank grid reads as
   Local Falcon/BrightLocal (`frames/sheet-ls-tabs-1440.png`). Email: Klaviyo's "Placed Order since
   starting this flow" split and `kl._domainkey` are accurate. But the Postmaster panel shows
   "Domain reputation: Medium/High", a dashboard Google retired in Postmaster Tools v2
   (`frames/crop-em-1440-tab2-end.png`).
3. Analytics and email: the H1 is 4 lines at 1440 (5 at 320 for analytics). The film runs from 388 to
   948px, past the fold, and the lead and CTAs float apart (`shots/new-marketing-analytics-1440-s01.png`,
   `shots/new-email-marketing-1440-s01.png`). The other three are 2-line H1s with the film from 304 to 864px.
4. Plain, confident, US spelling. No banned words in visible copy. "We reply with where we would start"
   is good. Nits are listed under should.
5. CRO: heatmap page text measures 6.5px at 390 and 5.2px at 320 (`frames/new-cro-390-tab0-end.png`).
   Analytics: 4-line H1 at 390, 5 at 320. Email: film top at 447px at 390, and what shows of it is an
   empty draft canvas (`frames/sheet-em-390-load.png`). Paid and local are compact, readable and have
   no overflow at any width.
6. Paid, local, CRO and analytics have a complete first frame and beats of 0.7 to 1.1s. Email starts
   from Trigger plus "Add action" on white. All films move by flat horizontal slides: immediate, but
   not the dimensional motion §M asks for.
7. Every calculator is correct and modest ("None of the five is the truth. A holdout test…", "If the
   answer is months, the change is too small"). The CRO "Ahead, and still running" at day 14 shows
   real testing discipline.
8. Paid, local and CRO, once fixed, could stand beside Stripe-grade product marketing. Analytics and
   email cannot until the heroes are fixed.

## 3. Failure patterns (§J.1), with evidence

| Pattern | Found? | Where |
|---|---|---|
| Repetitive bluish-gray app interfaces | No | Each film uses its product's own palette. Light windows on the dark shell. |
| Excessive neon blue/green/yellow | No | No glows on the pages. Status green/red only appears with labels. The header/footer "glow" spans are shared chrome, outside scope. |
| Oversized headings/panels/demos | **Yes, 2 pages** | Analytics and email H1s (58px × 4 lines). Films are 560px desktop and 540px phone, within budget. |
| Fake three-dot browser windows | No | |
| Repetitive dashboards/flows/command centers | **Partly** | Same film chrome (account chip, three tabs with captions, pause) on all five, and on SEO. The content differs, the frame does not. |
| Excessive technical terminology | No | Analytics SQL is real code in a BigQuery editor, which is appropriate. |
| Unnecessary numerical identifiers | No | |
| Decorative section numbering | No | |
| Artificial shimmer | No | |
| Repeated status indicators | Minor | Email Flow header shows "● Live" and a "Live" button side by side (`crop-em-1440-tab0-end.png`). |
| Excessive explanatory captions | Minor | The film tab captions ("Timed to the tin", "Block by block") are a second label on each tab. They are inherited from SEO. |
| Repetitive process tiles | No | The process grid from the originals is gone. |
| Identical compositions across unrelated services | **Yes** | Hero, film, instrument, sheet, fit list, FAQ, rails and CTA are the same on all five (`frames/sheet-reduced-1440.png`). |
| Inconsistent type/radii/spacing | No | Consistent with each other and with the SEO benchmark. |
| Animations too slow | Mostly no | Beats are 0.7 to 1.2s. The first change comes about 2.5 to 3s after `load` on this loaded machine. Email's first meaningful state arrives late. |
| Long, poorly optimized phone layouts | No | 6.3 to 7.0 screens at 320 to 430, at or under SEO's 6.57. |

## 4. Send-backs, ranked

### must
1. **Email: remove "Domain reputation High/Medium" from the Postmaster Tools panel.** Google retired
   the Domain and IP reputation dashboards in Postmaster Tools v2 and replaced them with Compliance
   status (pass/fail on authentication, alignment, one-click unsubscribe, spam rate). Show that view
   instead. It also matches the page's own four checks. An email practitioner will catch this in
   December 2026.
2. **Analytics and email: cut the H1 to at most 8 words on two lines at 1440.** It is 10 words on
   analytics and 13 on email. The whole film must then fit inside 900px (today it ends at 948px) and
   the lead and CTA block must sit level with the headline, as on the other three pages. Analytics
   reaches 5 lines at 320.
3. **Email: give the hero a complete first frame.** At load, at 1440 and 390, the Flow act is a
   Trigger card and an empty dotted canvas. Either open on the built, live flow and animate one change
   (for example the delay 24 → 21 days, or the split), or lead with Deliverability or Segment. The
   Flow act also needs one more real layer (per-message revenue/opens on the email node, or a second
   branch) so it reads as Klaviyo at work, not a wireframe. The builder already flagged it as the
   simplest act.
4. **CRO phone: no reader-facing text below 12px.** The scaled product page in the Heatmap act
   renders at 6.5px (390) and 5.2px (320). Recompose for phone: crop to the price/shipping band at
   full size with the 88/63/41 bands beside it, or draw the page as blocks with only the shipping note
   as real text.
5. **All five: remove the stranded "How to choose the right partner" link.** It sits alone under the
   fit list with about 200px of dead space before Questions (`shots/new-paid-media-1440-s04.png`, top).
   The SEO benchmark has no such orphan. Move it into "Keep reading".

### should
6. **Paid: restore what the earlier :3000 benchmark had and this lost: creative as the hero's visual
   asset.** Directive J describes paid media as "emphasizing visual assets". The old page led with
   three large, appealing ad cuts and a "claimed vs found in your orders" report
   (`shots/sheet-b3000-pm-1440.png`). The new page shows creative only as one small flat illustration
   in the Ads Manager preview. Make the Ads Manager act carry several real-looking creatives (the
   rotation is the point), at a size where they register. The "Ad platforms grade their own homework"
   argument also survives only as one line in the GA4 act. It deserves a sentence of page copy.
7. **Paid: the GA4 act shows things GA4 does not.** The "Platform reported" column and the
   "+ Orders (imported from Shopify)" control do not exist in GA4. Label that card as a Looker Studio
   reconciliation, or keep GA4 to GA4's own purchases and put the order check in the report.
8. **Depth and simultaneity (§M).** Every film shows one flat window at a time and changes act by a
   2D slide. Add at least one layered moment per page where two tools act together. Examples: the
   Google Ads budget save reflected in the GA4 window behind it; a rank-grid cell turning green as the
   Profile update posts; Klaviyo's segment count feeding the flow.
9. **Family sameness.** At least one section per page needs its own composition, so paid → CRO → email
   doesn't feel like one template with swapped words. Options: give the instrument a different layout
   per page, or replace the static scope table on one or two pages with a staged artifact. §K asks
   for art-directed lower sections. Today the lower half is the SEO template's
   table → list → FAQ → rails.
10. **Cadence promises in copy and metadata.** Analytics lead: "check the data every morning".
    Analytics scope: "Weekly report". Paid meta description and Service JSON-LD: "weekly budget pacing
    built in" (pre-existing, also on :4000). Reword without the cadence and keep the intent.
11. **"Where it runs" chips must be platforms.** Not platforms: "Test plan", "Results" (CRO);
    "Segments", "Holdout tests", "DNS records" (email); "Rank grid", "Maps", and GA4 for "Location
    pages" (local); "Test design" (analytics).
12. **CRO data contradiction.** The Results table says 25,310 / 25,310 visitors while "Split held"
    says 25,334 and 25,286. Use the latter in the table.
13. **Analytics: BigQuery fidelity.** "Checks" and "Transfers" are not tabs under the BigQuery query
    editor, and Shopify and Meta loads are not GA4-style exports. Show Dataform assertions (BigQuery's
    own) and a scheduled-loads list, or name the loader.
14. **Local: the Nextdoor mark renders as an illegible lime smudge at 18px**
    (`frames/crop-ls-listings.png`). Use the glyph, not the wordmark. The Reviews act leaves about
    100 to 180px of empty white in both panes at its end state (`frames/new-local-seo-1440-tab2-end.png`).
15. **Email details.**
    - The "Opened Email in the last 90 days" segment ignores Apple Mail Privacy opens. A practitioner
      would use clicks or site activity.
    - At bulk volume, the sender check says nothing about spam rates between 1 and 3 per 1,000. The
      non-bulk path correctly says "above 1 per 1,000, where Gmail suggests staying".
    - "100 g tin" should be a US format (3.5 oz).
16. **Phone tap targets.** Reset/Clear on the instruments are 36px tall. Make them 44.
17. **Word budget.** Paid shows 739 visible words and local 773 at 1440 (budget 700, SEO 664). Trim
    the scope sheet sentences.
18. **Heading order.** An H3 inside the demo ("Campaigns" on paid, "Tervale Plumbing & Air" on local)
    comes before the first H2. Use non-heading elements inside product UIs.
19. **Names and places.**
    - "Halvorne Tea Co." is close to Labs' "Halvarre". Consider another name.
    - 4120 N 24th St, Phoenix is a real street address. Use a number that is obviously not a
      storefront, or keep the street generic.
    - Competitor "Varnell Plumbing": a search found no business of that name, only plumbers in
      Varnell, GA. Acceptable.

## 5. What is strong and should be the pattern

- **Internal arithmetic that holds.** Google Ads rows sum to the header ($24,124 / 612 / $39.42). The
  GA4 reconciliation (941 − 664 = 277) is right. The bid ceiling ($134.40 → $80 → $68 → $1.90 a click)
  is correct. The CRO intervals and sample sizes check out, as does the Looker → attribution cross-link
  (paid search 1,006 orders in both).
- **Instruments that teach.** Bid ceiling, listing check, test length, attribution split and sender
  check are each correct, honest about their limits, and work at 320. The sender check gets the
  Gmail/Yahoo rules right: the 5,000/day bulk threshold, SPF and DKIM, DMARC p=none being enough to
  start, From alignment, one-click unsubscribe honored within two days, and 3 per 1,000 as the
  limit (verified by operating it, `frames/sheet-em-inst.png`).
- **Platform marks drawn in code.** SVG via Simple Icons and hand-drawn Google marks, no logo images.
  Fictional `.example` domains and 555-01xx phone numbers.
- **Reduced motion** shows each act's finished state, and the tabs still work (`frames/sheet-reduced-1440.png`).
- **Length discipline.** About a third of the originals' height, with no loss of SEO metadata.
  Titles, descriptions, canonicals, the three JSON-LD blocks, the FAQ and the industry rails are all kept.
- **Against the originals (:4000).** Every page is far better: the slate dashboards, step pills, mono
  labels and process tiles are gone. Lost and worth keeping: the originals' sharp problem lines
  ("Ad platforms grade their own homework", "Most tests prove nothing at all", "Batch-and-blast is a
  deliverability problem in waiting"). One such line could return as the instrument's lead-in.
- **Against Labs.** Labs earns its quality with one dimensional, lit, real-feeling artifact and almost
  no chrome. These pages are cleaner than before but flatter than Labs and the homepage hero, which
  sits in perspective with several apps live at once. That gap is send-back 8.

## 6. Measurements

| Page | Desktop screens 1440 | Phone screens 390 / 320 / 375 / 430 | Visible words (main, 1440) | H1 px (1440 / 390 / 320) | H1 words, lines 1440 | Film top / bottom 1440 | Film top 390, height | Min text in film (390) | Overflow 320 to 430 |
|---|---|---|---|---|---|---|---|---|---|
| paid-media | 5.63 | 6.56 / 7.04 / 6.70 / 6.37 | 739 | 58 / 37.3 / 32 | 6, 2 | 304 / 864 | 410, 540 | 12px | none |
| local-seo | 5.73 | 6.47 / 6.95 / 6.59 / 6.27 | 773 | 58 / 37.3 / 32 | 8, 2 | 304 / 864 | 356, 540 | 12px | none |
| cro | 5.43 | 6.30 / 6.78 / 6.42 / 6.17 | 663 | 58 / 37.3 / 32 | 9, 2 | 304 / 864 | 319, 540 | **6.5px (5.2 at 320)** | none |
| marketing-analytics | 5.63 | 6.51 / 6.95 / 6.66 / 6.35 | 677 | 58 / 37.3 / 32 | **10, 4** | **388 / 948** | 393, 540 | 12px | none |
| email-marketing | 5.54 | 6.48 / 6.96 / 6.60 / 6.37 | 649 | 58 / 37.3 / 32 | **13, 4** | **388 / 948** | 447, 540 | 12px | none |
| SEO benchmark :3000 | 5.60 | 6.57 | 664 | 58 / 37.3 | 7, 2 | 304 / 852 | | | |
| paid-media :3000 (earlier) | 5.57 | 7.12 | 774 | 60 / 41.2 | | | | | |
| originals :4000 | 13.6 to 15.2 | 23 to 24.4 | 1,900 to 2,400 | | | | | | |

Phone tap targets:
- Film tabs are 109×46 and play/pause is 44×44.
- Checkbox and slider rows are 318×44.
- Reset/Clear are 57×36 (too short).
- Inline text links in body copy are about 17px tall.

## 7. Supporting files (all in this folder)

1. `shots/new-marketing-analytics-1440-s01.png`: 4-line H1, film past the fold.
2. `shots/new-email-marketing-1440-s01.png`: same on email.
3. `frames/sheet-first-1440.png`: first frames at load. Email's is empty.
4. `frames/sheet-em-390-load.png`: email phone load sequence.
5. `frames/crop-em-1440-tab2-end.png`: Postmaster panel with retired "Domain reputation".
6. `frames/new-cro-390-tab0-end.png`: heatmap page text at 6.5px.
7. `shots/new-paid-media-1440-s04.png`: orphaned "How to choose the right partner" link.
8. `frames/sheet-pm-tabs-1440.png`: Google Ads and GA4 acts, start and end.
9. `frames/crop-pm-meta-12.png`: Ads Manager act (creative shown small and flat).
10. `shots/sheet-b3000-pm-1440.png`: earlier :3000 paid page, creative-led.
11. `frames/sheet-ls-tabs-1440.png`: Business Profile and rank grid acts.
12. `frames/crop-cro-1440-tab2-end.png`: CRO results (the strongest act in the family).

Recordings: `video/new-<page>-1440.webm` and `-390.webm`, plus `video/b3000-paid-media-*.webm`.
Logs with interaction timestamps: `frames/*-log.txt`.
