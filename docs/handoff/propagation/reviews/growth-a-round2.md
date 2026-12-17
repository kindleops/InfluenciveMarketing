# Growth family A: re-review (round 8)

Pages: /services/paid-media, /services/local-seo, /services/cro, /services/marketing-analytics and
/services/email-marketing. Served at http://localhost:3704 from worktree prop/services-growth-a, commit
d7a7091 (`.next/COMMIT` matches). There are eight fix commits since 3193ea2.

Everything below was judged from Playwright screenshots, recordings and ffmpeg frames in this folder.
I read source only to explain things I had already seen.

The machine's load average was about 50 on 4 cores. Absolute load-to-first-motion times are therefore
inflated: about 3 s here. Beat lengths from source are 0.7 to 1.1 s.

The :4000 originals, Labs and the :3000 benchmark shots were reused from round 7
(`../../review7/growth-a/shots/`), since those servers have not changed.

## 1. Verdicts

| Page | Verdict | Why, in one line |
|---|---|---|
| paid-media | **pass with fixes** | The film is now creative-led in act 2 and layered in act 3, and every number holds. The ad art itself is generic flat clip-art, a clear step down from the approved :3000 Hesper set. |
| local-seo | **pass with fixes** | Strong and real: Business Profile, rank grid and Maps reply over reviews. Only the 320px tab label and the word count need work. |
| cro | **pass with fixes** | The heatmap phone text is fixed. But on the phone the Test act cuts the tested change in half, and the heatmap crop puts its key line at about 2.3:1 contrast. |
| marketing-analytics | **pass** | The 2-line H1 fixed the hero. BigQuery, Looker (with the Google Ads change-history card on top) and GA4 attribution read as real. What remains are shoulds. |
| email-marketing | **pass with fixes** (was send back) | The hero is fixed and the Klaviyo flow is now a real flow. The Postmaster compliance list has no side padding, so icons touch the divider and "Compliant" runs into the window edge. At 320 the tabs and the DNS overlay clip. |

The family moved a long way. All five heroes now have a 2-line H1 with the film inside the fold
(304 to 864px). Each film has a complete first frame. Each has at least one layered moment where a
second tool sits over the first:
- Looker report over GA4 (paid)
- Google Maps card over reviews (local)
- Theme editor over results (CRO)
- Google Ads change history over Looker (analytics)
- DNS window over Postmaster (email)

The scope sections now have five different compositions: grid, side list, table, pipeline and
staggered columns. Remaining blockers are small and concrete. Most are clipping at the phone or
panel edges, plus the paid ad art.

## 2. The eight acceptance answers (directive §J.12)

| # | Question | paid | local | cro | analytics | email |
|---|---|---|---|---|---|---|
| 1 | Independently art-directed | yes | yes | yes | yes | yes |
| 2 | Real, professionally designed software | yes | yes | yes | yes | yes |
| 3 | Proportionate | yes | yes | yes | yes | yes |
| 4 | Copy natural and necessary | yes | yes | yes | yes | yes |
| 5 | Phone exceptional (320 to 430) | yes | **no** (320) | **no** | yes | **no** |
| 6 | Motion immediate and purposeful | yes | yes | yes | yes | yes |
| 7 | Expertise without trying too hard | yes | yes | yes | yes | yes |
| 8 | Belongs on a globally respected company's site | **no**, until the ad art is lifted | yes | yes, once phone is fixed | yes | yes, once Postmaster is fixed |

Evidence:
1. Each film is its trade's own tool set, and each scope section now has its own layout
   (`frames/sheet-lower-1440.png`).
2. **Paid.** Google Ads totals hold ($24,124 / 612 / $39.42, budget $890/day after the move).
   The save toast reads "$120.00 a day moved from Competitor terms to Non-brand". Meta learning shows
   "9 of 50 results". The Looker reconciliation holds (941 / 699 / 664, 277 unbacked).
   Files: `frames/crop-pm-1440-gads-end.png`, `crop-pm-1440-ga4-end.png`.
   **Email.** The Klaviyo flow is real: trigger filter, a weekday send window, "Placed Order zero
   times since starting this flow", Yes 2,148 + No 1,027 = 3,175 entered, and per-email
   Delivered / Clicked / Placed Order / Revenue (`frames/new-email-marketing-1440-tab0-end.png`).
   **Analytics.** GA4 "Advertising › Attribution › Conversion paths" is the real report path.
   **Local.** The rank grid counts are right (35 points, 8 in the top 3).
3. All H1s are 2 lines at 1440 (6 to 9 words). Films run 304 to 864px. Desktop is 5.2 to 5.5 screens.
4. Plain US English. No banned words in visible copy. The only "guarantee" is the local FAQ question
   "Can you guarantee a spot in the map pack? No." (pre-existing SEO content, answered in the negative).
5. **CRO 390.** The Test act's animated end state cuts "Free shipping over $35 · $5 under" in half
   (`frames/crop-cro-390-test-clip.png`); reduced motion shows it whole. The phone heatmap is flush
   to the left edge, its shipping note sits at about 2.3:1 contrast, and the "41 in 100" pill is
   half-hidden (`frames/crop-cro-390-heat.png`).
   **Email.** Postmaster statuses touch or clip the right edge at 390 and 1440. At 320 the
   "Segment" tab is clipped by "Inbox" and the DNS overlay truncates to "CNA…"
   (`frames/crop-em-390-postmaster-edge.png`, `crop-320-email-local.png`).
   **Local 320.** "Reviews" runs into its tab edge.
   Everything else is 12px or larger, with no horizontal overflow at 320, 375, 390 or 430.
6. Complete first frames on all five (`frames/sheet-first-1440.png`). Counts animate. Beats are
   0.7 to 1.1 s. Act changes are still a flat cross-slide.
7. The instruments and films stay correct and modest. See §6 for the one CRO inconsistency.
8. Paid's creative is the thing a founder will compare with the approved Hesper hero
   (`../../review7/growth-a/shots/b3000-paid-media-1440-s01.png`). It loses that comparison
   (`frames/crop-pm-1440-ads.png`).

## 3. The six extra lines (§K / §L / §M)

| Line | Verdict | Evidence |
|---|---|---|
| Dimensionality | **partly** | Every film now stacks a second tool window over the first, with the frame shadow (paid Looker over GA4, local Maps over Reviews, CRO theme editor over Results, analytics change history over Looker, email DNS over Postmaster). There is still no perspective, staging or material depth beyond one flat plane plus a card. Flatter than the homepage hero. |
| Product identity | **yes** | Google Ads, Meta Ads Manager, GA4, Looker Studio, Business Profile, a Local Falcon-style grid, Google Maps, Klaviyo, Postmaster Tools, BigQuery and a CRO test tool. Each is drawn in its own chrome and palette. |
| Premium motion | **partly** | Counts tween, the Google Ads budget popover saves to a toast, the Meta toggle switches off, and the Postmaster rows flip state by state. Act-to-act is still a 2D slide, and the Segment act still builds from "Add a condition" on an empty canvas. |
| Art-directed lower sections | **partly** | The scopes now have five different compositions (`frames/sheet-lower-1440.png`). They are still static light panels with no entry motion or living detail. The instrument is the only living lower section. This matches the approved SEO benchmark's lower half, so it is not a blocker. |
| Compact readable phone | **partly** | 6.30 to 6.48 screens at 390, at or under SEO's 6.57, and 12px or larger everywhere. Clipping remains on CRO (test act, heatmap), email (Postmaster status, 320 tabs and DNS overlay) and local (320 tab). |
| Commercial commitments | **yes, none** | No prices, terms, cadences or timelines in visible copy. The analytics "every morning" and "Weekly report" are gone. Paid's meta description and Service JSON-LD still say "weekly budget pacing built in". That comes from the shared content file the orchestrator fixes at merge, so it is not counted here. |

## 4. Previous `must` items

| # | Round-7 must | Status | Evidence |
|---|---|---|---|
| 1 | Email: remove the retired "Domain reputation" and show the Postmaster v2 compliance view | **Fixed**, with a new layout bug | Domain reputation is gone. A compliance status list with an overall verdict and a dated update replaces it (Nov 30 → Dec 3 → Dec 7, inside Google's "up to 7 days"). See §6 for fidelity and the new padding bug. `frames/new-email-marketing-1440-tab2-end.png` |
| 2 | Analytics and email: H1 of 8 words or fewer, 2 lines, film inside 900px | **Fixed** | "One set of numbers. Everyone works from it." (8) and "Email worth opening. Delivered to the inbox." (7). Both are 2 lines and the film ends at 864px. `shots/new-marketing-analytics-1440-s01.png`, `new-email-marketing-1440-s01.png` |
| 3 | Email: complete first frame, plus a real layer in the Flow act | **Fixed** | Frame 0 shows the built, live flow (trigger, delay, split, email node with stats, exit) beside the rendered email. The act then edits the delay 24 → 21 days against a reorder histogram. `frames/sheet-em-1440-load.png`, `sheet-em-390-load.png` |
| 4 | CRO phone: no reader text under 12px | **Fixed** for size, **new problems** | Smallest film text is now 12px at 390 and 320 (`dims.out`). The phone crop introduced the edge-flush, low-contrast and half-hidden pill problems, and the Test act clip. See must 2 below. |
| 5 | Remove the stranded "How to choose the right partner" link | **Fixed** | It is now inside "Keep reading › Related" on all five pages (`shots/new-paid-media-1440-s04.png`). |

Round-7 shoulds:

| # | Should | Status |
|---|---|---|
| 6 | Paid: creative as the hero asset | **Partly.** The Ads Manager act is now a five-creative rotation with toggle-off, a new cut and learning. The film still opens on Google Ads, and the art is generic (must 1). |
| 7 | Paid: GA4 showing non-GA4 data | **Fixed.** GA4 shows only realtime and traffic acquisition. The platform / GA4 / Shopify reconciliation lives in a separate report card, marked only by the Looker logo (should). |
| 8 | Depth and simultaneity | **Partly fixed** (see §3). |
| 9 | Family sameness | **Partly fixed.** Five scope layouts now. Hero, film chrome, fit list, FAQ and rails are still shared, as on the benchmark. |
| 10 | Cadence promises | **Fixed** in page copy. The paid metadata comes from the shared file. |
| 11 | "Where it runs" chips must be platforms | **Fixed.** |
| 12 | CRO visitor contradiction | **Fixed.** The day-19 table shows 25,341 / 25,309. |
| 13 | BigQuery fidelity | **Not fixed.** "Results / Transfers / Checks" tabs are still under the editor. |
| 14 | Local Nextdoor mark, Reviews empty space | **Fixed.** Green glyph, and the Maps card fills the pane. |
| 15 | Email details | **Fixed.** "Clicked Email" in the last 90 days, the 1 to 3 per 1,000 note, and "3.5 oz tin". |
| 16 | Phone Reset/Clear at 44px | **Fixed** on phone. Still 57×36 at 1440, which is acceptable. |
| 17 | Word budget | **Partly.** Paid 703 and local **757** (budget 700). |
| 18 | Heading order | **Fixed.** H1 → H2 → H3, with no H3 inside the demos. |
| 19 | Names and places | **Fixed:** the real Phoenix address is gone ("4120 N Quillmar Pkwy"). **Not fixed:** "Halvorne" is still close to Labs' "Halvarre". |

## 5. Failure patterns (§J.1)

| Pattern | Found? | Where |
|---|---|---|
| Bluish-gray app interfaces | No | Light product chrome in each tool's palette. |
| Neon | No | The fire glow inside the paid "Last pour of the night." ad is content, not UI. |
| Oversized headings or demos | No | All H1s are 2 lines. Films are 560px desktop and 540px phone. |
| Fake three-dot windows | No | |
| Repetitive dashboards | Partly | Same film chrome on all five, as on the SEO benchmark. |
| Excessive terminology | No | |
| Numerical identifiers | No | |
| Section numbering | No | |
| Shimmer | No | |
| Repeated status indicators | Minor | Email "● Live" next to "Saved"/"Save" (acceptable, it is Klaviyo's own header). Local "6 of 6 match the profile" can show in a red pill at 320 mid-transition. |
| Excessive captions | Minor | The tab sub-captions are inherited from SEO. |
| Process tiles | No | |
| Identical compositions | Reduced | Scope layouts now differ. The rest is shared by design. |
| Inconsistent type, radii or spacing | **Yes, email** | The Postmaster list ignores its 16px side padding: icons sit on the pane divider and the status column runs into the window edge (`frames/crop-em-1440-postmaster-edges.png`). The paid fifth ad card's selection ring touches the frame edge (`frames/crop-pm-1440-card5.png`). |
| Animations too slow | No | |
| Long phone layouts | No | 6.17 to 6.48 screens at 390 and 430. |

## 6. Accuracy checks

**Postmaster Tools v2 compliance view.** Checked against Google's help pages "Postmaster Tools
dashboards" (support.google.com/mail/answer/14668346) and "deprecation of the old Postmaster Tools
interface" (answer/16594218), read 17 Dec 2026.

Right:
- It is a compliance status view, not reputation. Google is retiring the Domain and IP Reputation
  dashboards in v2.
- It is reported for the primary domain (halvorne.example), while mail is sent from
  send.halvorne.example. This matches "applies to primary domains only".
- The update lag fits Google's rolling multi-day average.
- The spam limit of 3 per 1,000 is correct.

Not as Google draws it:
- Google's status labels are **"Compliant", "Needs work" and "No data found"**. The page uses
  "Not compliant".
- Google's rows are:
  - all senders: "SPF and DKIM authentication", "DNS records", "Message formatting", "Encryption",
    "User-reported spam rate";
  - bulk senders: "DMARC authentication", "One-click unsubscribe", "Honor-unsubscribe".
- The page shows "DMARC alignment" as a separate row (Google has none), "TLS" instead of
  "Encryption", and "Spam rate" with a number (Google's compliance row shows only a state). It omits
  DNS records, Message formatting and Honor-unsubscribe.

Fix the labels and row names (should). The substance is right, and the retired dashboard is gone.

**Klaviyo.** The flow, conditional split, trigger filter, weekday delay window, segment conditions
("What someone has done", "Properties about someone", "If someone can or cannot receive email
marketing") and email-node metrics are faithful.

Two small inventions:
- The segment's per-condition funnel bars. Klaviyo shows one estimate.
- A data mismatch. The histogram caption says "On day 21, four in five buyers have yet to reorder".
  But the split shows 1,027 of 3,175 (32 in 100) already reordered at day 21, which is about two
  in three yet to reorder. Make them agree (should).

**GA4 vs Looker Studio vs Shopify.**
- Paid: GA4 holds only GA4 data (realtime purchases with source/medium, traffic acquisition). The
  three-way reconciliation is a separate report card with the Looker Studio mark. Label it
  "Looker Studio" in text so a viewer reads the handoff (should).
- Analytics: the Looker report holds blended sessions, orders and revenue. The Google Ads change
  history comes from Google Ads. Attribution is GA4's own Conversion paths.
- Shopify orders appear only via BigQuery (`shopify.orders`) and the Looker blend. Correct homes.

**CRO statistics.** Every reading's interval recomputes to within 0.1 to 0.3 of what is shown:
- day 9: −1.0 to +11.2 (I get −1.1 to +11.3)
- day 14: +1.1 to +10.9
- day 19: +2.2 to +10.6

The page calculator is a correct two-proportion sample size (30 → 33 per 1,000 gives 53,209, which
I reproduced).

**But the film contradicts the calculator twice:**
1. "25,300 visitors on each side … enough to catch +6 per 1,000 from 62" uses baseline-only
   variance. The page's own calculator formula gives **26,497** for 62 → 68 at 80 in 100 power.
2. The test runs **19 days**, while the calculator tells the reader to "run it for N full weeks so
   every weekday counts the same".

Make it about 26,500 a side and 21 days (3 full weeks at about 1,262 a side a day). Cheap fix
(should, rank 1).

## 7. Send-backs, ranked

### must
1. **Paid: give the ads real art direction.** The Ads Manager rotation is the right idea, but the five
   creatives are flat stock-style illustrations (mug, mountains, pots, campfire). They have no brand
   mark, no consistent type, no product name and no offer, so they read cheaper than the approved
   :3000 Hesper set (`frames/crop-pm-1440-ads.png` vs
   `../../review7/growth-a/shots/b3000-paid-media-1440-s01.png`). To fix:
   - Give Kestova a brand system on every ad: wordmark, one display face, a fixed palette.
   - Draw the cookware as product with weight and light (like the Hesper cans), not as icons.
   - Add a duration badge on the "15s" video cut and a dot strip on the carousel.
   - Let the new "Fireside pour" ad open in Meta's preview pane at about 300px so one creative
     registers at hero scale.
   - Keep the card's selection ring inside the frame.
2. **CRO phone: show the change and keep the heatmap legible.**
   - In the Test act at 390, the Variation B card cuts "Free shipping over $35 · $5 under" in half in
     the animated end state (`frames/crop-cro-390-test-clip.png`; reduced motion is fine). Give the
     card its full height, or scroll the card to the change.
   - In the phone heatmap, add the page's left padding back.
   - Keep the shipping note (the finding) at 4.5:1 or better over the overlay. Today it is about
     2.3:1.
   - Keep the "41 in 100" pill clear of the findings panel (`frames/crop-cro-390-heat.png`).
3. **Email: fix the Postmaster list layout at every width.** The `.checks` list's `padding: 0 16px`
   is not applied, probably because a global `ul[role=list]` reset overrides it. Result: status
   icons sit on the pane divider and "Compliant" / "Not compliant" run into or past the window edge
   at 1440, 390 and 320 (`frames/crop-em-1440-postmaster-edges.png`,
   `crop-em-390-postmaster-edge.png`).
   At 320 also:
   - stop the "Segment" tab label being covered by "Inbox";
   - let the DNS overlay show the record type in full instead of "CNA…", or drop the Name column
     on phone (`frames/crop-320-email-local.png`).
   Rename to Google's wording while in there (should 2).

### should
1. **CRO:** make the planned sample about 26,500 a side and 21 days, so the film obeys the page's
   own calculator and its "full weeks" rule (§6).
2. **Email:** use Google's compliance vocabulary:
   - statuses "Compliant" / "Needs work";
   - rows "SPF and DKIM authentication", "DMARC authentication", "Encryption",
     "User-reported spam rate" (state only), "One-click unsubscribe", "Honor-unsubscribe";
   - drop "DMARC alignment" as its own row.
   Make the histogram caption agree with the split (about two in three yet to reorder at day 21).
3. **Paid:** label the reconciliation card "Looker Studio" in text. Consider opening the film on the
   Ads Manager act, since creative is what the page is about.
4. **Local 320:** "Reviews" runs into its tab edge. Shorten it to "Reviews" with a smaller icon gap,
   or cut the icon on phone. The reviewer name wraps "Marisol / R." beside "Just / now". Cut the
   word count from 757 to 700 or fewer (the scope sentences).
5. **Analytics:** remove "Transfers" and "Checks" tabs from under the BigQuery editor. Show Dataform
   assertions or a scheduled-loads list instead. At 320, the conversion path wraps with a stray "›"
   at the line start.
6. **Depth and motion (§M):** the layered cards are a good start. The next step is one staged,
   perspective or shared-element transition per film in place of the flat cross-slide. Also give
   the scope panels an entry and one living detail (for example the email spine lighting as the
   film's act changes).
7. **Names:** "Halvorne Tea Co." is still close to Labs' "Halvarre". Rename it.

## 8. What is strong and should be the pattern

- **Second tool layered over the first to show cause and effect.**
  - The Google Ads budget change appears as a change-history card on the Looker chart's
    "Budget raised" marker (analytics).
  - The owner's reply shows up in the Google Maps card (local).
  - The theme editor publishes the winning variation over the results (CRO).
  This is §M's "several things happening at once" done with restraint.
- **Arithmetic that holds everywhere I checked:**
  - Google Ads totals, the budget move and the paused-campaign budget excluded from the total;
  - Looker reconciliation 941 / 699 / 664 / 277;
  - rank-grid top-3 count;
  - Klaviyo Yes + No = entered and delivered under sent;
  - CRO intervals;
  - Reviews 297 → 298 after the new review.
- **Email's Flow act** is now the best scene in the family: a live flow with real per-node metrics
  beside the rendered email at frame 0, then a reasoned delay edit against a reorder histogram.
- **Five scope compositions** from one data shape, each suited to its subject: the analytics
  pipeline, the CRO table, the email two-column spine.

## 9. Measurements

| Page | Desktop screens 1440 | Phone screens 390 / 320 / 375 / 430 | Visible words (main) 1440 / 390 | H1 px 1440 / 390 / 320 | H1 words, lines 1440 (390, 320) | Film 1440 top / bottom | Film top 390 / 320 | Min film text 390 / 320 | Overflow |
|---|---|---|---|---|---|---|---|---|---|
| paid-media | 5.38 | 6.48 / 6.91 / 6.60 / 6.30 | 703 / 419 | 58 / 37.3 / 32 | 6, 2 (3, 3) | 304 / 864 | 410 / 390 | 12 / 12 | none |
| local-seo | 5.54 | 6.47 / 6.90 / 6.59 / 6.22 | **757** / 405 | 58 / 37.3 / 32 | 8, 2 (3, 3) | 304 / 864 | 356 / 412 | 12 / 12 | none |
| cro | 5.51 | 6.30 / 6.78 / 6.42 / 6.17 | 697 / 397 | 58 / 37.3 / 32 | 9, 2 (2, 3) | 304 / 864 | 319 / 358 | 12 / 12 | none |
| marketing-analytics | 5.21 | 6.47 / 6.89 / 6.62 / 6.26 | 668 / 401 | 58 / 37.3 / 32 | 8, 2 (3, 3) | 304 / 864 | 356 / 412 | 12 / 12 | none |
| email-marketing | 5.36 | 6.44 / 6.98 / 6.61 / 6.30 | 648 / 411 | 58 / 37.3 / 32 | 7, 2 (2, 3) | 304 / 864 | 373 / 412 | 12 / 12 | none (clipping inside the film at 320) |
| SEO benchmark :3000 (round 7) | 5.60 | 6.57 | 664 | 58 / 37.3 | 7, 2 | 304 / 852 | | | |

Tap targets on the phone:
- Film tabs are 109×46 and play/pause is 44×44.
- Reset/Clear are 44px tall on phone.
- Below 44: only inline body links (17 to 19px tall) and email's 20×20 checkboxes, whose label rows
  are 44px.

At 1440, Reset/Clear are 57×36. Desktop min text: local has a 9px "✓" glyph and CRO an 11.3px
scaled "Shop / Single origin" in the desktop heatmap page.

## 10. Supporting files (this folder)

1. `frames/crop-pm-1440-ads.png`: the five paid ad creatives (must 1).
2. `../../review7/growth-a/shots/b3000-paid-media-1440-s01.png`: the approved Hesper creative, for comparison.
3. `frames/crop-pm-1440-ga4-end.png`: GA4 with the Looker reconciliation layered over it.
4. `frames/crop-cro-390-test-clip.png`: CRO phone Test act cutting the change (must 2).
5. `frames/crop-cro-390-heat.png`: CRO phone heatmap crop, contrast and hidden pill (must 2).
6. `frames/crop-em-1440-postmaster-edges.png`: unpadded Postmaster rows at 1440 (must 3).
7. `frames/crop-320-email-local.png`: email and local at 320 (tabs, statuses, DNS overlay).
8. `frames/new-email-marketing-1440-tab0-end.png`: the rebuilt Klaviyo flow act.
9. `frames/sheet-em-1440-load.png`: email first frames, complete from 0 ms.
10. `frames/sheet-first-1440.png`: first frames of all five at load.
11. `frames/sheet-lower-1440.png`: the five scope compositions.
12. `frames/sheet-ls-1440-tabs.png`: local's three acts (Profile, rank grid, Maps over reviews).

Recordings are in `video/new-<page>-1440.webm` and `-390.webm`. Logs with interaction timestamps
are in `frames/*-log.txt`. Measurements are in `meta-new.jsonl` and `dims.out`. Rendered text and
metadata are in `text/`.
