# Re-review: decision pages family (48 pages), round 2

Reviewed on :3706 (worktree `agent-a7c555c09d0db9ada`, HEAD 70152bd) against the benchmarks on :3000 (homepage, /services/seo, /industries/hospitality-luxury) and the originals on :4000. Directive sections J, K, L and M, VISUAL-SYSTEM "Depth, motion and ambition", and propagate.md.

All evidence comes from my own Playwright captures in this folder:
- `scenes/`: every scene of all 48 demos at 1440, plus t0/t1 first frames;
- `sheets/`: contact sheets;
- `shots/`: the 12 sample pages at 1440/390/320/375/430, plus the originals;
- `quick/`: the other 36 pages at 1440/390/320;
- `video/` and `frames/`: recordings.

The load average was 50 to 65 throughout, so timings from the recordings are loose. Scene hold times were confirmed in source (4.2 to 5.4 s each).

## 1. Verdict: **pass with fixes** (family)

The headline failure from round 1 is substantially fixed.
- **Fewer stock windows.** In round 1, three stock windows made up 60 percent of all scenes. Now no window type accounts for more than 9 percent of the 128 scenes, and none appears on more than 11 of the 48 pages (23 percent).
- **Fewer shared closings.** The shared closing dashboard dropped from 30 films to 6.
- **Real platform interfaces.** Every demo now plays in a believable rendering of the platform the work is done in: Search Console, Shopify admin, HubSpot/Salesforce-style records, n8n runs, Ads Manager, GA4, Business Profile, WordPress/Webflow, Docs/Sheets/Slack-style tools. A scripted cursor drives them.
- **Server-rendered first frame.** The first frame now arrives complete from the server (confirmed with JavaScript off).
- **Former send-backs fixed.** /solutions, seo-vs-ppc and retainer-vs-project, which were send-backs, are fixed.

It is not "show the founder today" yet, for six reasons:
1. **Residual stamping.**
   - The four ecommerce pages close on the same Shopify Analytics screen.
   - Three of the four alternatives pages close on the old stock checklist ("4 of 5 checked", big number, progress bar, red-to-green pills).
   - Three AI pages run the identical Call → Run → Schedule film.
   - Five pairs of pages in the same service open on the same window.
2. **320px.** The secondary hero link is cut off on about 38 of 48 pages.
3. **Phone ads tables.** On five pages the ads tables still cut columns at 390.
4. **Lower sections.** They are the same stack on all 44 detail pages and read as document previews (§K).
5. **/solutions links.** /solutions dropped 18 in-content links to service pages that the original had.
6. **Stage depth.** The stage is still one window plus one card. It is at the SEO benchmark's level, below the homepage.

## Per-page verdicts (sample)

| Page | Verdict | Why |
|---|---|---|
| /services/seo/ecommerce | pass with fixes | Good arc: Search Console page indexing with a Shopify theme card → a results page with an AI answer and a tracked-search card → Shopify Analytics. The close is the same Shopify screen as paid/cro/email ecommerce. The serif pull quote reads "Content-led SEO wins for publishers." on an ecommerce page. The secondary link is clipped at 320. |
| /services/ai-automation/dental-medical-practices | pass with fixes | Still the strongest: voice call with a "This call" panel → overnight n8n eligibility run → practice schedule with a waitlist SMS. The film is identical in structure to ai-automation/home-services and ai-agent-development/healthcare. On replay the transcript blanks and re-types (`sheets/dental-frames.png`, 13 s and 26.5 s). H1 is 25px on the phone. |
| /services/local-seo/multi-location | pass with fixes | Sheets source of truth with a Business Profile bulk-update card → rank grid → Business Profile Performance across 14 shops. The H1 now fits one line. The lower section reads on its own. The rank grid and Performance windows recur across the local SEO family. |
| /solutions/marketing-attribution | pass with fixes | DebugView with a POS-import card → last-click vs. position-based credit → geo holdout. The holdout window is identical to lower-acquisition-cost's apart from the colour. The cadence wording is fixed ("a standing review"). Lower sections: an interactive checklist and stepper, then two plain ruled lists. |
| /use-cases/website-migration | pass with fixes | Redirect-map sheet → staging launch checklist (Failing/Passing board with Pass pills) → Search Console with a crawl-monitor card. Specific and credible. The board keeps the pill-flip pattern. |
| /compare/seo-vs-ppc | pass with fixes (was send back) | The calculator is rebuilt as a light window: no glow, "in 100" instead of %, 44px+ inputs. The hero results page now shows Sponsored listings above organic ones. It closes on a GA chart of the budget pause. Phone is 8.21 screens, above the SEO benchmark's 6.76. One "Interactive" chip remains. Clipped at 320. |
| /compare/retainer-vs-project | pass with fixes (was send back) | A real demonstration now: a Docs scope with a change request → a retainer hours sheet re-planned, plus a Slack card. "Weekly reporting" is gone. The H2 breaks as "Project-/based". |
| /alternatives/diy-website-builders | pass with fixes | Site builder with an illustrated interior: "Room plans" is fixed. The close is the stock Audit window ("4 of 5 checked", "3" with a progress bar, Routes card), shared with two other alternatives pages. |
| /compare | pass with fixes | Its own film (weighted decision sheet → leadership channel), a 6-card grid with no numbering, 4.3 phone screens. Card summaries just repeat each child's first hero sentence ("Paid search buys attention today."). |
| /use-cases | pass with fixes | Its own film (team channel with four situations → Docs first look with a Search Console card). Compact. |
| /alternatives | pass with fixes | A four-scene film of its own (calendar, agency board, site builder, contractors channel). Compact. |
| /solutions | pass with fixes (was send back) | Rebuilt in the family form: CRM match → Docs outline. Ten system cards with text readiness labels. 7.28 phone screens, 5.22 desktop, no sub-12px text. The e2e/commercial.spec constraints are met (10 articles, both labels, no price, /managed-services# links). But it lost 18 in-content links to /services/* and /intelligence that :4000 has (only the nav links remain). |

## 2. The eight answers (family)

1. **Independently art-directed? No (much closer).**
   - The demonstrations are now individually directed per page (`sheets/rows-00..11.png`).
   - The hero and everything below the demo are one template on 44 pages: What changes, the Where we start/What goes wrong tabs, Questions, Keep reading.
2. **Real, professionally designed software? Yes.** Believable renderings of Search Console, Shopify admin, n8n, Ads Manager, GA4, Business Profile, WordPress/Webflow, a HubSpot record, Docs, Sheets and a Slack-like channel, with platform marks and real data shapes.
3. **Proportionate? Yes.**
   - 4.85–6.48 desktop screens.
   - The H1 is now 50px at 1440 against the benchmark's 58px, and 25–28.6px on the phone against 37.3px: smaller than the system, not oversized.
4. **Copy natural and necessary? Yes.** The split-intro problem is fixed on every page (the lower lede now stands alone). One misplaced emphasis on seo/ecommerce.
5. **Phone experience exceptional? No.**
   - Compact: 6.3–8.2 screens at 390, no sub-12px text, no page overflow.
   - The hero's secondary link is clipped at 320 on about 38 pages (`sheets/320tops.png`).
   - Ads tables cut columns at 390 (`sheets/paid390.png`).
   - Windows are cropped mid-row by the stage height.
6. **Motion immediate and purposeful? Yes.**
   - The first frame is complete from the server (`sheets/nojs.png`, `sheets/t0-a.png`).
   - Cursor-driven cues, counters and card reveals (`sheets/seoe-crops.png`).
   - One flaw: some scenes blank and rebuild on replay.
7. **Expertise without trying too hard? Yes.** Examples: canonical/noindex for facets, PPO plans on a dental profile, offline conversions to Google Ads, LSA vs. search ads, geo holdouts, a fintech compliance review of ad copy.
8. **Belongs on a globally respected company's site? No, not yet.** The demos are close. The uniform lower half and the single-window stage keep it a notch below the homepage.

## 2b. The six extra lines

- **Dimensionality: no (partly).**
  - One light window on a warm stage ground, with one floating card that overlaps its corner. The window shifts to make room for the card.
  - No second layered window, no perspective or parallax.
  - Equal to the SEO benchmark stage, flatter than the homepage's "Watch the work move" (`scenes/*-sc*.png`).
- **Product identity: yes.**
  - Each scene is a recognisable product with its own chrome and hierarchy: Search Console tiles, the Shopify admin sidebar, an n8n run, Ads Manager toggles and ad preview, rank-grid map pins, Business Profile performance bars.
  - Weak spot: the generic "Audit" checklist window (6 scenes).
- **Premium motion: yes (partly).**
  - Cursor, eased counters, staggered card reveals, the window shifting for its card.
  - Replays blank and re-type (dental transcript, `sheets/dental-frames.png`).
  - The status pill flip (To check → Checked, Gap → Covered) survives in the Audit and Board windows.
- **Art-directed lower sections: no.**
  - All 44 detail pages stack the same sections: "What changes" (prose plus a static checkbox "What we measure" card), a tabbed table on cream, Questions, and "Keep reading" (a large empty area at the right at 1440).
  - Solutions add a checklist and a stepper; compare pages add a criteria table.
  - These are static document previews by §K's definition (`sheets/dental-1440.png`, `sheets/multi-1440.png`, `shots/services_seo_ecommerce-1440-s02..s04.png`).
- **Compact readable phone: no (partly).**
  - 6.3–8.2 screens, no sub-12px text, body text readable.
  - The 320 CTA clip on most pages, the ads table clipping, and H1s of 24–28.6px below the system's 37.3px.
- **Commercial commitments: yes (clean, with three soft phrasings).**
  - No prices, minimum terms, retainer lengths or guarantees: "guarantee" appears only in negated FAQ answers.
  - The soft phrasings:
    - lead-generation: "reviewed with sales every month", "A short monthly review";
    - in-house-team-support: "Each quarter, look at what the team can now do alone";
    - /solutions: "Starts with a paid assessment" (carried over from :4000). Confirm the founder approved it.

## 3. Previous `must` items, status

1. **Own film per page; retire Report and Audit; no composition on more than about a quarter; no same first frame within a service or industry. Mostly fixed.**
   - What is fixed:
     - 128 scenes across 48 pages; the most-used windows are Docs, Sheet and Board with 11 each (9 percent of scenes, 23 percent of pages).
     - Report is down from 33 to 6 scenes; Audit is down from 24 to 6.
     - Closing scenes: Report 6, Record 5, Schedule 5, the rest at 4 or fewer.
   - What remains:
     - 16 of 48 films still close on a KPI-tiles-plus-chart dashboard (GA 6, Search Console 3, Shopify 4, Business Profile 3), though now each is the platform the discipline reports in.
     - The 4 ecommerce closes are the identical Shopify Analytics screen.
     - 3 of 4 alternatives pages close on Audit.
     - organic-traffic-drop is still Search Console → Audit → Report.
     - Call → Run → Schedule repeats on 3 pages.
     - Same first window within a service: ai-automation law and real-estate (Run), dental and home-services (Call); local-seo law and home-services (rank grid).
     - Within a family: solutions redesign and lower-CAC (Sheet); compare retainer and fractional (Docs).
2. **Stage to §M: several things at once, real platforms, depth. Partly fixed.**
   - Real platform interfaces and a scripted cursor are in.
   - Several things happen at once only as window plus card plus counters.
   - No second layered window, perspective or parallax.
3. **Rebuild /solutions. Fixed.**
   - Old artefacts gone, 7.28 phone screens, spec met.
   - New problem: in-content service links were lost (see must 4 below).
4. **seo-vs-ppc calculator. Fixed.**
   - Light window, no text-shadow (computed style checked), "in 100" units, inputs at least 44px.
   - The hero results page shows ads. Its lower half is filled.
   - One "Interactive" chip remains.
5. **Meaningful server-rendered first frame. Fixed.** The JS-off captures show the full scene.
6. **Phone fit 320–430. Partly fixed.**
   - The empty stage header is gone on compare, alternatives and the hubs.
   - The tab strips fit.
   - Ads tables still clip on 5 pages at 390.
   - New: the hero CTA row overflows at 320 on about 38 pages.
7. **Split-intro copy. Fixed.** The lower ledes stand alone, and no hero line repeats the tagline.
8. **retainer-vs-project real demonstration; remove "Weekly reporting". Fixed.**

Round-1 shoulds:
- #9 hubs' own demos and no numbering: fixed.
- #10 vary the lower sections: not fixed.
- #11 tab-strip dead space: fixed.
- #12 three-line H1: fixed by shrinking the H1 below the system size.
- #13 the Room plans image: fixed.
- #14 attribution cadence: fixed.

## 4. Template-repetition counts (my classification, by looking at every scene)

Per-page sequences are in `mine.tsv`. The builder's `pages-round2.tsv` matches my classification on all 48 pages and its phone-screen figures to within 0.25.

- **All 128 scenes:** Docs 11, Sheet 11, Board 11, Run (n8n three-column) 8, Record (CRM) 7, Chat 6, Ads 6, Report (GA tiles + line + table) 6, Audit 6, RankGrid 5, Search Console Performance 5, Schedule 5, Builder 4, SERP 4, Shopify Store 4, CMS 4, Listing 3, Test/holdout 3, Flow 3, Business Profile Performance 3, Call 3, Search Console Indexing 2, Events 2, Credit 2, and Calendar, Funnel, Desk and Brand 1 each.
- **Top three window types:** 33 of 128 scenes (26 percent; it was 60 percent).
- **Opening scenes:** Sheet 9, Docs 5, Board 5, Run 4, CMS 3, Call 3, others at 2 or fewer.
- **Closing scenes:** Report 6, Record 5, Schedule 5, Docs 4, Chat 4, Store 4, Audit 4, Search Console Performance 3, Business Profile Performance 3, Board 3, others at 2 or fewer.
  - Dashboard-type closes (Report, Search Console Performance, Store, Business Profile Performance) total 16 of 48 (it was 30 of 44 on one identical dashboard).
- **Identical whole films:** Call > Run > Schedule ×3; Board > Docs ×2.

## 5. Send-backs, ranked

1. **must:** Finish de-stamping the films.
   - Give paid-media, CRO and email ecommerce their own closes instead of the shared Shopify Analytics screen. For example: Merchant Center/Ads product-group margin for paid, the experiment result in checkout for CRO, Klaviyo flow revenue for email. Keep Shopify on SEO.
   - Replace the stock Audit close on alternatives in-house, DIY and freelance. Replace the Audit scenes on email/ecommerce, ai-automation/ecommerce and organic-traffic-drop, the last of which is still Search Console → Audit → Report.
   - Break the Call → Run → Schedule film shared by ai-automation dental and home-services and ai-agent healthcare. For example, the home-services estimate follow-up could open on the field-service job, and healthcare on the nurse queue.
   - Give ai-automation law and real-estate different opening windows, and the same for local-seo law and home-services.
2. **must:** At 320px the hero's secondary link ("Where we start", "Skip to our view", "How to decide", "The checklist") is cut at the right edge on about 38 of 48 pages. `_8jYOlG_actions` extends to 326–372px (`sheets/320tops.png`). Let the CTA row wrap or stack below 360px.
3. **must:** Phone ads tables on paid-media b2b-saas, home-services and fintech, solutions/lower-acquisition-cost and use-cases/scaling-paid-media cut the Goal and Cost columns at 390 (`Sales-qual`, `r=396–425`; `sheets/paid390.png`). Show campaign, toggle and one metric on the phone, or turn rows into stacked cards. Also stop cropping windows mid-row at the stage's bottom edge on the phone.
4. **must:** Restore /solutions' in-content internal links. :4000 links each system's parts to the 18 /services/* pages and /intelligence from inside main; :3706 links them only from the nav. Link the "parts" line or each part name to its service page.
5. **must:** Art-direct the lower half (§K governs). Every detail page has the same prose plus checkbox card, tabbed table, FAQ and Keep reading. At minimum:
   - replace the static "What we measure" checkbox card with a small staged artefact from the page's own platform that animates on entry and responds to one interaction (for example the metric itself in its tool);
   - vary the section order and composition by family (service, solution, use case, comparison);
   - fill or collapse the empty right area of "Keep reading" at 1440.
6. **should:** Stage depth. Add a second layered window, or a hand-off between two apps, in at least the key scene per page, and a little perspective or scroll parallax. The homepage's "Watch the work move" is the target. Today it is one window plus one card.
7. **should:** Bring the H1 back to the system size: 50px → about 58px at 1440, and 25–28.6px → about 37px on the phone. Shorten the tagline half rather than shrinking the type.
8. **should:** When a scene replays, start from its end state and animate the change, instead of blanking (the dental transcript empties for about 1 s on re-entry and on tab click).
9. **should:** seo/ecommerce: replace the pull quote "Content-led SEO wins for publishers." with an ecommerce statement.
10. **should:** Soften the cadence phrasings:
    - lead-generation: "reviewed with sales every month", "A short monthly review";
    - in-house-team-support: "Each quarter…".

    Confirm the founder approved "Starts with a paid assessment" on /solutions (carried over).
11. **should:** seo-vs-ppc. Bring the phone to 7.5 screens or fewer (it is 8.21). Drop the "Interactive" chip.
12. **should:** Hub cards. Write real one-line summaries instead of each child's first hero sentence. Fix the "Project-/based" hyphen break in the retainer H2.

## 6. What is strong and should be kept

- The platform-true windows, especially:
  - Search Console page indexing with a Shopify theme card (seo/ecommerce);
  - the voice call with its "This call" panel (dental);
  - the Sheets source of truth with the Business Profile bulk update (multi-location);
  - the fintech compliance review of ad copy (Docs with a Compliance reviewer);
  - the attribution credit model switch;
  - the CRO A/B with product renders;
  - the email flow canvas;
  - the website-redesign content inventory.
- The server-rendered complete first frame, and the cursor-driven cue system.
- The phone stage with tabs only and no empty identity row on compare and alternatives pages.
- Copy that is US-market, specific and non-boastful: FAQ answers say "No" to guarantee questions, there are no named competitors on compare or alternatives pages, and no prices.
- The /solutions rebuild: card grid, text readiness labels, compact.

## 7. Measurements

| Page | 1440 screens | 390 screens | 320 screens | H1 1440/390 | <12px | overflow (page) |
|---|---|---|---|---|---|---|
| seo/ecommerce | 5.18 | 6.29 | 6.93 | 50 / 28.56 | 0 | none (CTA clipped at 320) |
| ai-automation/dental | 5.52 | 7.53 | 8.22 | 50 / 25.38 | 0 | none (CTA clipped at 320) |
| local-seo/multi-location | 4.85 | 6.65 | 7.21 | 50 / 25.38 | 0 | none (CTA clipped at 320) |
| solutions/marketing-attribution | 5.75 | 7.34 | 8.28 | 50 / 28.56 | 0 | none (stepper scrolls) |
| use-cases/website-migration | 5.97 | 7.79 | 8.74 | 50 / 28.56 | 0 | none |
| compare/seo-vs-ppc | 6.48 | 8.21 | 8.94 | 50 / 28.56 | 0 | none (CTA clipped at 320) |
| compare/retainer-vs-project | 5.69 | 7.38 | 8.09 | 50 / 28.56 | 0 | none (CTA clipped at 320) |
| alternatives/diy-website-builders | 5.69 | 7.84 | 8.79 | 50 / 28.56 | 0 | none (CTA clipped at 320) |
| /compare | 3.30 | 4.32 | 4.82 | 50 / 28.56 | 0 | none (CTA clipped at 320) |
| /use-cases | 3.32 | 4.38 | 4.79 | 50 / 28.56 | 0 | none (CTA clipped at 320) |
| /alternatives | 3.34 | 4.09 | 4.52 | 50 / 28.56 | 0 | none (CTA clipped at 320) |
| /solutions | 5.22 | 7.28 | 8.05 | 50 / 28.56 | 0 | none (CTA clipped at 320) |
| Benchmark /services/seo | 5.60 | 6.76 | — | 58.08 / 37.3 | — | — |
| Benchmark hospitality | 5.67 | 8.01 | — | 60 / 37.3 | — | — |

- **Quick pass, the other 36 pages:**
  - 4.96–6.00 desktop screens, 6.50–7.78 at 390 and 7.30–8.93 at 320;
  - one H1 each; no sub-12px text; no glow or text-shadow (computed styles);
  - scrollWidth equals the viewport everywhere;
  - the CTA is clipped at 320 on 26 of 36;
  - ads tables overflow inside the window on 5 pages.
- **Tap targets (390):** only the breadcrumbs (21px, site-wide, the same on the benchmarks) and seo-vs-ppc's "Read the report behind the model" link (20px) fall under 44px.

## 8. SEO (sample vs :4000)

- Titles, meta descriptions, canonicals (self, per host), one H1 and the JSON-LD types (Service/Article/CollectionPage, BreadcrumbList, FAQPage with the same question counts) are unchanged.
- Service-combo H1s now append the tagline ("SEO for ecommerce. Won in the template."). The keyword is kept.
- In-main internal links are equal or more on 11 of 12 pages.
- **/solutions: 27 → 9 in-main links (−18 /services/*, −/intelligence).** This is a regression (must 4).
- H2 counts fell by 1–2 per page (sections merged). The FAQ content is intact.

## 9. Truthfulness

- **Scan of all 48 pages (visible HTML):**
  - no %, "percent", Nx, banned phrases, "Example data" or "Illustrative";
  - "guarantee" appears only in negated FAQ answers;
  - no named vendors on compare or alternatives pages;
  - dollar figures appear only inside fictional clients' screens.
- **New names web-searched, none matching a real US business:**
  - Brenning & Lusk: closest hits are unrelated Lusk construction and architecture firms;
  - Mirabeck Dental: closest are Miracle Dental and MiraBella Smiles;
  - Fernwyke Outfitters: no match;
  - Cradwell Mutual: closest are Cromwell and Commonwell Mutual, not near;
  - Ondrel: closest are Ondal and Ondrives, different names and sectors.

## 10. Files that best support the verdict

- `sheets/rows-00.png` … `sheets/rows-11.png`: every scene of every film, page by page.
- `sheets/rows-03.png` and `sheets/rows-01.png`: the shared Shopify Analytics close on the ecommerce pages.
- `sheets/rows-11.png`: three alternatives pages closing on the stock Audit window.
- `sheets/rows-06.png`: Call → Run → Schedule on home-services, with healthcare beside it.
- `sheets/320tops.png`: secondary CTA clipped at 320.
- `sheets/paid390.png`: phone ads table clipping.
- `sheets/nojs.png` and `sheets/t0-a.png`: complete server-rendered first frames.
- `sheets/seoe-crops.png`: cursor, counters, card reveal.
- `sheets/dental-frames.png`: the transcript blanks on replay.
- `sheets/dental-1440.png` and `sheets/multi-1440.png`: the uniform lower stack.
- `shots/compare_seo-vs-ppc-1440-s04.png`: the rebuilt calculator.
- `sheets/sol-1440.png`: the rebuilt /solutions.
