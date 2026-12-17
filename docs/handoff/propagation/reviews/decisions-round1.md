# Independent creative review: decision pages family (48 pages)

Reviewed on :3706 against the approved benchmarks on :3000 (homepage, /services/seo, /industries/hospitality-luxury) and the originals on :4000. Directive sections J, K, L and M; builder brief propagate.md.
Everything below comes from my own Playwright captures, recordings and frames in this folder (`shots/`, `frames/`, `video/`, `quick/`). The machine ran at a load average of 40 to 63 throughout. Timing figures from the recordings are therefore loose, but the empty first frame was confirmed with JavaScript off (`shots/sheet-nojs.png`).

## 1. Verdict: **send back** (family)

This is a large step up from the originals. The glass, glow and gradient treatment is gone, phone length is down from 11.6–14.9 screens to 6.4–8.0, the settings are American, and the copy shows real expertise without boasting. What stops it is that it is one template stamped 44 times. Every page uses the same hero composition, the same stage and one of about five stock windows.

Across the 44 films there are 126 scenes. 76 of them (60 percent) are three generic windows: `Report` 33, `Audit` 24 and `Board` 19.
- 30 of the 44 films end on the identical analytics dashboard: three KPI tiles with green delta pills, a blue line chart with a dashed comparison line and a dark tooltip, and a table with change pills.
- 13 open on the identical checklist: rows that flip from a red "Problem" pill to a green "Fixed" pill, "4 of 5 fixed", and a big-number card with a progress bar.

propagate.md forbids exactly this ("Do not stamp one demo across pages with swapped words"), and §J lists it as a failure pattern ("identical compositions across unrelated services", "repetitive dashboards", "repeated status indicators").

The stage is also a single flat light window. It has no depth, few real platform interfaces, one thing happening at a time, and motion made of status-pill flips. That falls short of §M ("real platform, real integrations, real interfaces… multiple things happening") and of the homepage's "Watch the work move".

Four more things need fixing:
- /solutions was not rebuilt. It is still the old slop page: "Sheet S-01", an "Example data" caption, 10–11px labels and 22.9 phone screens.
- The seo-vs-ppc calculator keeps a blue text-shadow glow and "%" characters.
- The server-rendered first frame of every demo is an empty panel.
- Demo text is clipped on phones.

## Per-page verdicts (sample)

| Page | Verdict | Why |
|---|---|---|
| /services/seo/ecommerce | pass with fixes | The search-results scene is good: a believable results page with an AI answer, a citation and a rank tracker. The opening crawl checklist and the closing dashboard are the stock pair, and the first frame is an empty "Catalog templates" table. |
| /services/ai-automation/dental-medical-practices | pass with fixes (strongest in sample) | The voice call transcript with the "This call" panel and hygiene slots, then the overnight eligibility run, are specific and credible. The closing dashboard is stock, the transcript is empty on first frame, and the three-line H1 runs to 3 lines at 1440. |
| /services/local-seo/multi-location | pass with fixes | The rank-grid scene is distinctive and true to the trade. The opening checklist and closing dashboard are stock. The H1 hyphen-breaks as "multi-/location". The hero line "With one location, local SEO is a craft." leaves the lower section to start mid-thought ("With dozens, it becomes…"). |
| /solutions/marketing-attribution | pass with fixes | The credit bars and geo-test scenes are good. The opening is the stock checklist again. The intro's lower half opens "Some are useful.", orphaned from the hero's "No attribution model is true." The 9-line serif pull quote at 1440 is oversized. Lower sections are plain lists. |
| /use-cases/website-migration | pass with fixes | The content is migration-specific (301 map, staging checks), but all three scenes are stock windows (checklist, board, dashboard). The lower page holds up: a tabbed "what goes wrong" section and a live checklist. |
| /compare/seo-vs-ppc | **send back** | The calculator is the old component: blue text-shadow glow on "$27.00" (`rgba(114,137,255,.45) 0 0 24px`), the doubled "INTERACTIVE MODEL / INTERACTIVE" badges, "%" units, periwinkle sliders, 25px number inputs and 4px range tracks on phone. The hero scene's caption says "Paid on top, organic below", but it rests on a results page with no ads, and the bottom half of the window is empty. 9.1 phone screens, above the SEO benchmark's 6.6. |
| /compare/retainer-vs-project | **send back** | The film is two sparse kanban boards: big empty grey columns, two or three cards each. It demonstrates nothing a visitor would call premium. "Weekly reporting" appears as a retainer card, which reads as a reporting-cadence commitment. |
| /alternatives/diy-website-builders | pass with fixes | The site-builder window with blocks, canvas, inspector and phone toggle is believable. The "Room plans" image in the studio site is a line chart, which reads as a placeholder. The second scene is the stock checklist. The stage header is an empty dark slot. |
| /compare (hub) | pass with fixes | Compact (one demo, a list, a CTA). The demo is a tour of the child pages' first scenes, so the hub has no demonstration of its own. The list uses decorative "01–06" numbering. |
| /use-cases (hub) | pass with fixes | Same structure and issues as /compare. |
| /alternatives (hub) | pass with fixes | Same structure. The board avatars read as initials ("Sg", "Ao", "Fd"). |
| /solutions (hub) | **send back** | Not rebuilt. It is the pre-reset page: "Sheet S-01 / Business systems architecture / Example data", register numbering, "Available now / By arrangement" pills, step pills, 299 text runs under 12px at 390, 22.9 phone screens and 10.4 desktop screens. It fails nearly every item in §J's list. |

## 2. The eight answers (family)

1. **Independently art-directed? No.** One hero, one stage and five windows on every page. The quick-pass sheets (`quick/sheet-1440-qs_*.png`) show 36 first screens that differ only in the window's content.
2. **Real, professionally designed software? Yes.** The windows are clean, well set and believable: the results page, transcript, rank grid, ads table and site builder. Most are generic in-house apps ("Ascervon crawl", "Ascervon workflows", plain "Analytics") rather than the real platforms §M asks for (GA4, Search Console, Business Profile, Google Ads, Meta, Shopify, Klaviyo).
3. **Proportionate? Yes.** 5.1–6.0 desktop screens. H1 is 58.7px at 1440, in line with the benchmark's 58px. Two exceptions: the long serif pull quotes, and three-line H1s on long service names.
4. **Copy natural and necessary? No.** The language is good, but the template splits each intro paragraph. Sentence 1 becomes the hero line and sentence 2 opens the lower section, so about ten pages read broken below the demo: "They go to retyping intake notes…" (law firms), "With dozens…" (multi-location), "Some are useful." (attribution), "Healthcare SEO has to serve both…". Some hero lines also repeat the tagline ("Built from the catalog." / "the ads are built from the catalog").
5. **Phone experience exceptional? No.** It is compact (6.4–8.0 screens) with no page overflow from 320 to 430, but:
   - demo text is clipped ("Peop", "Marketing manag", "Acquisiti", "Paid clicks, last w…", "4 of 5 …", "Main line" cut at the right);
   - on the 10 comparison and alternatives pages plus the hubs, an empty dark stage header about 60px tall carries only a pause icon;
   - the first frame is blank.
6. **Motion immediate and purposeful? No.** The server-rendered and pre-hydration frame is an empty table or transcript (`shots/sheet-nojs.png`). Even on the lighter phone run the content took about 3s to appear (`frames/sheet-seoe-390.png`). The motion is one thing at a time: rows flip from Problem to Fixed and a number counts up. There is no dimensionality and nothing runs in parallel. Reduced motion correctly shows the end state.
7. **Expertise without trying too hard? Yes.** BAAs and cleared devices for dental, facet indexing, feed custom labels, state-bar review rules, geo holdouts. Specific and calm.
8. **Belongs on a globally respected company's site? No.** Not yet. It reads as a well-made template system rather than 44 art-directed pages.

## 3. Failure patterns (§J 1), with evidence

- **Repetitive dashboards / identical compositions: present, the main problem.**
  - `shots/sheet-scenes-a.png`: the local SEO, dental and attribution closing dashboards are the same layout.
  - `quick/sheet-1440-qs_ac.png` and `quick/sheet-1440-qs_ad.png`: the opening checklist on seo/b2b-saas, healthcare, home-services, professional-services, web-design, paid-media ecommerce and fintech, rebrand and website-redesign.
  - `quick/sheet-1440-qs_aa.png`: six compare/alternatives boards.
- **Repeated status indicators: present.** Green "Fixed" / "Checked" / "Decided" / "Approved" pills with "4 of 5 fixed" counters on 13+ heroes, and "Sent / Done / Published" pills on the boards.
- **Bluish-grey interfaces: absent**, except the seo-vs-ppc calculator (`shots/compare_seo-vs-ppc-1440-s04.png`).
- **Neon / glow: present once.** The text-shadow on "$27.00" on seo-vs-ppc, verified by computed style (`taps.js` output). No other glow was found in the family pages I measured.
- **Fake three-dot chrome: absent.**
- **Decorative numbering / identifiers: present.**
  - The hubs number their lists "01–06" (`shots/sheet-compare-hub.png`).
  - /solutions has "Sheet S-01" and register numbers (`shots/sheet-sol-1440.png`).
- **Excessive captions / disclosures: absent** on rebuilt pages, which carry one "Working example" chip at most. /solutions still shows "Example data".
- **Oversized: mostly absent.** The serif pull quote on attribution at 1440 runs 9 lines (`shots/solutions_marketing-attribution-1440-s02.png`). Long H1s run to three lines.
- **Animations slow to communicate: present.** The first frame is empty (`shots/sheet-nojs.png`, `frames/sheet-seoe-load.png`). On seo-vs-ppc the resting state contradicts the caption (`frames/sheet-ppc.png`).
- **Long mobile pages: absent**, except /solutions (22.9) and seo-vs-ppc (9.1).
- **Inconsistent type/radii: absent** within the rebuilt pages. The calculator and /solutions break the system.
- **Lower sections as document stacks: partly.**
  - The "What changes" section (serif pull quote with a white list card), the tabbed table, the FAQ and "Keep reading" repeat on every page.
  - "What you get" on solutions is two plain ruled lists.
  - "Keep reading" leaves a 400px empty left column at 1440 (`shots/services_seo_ecommerce-1440-s04.png`).
  - About the same standard as the SEO benchmark's lower half. Below hospitality's guest-record section.

## 4. Send-backs, ranked

1. **must:** Give each page its own film. Retire `Report` as the default closing scene and `Audit` as the default opening scene.
   - Close each film on the platform that discipline actually reports in: GA4 or Looker Studio for attribution, Search Console for SEO, Business Profile Performance for local, Google Ads or Meta for paid, Shopify Analytics for ecommerce, Klaviyo for email, the PMS schedule for dental.
   - Open on something other than a pass/fail checklist.
   - Target: no window composition used on more than about a quarter of the films. No two pages in the same service or same industry with the same first frame.
2. **must:** Bring the stage up to §M and the homepage's "Watch the work move".
   - Show several things happening at once: a second window or app layered with depth, a cursor acting across them, cross-app hand-offs.
   - Use real platform marks and interfaces instead of "Ascervon crawl / workflows / Analytics".
   - Add dimensionality to the stage: layered windows, perspective or parallax on scroll.
3. **must:** Rebuild /solutions. Remove "Sheet S-01", the "Example data" caption, register numbers, the status pills and the sub-12px labels. Bring it to 8 phone screens or fewer.
4. **must:** seo-vs-ppc calculator.
   - Restyle it as a light app window in the family's material.
   - Remove the text-shadow, the gradient fill and the duplicate "INTERACTIVE" badge.
   - Replace "%" in visible copy (e.g. "60 in 100" or an "of revenue" label), per the banned list.
   - Make inputs at least 44px tall on phone.
   - Fix the hero scene so its resting state shows what the caption says, and fill the empty lower half of the window.
5. **must:** Render a meaningful first frame on the server: rows in their "before" state, transcript lines present, board cards present. Then animate from there.
6. **must:** Phone fit for the demos at 320–430.
   - No clipped labels: let tab strips scroll or shorten them, wrap names, drop the "Or C" person chips.
   - Remove the empty stage header row when there is no identity (compare, alternatives, hubs).
7. **must:** Fix the split-intro copy. The lower section must read on its own (rewrite sentence 2 on every page where it starts with "They / With / Some / What they… though / …both"). Remove hero lines that repeat the tagline.
8. **must:** retainer-vs-project needs a real demonstration. For example: the same scope priced as a project with a change request, versus a retainer's monthly capacity being re-planned. Remove the "Weekly reporting" card (cadence commitment).
9. **should:** Hubs get their own demonstration rather than a tour of the children's first scenes. Drop the "01–06" numbering.
10. **should:** Lower sections vary per page. Today every page stacks the same three sections: "What changes" (serif plus list card), the tabbed "Where we start / What goes wrong" table, and the FAQ. Shorten the serif pull quotes to two or three lines. Fill or remove the empty left column of "Keep reading".
11. **should:** Close the dead space at the left of the tab strip inside the stage header (an empty slot of about 100px on service pages and about 340px on comparison pages at 1440).
12. **should:** Fix three-line H1s on long service names (e.g. "Local SEO for multi-location & franchise." hyphenates as "multi-/location"). Shorten the visible H1, or let the tagline carry the second idea.
13. **should:** On the DIY builder page, replace the line chart used as the studio's "Room plans" photo with an interior image crafted in code or a webp render.
14. **should:** solutions/marketing-attribution "Budget changes made on the evidence each quarter" and "Decision log and review cadence" lean toward cadence commitments. Phrase them as outcomes, not a schedule.

## 5. What is strong and should be kept

- The light app-window material on the dark shell is consistent and free of glow. The type, radii and spacing match the SEO benchmark exactly (H1 58.72px versus 58.08px).
- The specific scenes are the pattern to follow:
  - dental voice call with the "This call" panel;
  - the seo/ecommerce results page with AI answer, citation and rank tracker;
  - local rank grid;
  - attribution credit bars and geo-holdout test;
  - home-services search-ads campaigns with booked-job goals;
  - DIY site builder;
  - CRO funnel by device.
- Copy is US-market, specific and honest:
  - FAQ answers say "No" to guarantee questions;
  - no named competitor is disparaged or given figures;
  - no prices, testimonials or claimed client results;
  - every invented business I searched returned no real match.
- Phone length is 6.4–8.0 screens with no page-level overflow at 320, 375, 390 or 430.
- Reduced motion shows complete end states.
- The interactive "Signs you need this" and migration checklists are useful and quiet.

## 6. Measurements

| Page | 1440 screens | 390 screens | words (390) | H1 1440 / 390 | <12px runs | overflow 320–430 |
|---|---|---|---|---|---|---|
| seo/ecommerce | 5.31 | 6.36 | 453 | 58.7 / 35.7 | 1 (avatar letter) | none |
| ai-automation/dental | 5.59 | 7.72 | 708 | 58.7 / 35.7 | 1 | none |
| local-seo/multi-location | 4.96 | 6.77 | 547 | 58.7 / 35.7 | 0 | none |
| solutions/marketing-attribution | 5.81 | 7.41 | 530 | 58.7 / 35.7 | 0 | none |
| use-cases/website-migration | 5.96 | 7.79 | 684 | 58.7 / 35.7 | 0–1 | none |
| compare/seo-vs-ppc | 6.94 | 9.09 | 651 | 58.7 / 35.7 | 3–8 (calculator 11px) | none |
| compare/retainer-vs-project | 5.59 | 7.54 | 590 | 58.7 / 35.7 | 0 | none |
| alternatives/diy-website-builders | 5.68 | 7.99 | 640 | 58.7 / 35.7 | 0 | none |
| /solutions (old) | 10.40 | 22.89 | 2519 | 77.9 / 35.9 | 299 | none |
| Benchmark /services/seo | 5.60 | 6.57 | 428 | 58.1 / 37.3 | 0 | — |
| Benchmark hospitality | 5.67 | 7.83 | 549 | 60 / 37.3 | 0 | — |
| Originals (4 sampled) | 8.6–10.4 | 11.6–14.9 | 907–1241 | — | — | — |

Quick pass, 36 other pages: 5.06–6.04 desktop screens and 6.61–7.96 phone screens, one H1 each, scrollWidth equal to the viewport everywhere.

Tap targets on phone:
- The seo-vs-ppc number inputs are 94–99×25px and the range tracks 4px.
- Breadcrumb links are 21px tall. This is site-wide and the same on the benchmarks.

Truthfulness: the scan of all 48 pages found:
- no banned phrases, except "guarantee" inside negated FAQ answers, and "%" in the seo-vs-ppc calculator;
- no prices, testimonials or claimed outcomes;
- dollar figures appear only inside fictional clients' screens.

Invented businesses web-searched, none matching a real US business: Quenby & Pell, Ovenden Dental, Gearloft, Tamsell Home, Fenlowe Outdoor, Saltmere, Corbel Heating & Air, Wendle, Stackmoor, Tallyroot, Gantrywise, Ledgerpine, Penmoss, Thimbleway, Trovella, Cindral, Okenfold Coffee, Halvery Outfitters, Ashcombe Health, Wrenfield Dental, Hearthwick, Steadfoot Foundation Repair, Marrowby Mutual, Quenlow Credit Union, Larkmoor Pediatrics, Tarnby Electric, Dunmarra Plumbing. One near-hit: "Ovenden" is a UK dentist's surname (Lowerbank Dental Practice, UK), which is not a conflict.

## 7. Quick-pass outliers (36 other pages)

- **All six compare boards and all four alternatives pages** (agency-vs-in-house, agency-vs-freelancers, fractional-cmo-vs-agency, full-service-vs-specialist, freelance-marketplaces, in-house-marketing-team, traditional-marketing-agency): empty stage header slot at 1440 and 390, and clipped board text on phone (`quick/compare_agency-vs-in-house-390-s01.png`). Four compare films are just Board → Board.
- **solutions/rebrand:** opens on the stock checklist ("What people understand today", Agreed pills). Branding should open on an editorial identity presentation (§J 4). The Brand scene that follows is the right idea and should lead.
- **seo/b2b-saas, seo/healthcare, seo/home-services, seo/professional-services, web-design/b2b-saas, paid-media/ecommerce, paid-media/fintech, solutions/website-redesign:** identical opening checklist with the Fixed/Approved/Decided pills and big-number card. Effectively the same first screen eight times.
- **use-cases/organic-traffic-drop:** two of its three scenes are the stock dashboard (Report → Audit → Report).
- **compare/full-service-vs-specialist-agency:** opens on the stock dashboard.
- **Phone, paid-media b2b-saas, fintech and home-services:** 12–17 elements extend past the viewport inside the ads window. No page scroll results, but columns are cut off.
- **Good outliers to copy from:** cro/ecommerce (funnel by device with product test), email-marketing/ecommerce (flow canvas with a real email), local-seo/dental (Business Profile with review reply), paid-media/home-services (search-ads campaigns with ad preview), use-cases/scaling-paid-media (Ads Manager with product creative).

## 8. Files that best support the verdict

- `shots/sheet-scenes-a.png`: the same closing dashboard on three unrelated pages.
- `quick/sheet-1440-qs_ac.png`: the same opening checklist repeated across SEO, paid and web pages.
- `quick/sheet-1440-qs_aa.png`: the comparison boards.
- `shots/sheet-nojs.png`: empty first frame.
- `frames/sheet-seoe-load.png`: empty hero for seconds after load.
- `shots/compare_seo-vs-ppc-1440-s04.png`: glow calculator, "%" and duplicate badges.
- `frames/sheet-ppc.png`: the seo-vs-ppc hero rests on a results page with no ads.
- `shots/sheet-sol-1440.png`: /solutions still the old page.
- `quick/compare_agency-vs-in-house-390-s01.png`: phone clipping and empty stage header.
- `shots/sheet-320-top.png`: 320 clipping across five pages.
- `shots/solutions_marketing-attribution-1440-s02.png`: "Some are useful." orphan and the oversized serif pull quote.
- `shots/services_ai-automation_dental-medical-practices-1440-s01.png`: the strongest hero, as the pattern to build from.
