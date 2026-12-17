# Editorial family: independent creative re-review (review 8)

Served build: http://localhost:3708 (worktree `agent-acc6fbb804288cb6b`, HEAD and `.next/COMMIT` 389df5f). Originals: :4000. Benchmarks: :3000 `/`, `/services/seo` and `/industries/hospitality-luxury`.
All paths below are relative to `/tmp/claude-0/s/818727980211/scratchpad/review8/editorial/`.

## Coverage
- **In depth, 12 pages.** /answers, /answers/how-much-does-seo-cost, /guides, /guides/technical-seo-audit, the paid-search report, /playbooks/speed-to-lead, /insights/ai-is-infrastructure, /locations, /locations/chicago, /locations/san-francisco, /locations/washington-dc and /privacy.
  - Screen by screen at 1440 and 390, full page at 1440, 390, 320, 375 and 430 (`shots/`, `logs/m-*.log`).
- **All 18 market pages** at 1440, 390 and 320. First screen, map card, header and label clipping, chip rows and overflow; full page at 390 (`loc/`, `loc.log`).
- **All 15 guides, playbooks, reports and essays, plus the four indexes,** at 1440 and 390 in three modes: JS on, JS off, and reduced motion (`plates/`, `plates.log`).
- **Plate timing.** Frame timelines from load for normal and reduced motion (`frames/mo-*`, `frames/rm-*`, `crops/motion-sequence.png`, `crops/rm-sequence.png`).
- **Index covers** captured individually (`covers/`).
- **Calculator** checked for tap sizes and clamping at 390 and 320 (`model2.js`).
- **SEO** on all 114 family URLs against :4000 (`seo-diff.txt`, `seo.json`).
- **Legal text** diffed from rendered output (`text/rendered-*`, `text/raw-*`).
- **Copy** scanned on all 114 pages for commitments, UK spelling and client claims.

## 1. Verdict: **pass with fixes**

All six musts from review 7 are fixed or nearly fixed, and the fixes are real.
- **Market cards.** Each card is now framed for its own metro, with a coastline or state line and three named places. The San Francisco label sits inside the card, D.C. reads "Washington, D.C.", and the header holds one line at 320 on all 18 markets (`crops/map-montage-1440.png`, `crops/loc-320-cards.png`).
- **Service chips** line up on every market at every width.
- **Calculator.** Its controls are 44px and its rate fields clamp.
- **First frames.** The bid ceiling shows its figures from the first frame, and the inbound essay opens on real messages.
- **Index covers** are composed whole.
- **Market openings** read as offers.

SEO, the legal text and US spelling all hold. No cadence or commercial commitment was found.

One instance of the old must-4 failure remains, in two plates that review 7 did not test. Their server-rendered state (what shows with JS off, and before hydration on a slow phone) is not complete:
- "Your website is an operating system" shows a bare wireframe browser with none of the six systems the caption talks about. On a phone, the lower half of the plate is blank.
- The $50K plan shows "Unallocated" with no amounts.

Both are small, contained fixes. Until they are made, the family does not meet the "complete with JS off" bar it was asked to meet.

## 2. The eight answers (family)

| # | Question | Answer | Evidence |
|---|---|---|---|
| 1 | Independently art-directed? | **Yes** | Every reading page opens on its own product plate inside one editorial system (`crops/plates-1440-js.png`). The market cards are no longer 18 copies: each is framed for its city (Lake Michigan for Chicago, the Bay for San Francisco, the Potomac for D.C.; `crops/cards-4-1440.png`). |
| 2 | Looks like real software? | **Yes** | Audit plan, redirect map, bid ceiling, inbound router, creative tracker, cluster map and a SERP with an AI answer. Each has its own status vocabulary (Blocker, 301, Routed to finance, Scale or Retire). |
| 3 | Proportionate? | **Yes** | H1 58px on desktop and 36px on phones (32px on long titles); plates 304 to 556px tall. Figure 2 is no longer lopsided: its outputs now sit in a sticky dark column beside the inputs (`crops/rp-1440-sheet.png`, frame 4). |
| 4 | Copy natural and necessary? | **Yes** | Plain and confident. Two of the new market sentences read stiffly (see should 2). The $50K report still says "illustrative" four times. |
| 5 | Phone exceptional (320 to 430)? | **Yes** | No document overflow at 320 or 430 on any page checked. No `<main>` text under 12px. Body text is 17px. The calculator and attribution tabs are 44px. Every market header fits on one line at 320. Residual: the answers search placeholder is cut ("e.g. cost or Goog"), and the market pages' industry links are 20px tall. |
| 6 | Motion immediate and purposeful? | **Yes, with one exception** | With JS on, plates are at or near their final state by the load event and finish within about 200ms (`crops/motion-sequence.png`). Under reduced motion they land on the final state within 100 to 500ms (`crops/rm-sequence.png`). The exception is the two plates whose pre-hydration state is empty (must 1). |
| 7 | Expertise without trying too hard? | **Yes** | The worked chain ($30,000 → $18,000 → $5,400 → $540 → $27) is correct. The calculator reproduces it, and with 80k and 42 of 100 it gives $1,512 per lead and $75.60 per click. The state-rules cards (BIPA, Colorado privacy) read like a practitioner wrote them. |
| 8 | At home on a globally respected company's site? | **Yes** | It reads like a well-made engineering or research publication. The market pages are now credible too. |

**The six extra lines**
- **Dimensionality: Yes.** The plates are warm product windows with one soft shadow on the dark shell. The market cards layer a coast and state lines under a dot field. This is less staged than the SEO benchmark's hero console (`bench/seo-1440-s01.png`), which is right for reading pages, but the family does not fall into flat minimalism.
- **Product identity: Yes.** Each plate is a distinct tool with its own header, data and states. None is a generic panel.
- **Premium motion: Yes.** One eased state change of about 1s per plate, a Replay control and no loops. Under reduced motion, plates show their final state at once. The calculator's numbers tween to their new values.
- **Art-directed lower sections: Yes, with one exception.**
  - Reports and playbooks carry figures, a live model, captioned tables and pull quotes all the way down (`crops/rp-1440-sheet.png`).
  - On market pages, "How growth works" is now a 2×2 panel and the state rules a document card (`shots/loc-chicago-1440-full.png`).
  - The exception: the /answers hero lost its topic card and is now a text block with an empty right half (`shots/answers-1440-s01.png`). That is the "empty hero" §J.6 warns against (should 1).
- **Compact, readable phone: Yes.** Answer page 8.0 screens at 390, essay 5.8, markets 8.5 to 9.3. Reports run 16 to 18.7 screens; that is long-form and unchanged since review 7. Body text is 17px.
- **Commercial commitments: none found (Yes).**
  - No minimum terms, retainer lengths, prices offered, timelines or guarantees across the 114 pages.
  - The migration guide's line is now advice ("Check daily…"), and so is Minneapolis's ("it pays to keep a reserve…").
  - The CTA now uses the approved "We reply with where we would start, and why" pattern.

## 3. Previous `must` items (review 7)

| # | Item | Status | Evidence |
|---|---|---|---|
| 1 | Market map card bugs (San Francisco label, D.C. header, one-line header) | **Fixed** | San Francisco's label sits left of the pin, inside the card, at 1440, 390 and 320. D.C. reads "Washington, D.C.". The bar title is 21px tall (one line) on all 18 markets at 1440, 390 and 320. No text is clipped in any card (`loc.log`, `crops/loc-320-cards.png`, `crops/cards-4-1440.png`). |
| 2 | First service chip sits 8 to 9px high | **Fixed** | Chips in the same row share an identical top on all 18 markets at all three widths (for example Chicago 3423, 3423, 3423 / 3475). A few chips are 49px rather than 44px at 320 where a label wraps (Boston, D.C., Atlanta, Denver); this is harmless. |
| 3 | Calculator tap targets and clamping | **Fixed** | All six number fields are 84×44 and all six sliders 44px tall, at 390 and 320. Typing 150 becomes 100; typing −5 becomes 5. Residuals (should 5): Gross margin clamps to 100 while its slider stops at 95; "abc" or an empty deal value gives $0 instead of the 1,000 minimum; and "$126" sits beside "$21.00". |
| 4 | Plate first frames complete (bid ceiling, inbound) | **Fixed for the two named; the same fault remains in two other plates** | Bid ceiling: all five values present with JS off. Inbound: four real messages with times, no "Classifying". Still failing are "Your website is an operating system" and the $50K plan (must 1; `crops/plates-nojs-detail.png`, `crops/nojs-vs-js-390.png`). |
| 5 | Index covers are crops | **Fixed** | All 15 covers are scaled whole into their cards (`crops/covers-1440.png`). Attribution now reads correctly (tall first and last bars). One residual: its "Position-based" tab is cut to "Position-b" at the cover's right edge at 1440. |
| 6 | Market openings imply an existing client base | **Fixed** | No "We work with…" remains as a claim. Each changed line is natural (see §6) except two that read stiffly (should 2). |

## 4. Failure patterns

**§J.1, AI slop**

| Pattern | Found? | Where |
|---|---|---|
| Bluish-gray interfaces, neon, glow | No | Computed-style scan: 0 glow, blur or text-shadow in `<main>` on all 12 sample pages. |
| Oversized headings or panels | No | — |
| Three-dot browser windows | No | — |
| Repetitive dashboards or flows | No | The market cards now differ by geography. The index heroes still share one template (a dark band with a contents card), which is acceptable within one family. |
| Unnecessary numerical identifiers | Mostly gone | The mono key-point and contents numbering is removed (`shots/ans-seo-cost-1440-s01.png`). Mono topic counts ("10", "6") remain on /answers. |
| Repeated status indicators | No | The insights cover now shows five rows and one "Designed as one system". |
| Excessive disclosures | **Minor** | The $50K report says "illustrative" four times ("The allocation is an illustrative example, not a benchmark" twice, plus the Figure 2 title). The paid-search report is down to one, plus a table header. |
| Inconsistent radii | Not re-measured | The commit claims the system's radii. Visually consistent. |
| Slow animations or fake loading | No | See answer 6. |
| Long phone layouts | Long-form only | Reports run 16 to 18.7 screens at 390; everything else is 5 to 10. |

**§K, flat generic minimalism**
- /answers hero: a text block with an empty right half (`shots/answers-1440-s01.png`).
- Market lower pages: a composed but static reading stack. Acceptable for editorial pages.

## 5. Send-backs, ranked

### must
1. **Complete the server-rendered state of two plates.** With JS off, and before hydration on a slow phone:
   - **`Hub` plate (/insights/website-as-operating-system, and its cover on /insights):** it renders only the wireframe browser. None of the six systems (Paid media, Search, Sales, CRM, Analytics, Brand) is drawn, so the caption "Every system meets at the site…" has nothing to point to. At 390, the lower half of the plate is empty (`crops/nojs-vs-js-390.png`, left pair; `plates/insights_website-as-operating-system-1440-nojs.png`). Render all six cards in state a, and animate only the connector lines or emphasis.
   - **`Budget` plate (/research/anatomy-of-a-50k-month-acquisition-system):** it renders "Unallocated" with no amounts beside the seven layers (`crops/nojs-vs-js-390.png`, right pair). Render the allocated bar and the seven amounts, and animate the fill as emphasis. This is the same fix as the bid ceiling in review 7.

### should
1. **/answers hero is empty on the right at 1440.** Removing the duplicate "By topic" card was right, but it left a 600px dark band with the right half empty. Bring the search field and topic chips up into the hero's right column, or shorten the hero to its content.
2. **Two of the reworded market lines read stiffly.**
   - Denver: "…with the Colorado privacy rules that shape how it's measured in view from the start" is a garden-path clause. Suggested: "…and we plan measurement around Colorado's privacy rules from the start."
   - New York FAQ: "Do you only work with companies in Manhattan? No. The work fits companies across all five boroughs…". The answer dodges the question. Suggested: "No. We take on work for companies across all five boroughs and the surrounding suburbs, and for businesses elsewhere that sell into New York." That describes scope, not existing clients.
3. **One disclosure in the $50K report.** Keep one "illustrative, not a benchmark" and drop the repeat and the word in the Figure 2 title.
4. **Typography polish on the market card's "This page covers".** At 320 and 390, place names break across lines ("Sugar / Land", "Santa / Clara", "West / Palm Beach", "The / Bronx"), and the "·" separator starts lines (Chicago "· Cook County" at 1440). Wrap each place in a no-wrap span and attach the separator to the preceding name.
5. **Calculator residuals.**
   - Clamp each field to its slider's range (margin 5 to 95, deal value at least 1,000).
   - Treat an empty or non-numeric entry as the last valid value, not 0.
   - Format all currency outputs the same way ($126.00 or $126 consistently).
6. **Long reports: tighten the FAQ restatements** (carried over; word counts are unchanged: paid search 2,661 against 2,663). The $540 and $27 sums still appear in the body, the figure and the FAQ.
7. **Small phone items.**
   - The /answers search placeholder is cut at 390 ("e.g. cost or Goog"); shorten it to "Search questions".
   - The market pages' industry links ("Fintech", "Law firms") are 20px tall at 390; make the whole row the link.
   - Add an edge fade to the attribution tab strip, which scrolls but shows "Posit" cut off with no affordance.
8. **Attribution cover at 1440.** The "Position-based" tab is cut at the cover's edge; scale the cover slightly or start the tab strip scrolled.
9. **Straight quotes in body copy** ('crawled but not indexed', 'not found' in the audit and migration guides). Use curly quotes.

## 6. Wording changes (`wording-r2.txt`): each checked in rendered context
| File | Reads naturally? | New commitment? |
|---|---|---|
| Austin "For both, we build the positioning, search, paid media and measurement…" | Yes | No |
| Boston "We can help companies here explain complex work plainly…" | Yes (slightly soft) | No. The inherited "with every technical claim checked by the experts who stand behind it" describes method, not a term. |
| Chicago "For companies across the city… we build the systems…" | Yes | No |
| Denver "…with the Colorado privacy rules that shape how it's measured in view from the start" | **No**, garden-path (should 2) | No |
| Los Angeles "For Los Angeles companies, we build…" | Yes | No |
| Minneapolis "Our work is built for the mid-sized companies…" | Yes | No |
| Minneapolis "so it pays to keep a reserve that can be released within a day" | Yes. Now advice. | No (the old process promise is gone) |
| New York "No. The work fits companies across all five boroughs…" | **Stiff**, dodges the question (should 2) | No |
| Phoenix "We build the search, paid media and websites…" | Yes | No |
| San Diego "We take on whichever of those problems is yours…" | Yes | No |
| San Francisco "For software, fintech and AI teams here, we build…" | Yes | No |
| Seattle "We offer companies here search, paid media and measurement that respect both…" | Acceptable | No |
| Washington, D.C. "We build the marketing that helps contractors, associations…" | Yes | No |
| Migration guide "Check daily for the first two weeks…" | Yes. Now advice. | No (removes a process promise) |
| Paid-search Figure 3 caption "Holds the example inputs fixed…" | Yes | No (removes a repeated disclosure) |

## 7. Re-verification checks

- **Legal text: word for word.**
  - The rendered `<main>` of /privacy (469 words) and /terms (116 words) at :3708 matches :4000 exactly once the breadcrumb is excluded (`text/rendered-*`, empty diff).
  - On the raw text, the only differences are the breadcrumb lines and the case of "Legal" (CSS).
  - The "Template text. Have this document reviewed by counsel…" banner is carried over unchanged from the original. That is a matter for the founder.
- **SEO: no regression** (all 114 URLs, `seo-diff.txt`).
  - Titles, meta descriptions, canonicals (path), HTTP 200 and one H1 per page: identical on all pages, except the same three deltas as review 7: the Denver H1 rewording, the paid-search H1's non-breaking hyphen, and the reworded essay description.
  - All 73 answer H1s end in "?".
  - JSON-LD: types and counts are unchanged or gained (/insights gained CollectionPage, BreadcrumbList and ItemList).
  - No heading-level skips.
  - No content links lost. The only missing links are the footer's `/start?need=*` set, a base-commit footer change that is also absent on :3000.
- **No claims of existing local clients.**
  - No "we work with" claim, "our clients in", or office or "based in" claim on any of the 18 markets.
  - "One team. Every major market." on /locations reads as a statement of reach, not presence.
- **No cadence promises.** Market and editorial copy describes method ("we plan", "we check vendor features… before anything goes live") with no frequencies or response times. Playbook cadences ("read weekly", "monthly review") are advice to the reader about their own account.
- **US spelling.** No UK forms, no "%" and no "£" across the 114 pages.
- **Plates with JS off and under reduced motion.**
  - With JS off, 17 of the 19 plates and covers show a complete, meaningful state a ("Crawl export, as found", "Not mapped / 404", "Unassigned", "Six pages, no links", "Headline does not match the ad", the last-click model, and so on). The two that fail are the subject of must 1.
  - Under reduced motion, every plate shows its final state within 100 to 500ms of load.
- **Calculator.** Inputs are at least 44px at 390 and 320, and values clamp (see §3 item 3).

## 8. What is strong and should be kept
- The market card as rebuilt: one window per metro with real geography, three named places, a one-line header and a server-rendered clock. It is a model for any "place" figure on the site.
- Each plate's state a is an honest "before" (the audit's "Crawl export, as found", the redirect map's "Not mapped", the router's "Unassigned"). The two remaining plates should follow this pattern.
- The labeled national map on /locations, with tap-to-name on phones.
- Figure 2 as rebuilt: inputs beside a sticky dark result card, 44px controls, and a correct model.
- A reading measure of 67 to 72 characters at 19px Newsreader, and a contents rail with progress.

## 9. Measurements (new pages at :3708; screens = height ÷ viewport)

| Page | 1440 | 390 | 320 | 375 | 430 | Words (1440) | H1 1440/390 | Measure 1440 | Taps <44 @390 | Text <12px |
|---|---|---|---|---|---|---|---|---|---|---|
| /answers | 5.53 | 6.70 | 7.34 | 6.76 | 6.49 | 2083 | 58/36 | 54ch lead | 0 | 0 |
| /answers/how-much-does-seo-cost | 6.00 | 8.04 | 8.92 | 8.22 | 7.66 | 1215 | 58/36 | 66–70ch | 0 | 0 |
| /guides | 4.90 | 5.99 | 6.67 | 6.08 | 5.83 | 1047 | 58/36 | — | 4 (card links 21–43px) | 0 |
| /guides/technical-seo-audit | 7.94 | 10.18 | 11.62 | 10.48 | 9.88 | 1376 | 58/36 | 68–71ch | 0 | 0 |
| /research/paid-search-… | 13.69 | 18.20 | 21.18 | 18.67 | 17.14 | 2661 | 58/36 | 67–72ch | 0 | 0 |
| /playbooks/speed-to-lead | 11.04 | 15.76 | 17.69 | 16.19 | 15.07 | 2074 | 50/32 | 68–70ch | 0 | 0 |
| /insights/ai-is-infrastructure | 4.34 | 5.80 | 6.56 | 5.86 | 5.42 | 657 | 58/36 | 67–69ch | 0 | 0 |
| /locations | 3.85 | 4.96 | 5.27 | 5.01 | 4.88 | 354 | 58/36 | — | 0 | 0 |
| /locations/chicago | 6.56 | 8.69 | 9.95 | 9.02 | 8.31 | 1076 | 50/32 | 68–69ch | 4 (industry links 20px) | 0 |
| /locations/san-francisco | 6.80 | 8.93 | 10.23 | 9.25 | 8.57 | 1174 | 58/36 | 68–69ch | 3 | 0 |
| /locations/washington-dc | 6.99 | 9.34 | 10.79 | 9.57 | 8.86 | 1162 | 58/36 | 67–68ch | 4 | 0 |

- **All 18 markets at 390:** 8.49 to 9.34 screens; at 320: 9.84 to 10.97. Overflow 0 everywhere. Bar title one line everywhere (`loc.log`).
- **Reading pages at 390:**
  - guides 10.4 to 14.6 screens
  - playbooks 14.3 to 15.9
  - reports 16.0 to 18.7
  - essays 5.8 to 6.4
  - indexes 5.2 to 8.6
  - Overflow 0 (`plates.log`).
- **Horizontal overflow:** document scrollWidth equals the viewport at 320 and 430 on all 10 pages checked.
- **Benchmarks (review 7, :3000):** /services/seo 5.6 / 6.8; hospitality 5.7 / 8.0.

## 10. Supporting files (twelve)
1. `crops/plates-nojs-detail.png`: no-JS bare browser on the website-as-OS plate, beside its reduced-motion final state; "Unallocated" $50K plan (must 1).
2. `crops/nojs-vs-js-390.png`: the same two plates on a phone, JS off against JS on.
3. `crops/plates-1440-nojs.png`: all 19 reading first screens with JS off (17 complete).
4. `crops/rm-sequence.png`: reduced motion, final state within 100 to 500ms.
5. `crops/motion-sequence.png`: normal-motion frames from load, 0 to 5s.
6. `crops/map-montage-1440.png`: 18 market cards, each framed for its metro.
7. `crops/cards-4-1440.png`: San Francisco, D.C., Chicago and Denver cards at full size.
8. `crops/loc-320-cards.png`: all 18 cards at 320; no clipping; place names breaking across lines.
9. `crops/covers-1440.png`: index covers composed whole; Attribution tab cut.
10. `frames/model-390-after.png`: calculator at 390 with 44px controls and clamped values.
11. `shots/answers-1440-s01.png`: /answers hero with the empty right half.
12. `crops/rp-1440-sheet.png`: the paid-search report's lower page holds the standard.

Scripts: `cap.js`, `loc.js`, `plates.js`, `rmseq.js`, `moseq.js`, `covers.js`, `model2.js`, `tabs.js`, `legal.js`, `legal2.js`, `seo.py`, `sw.js`, `bench.js`.
