# Re-review: industry hubs, group A (round 8)

Pages: `/industries/ecommerce`, `/industries/b2b-saas`, `/industries/healthcare`,
`/industries/professional-services`, `/industries/home-services`. Build reviewed: worktree
`prop/industries-a` at `6275562` (the `.next/COMMIT` served on :3701).
Benchmarks: `/industries/hospitality-luxury`, `/` and `/services/seo` on :3000. Originals are on :4000.
Previous review: `../../review7/industries-a/REVIEW.md`. All paths below are relative to this folder.

**Server note.** :3701 went down (connection refused) at about 19:20, partway through my capture run,
and stayed down for more than 15 minutes. I did not restart it. To finish, I served the same build
(identical `BUILD_ID` `EHO-IcqWwI2KzgI5xxYZy`, with HTML byte-identical to :3701's apart from the port)
read-only on my own port 3791 against a copy of the sqlite file in `db/`. I used it for healthcare at
320, reduced motion, the two recordings and the narrow-width checks. I stopped it by PID afterwards.

## 1. Verdicts

| Page | Verdict | Previous |
|---|---|---|
| Ecommerce | **pass with fixes** | pass with fixes |
| B2B SaaS | **pass with fixes** | pass with fixes |
| Healthcare | **pass with fixes** | pass with fixes |
| Professional services | **pass with fixes** | send back |
| Home services | **pass with fixes** | pass with fixes |

None of the five passes outright, so none can go to the founder as finished today.

This round fixed what it was asked to fix:
- the offer lines;
- the cart count;
- the 320 table slice;
- the SaaS "Walk-in cooler 2" heading;
- the SaaS first frame;
- the professional-services client file, now a real interactive matter file;
- the half-empty professional-services frames and its three-line H1;
- the home-services before/after photos;
- the healthcare paid-media wording.

Every page still has at least one defect a founder would see on a phone in the hero tour: text
clipped at the card edge (four pages) and an empty kanban column (professional services). Two
imagery problems also remain:
- **Home services:** the new Blender van is a flat, grey-sky CG mock-up well below hospitality's
  photography.
- **Healthcare:** it still carries three crude images: a flat blue rectangle as its social "photo",
  a skeleton-line fax and a black-slab phone.

Professional services also tells one story with three different dates. All of these are small, specific
fixes. Pages built to this template on this rendering standard should reach pass in one more round.

## 2. The eight answers (directive §12)

Order: art-directed / real software / proportionate / copy natural / phone exceptional / motion immediate /
expertise without trying / globally respected.

- **Ecommerce:** Y / Y / Y / Y / **N** / Y / Y / Y
  - Phone: the Conversion moment's title is cut mid-word at every phone width
    ("Phone product page: shippir" at 390, "sh" at 360, "pa" at 320). See `sheets/narrow-all2.png`
    (top row) and `crops/ecom-390-conv2.png`.
  - Otherwise clean and compact: 7.07 screens at 390 against 7.83 for hospitality.
- **B2B SaaS:** Y / Y / Y / Y / **N** / Y / Y / Y
  - Phone: the importer header reads "Pemberli" at 320 and "Pemberline Foo" at 360, cut with no
    ellipsis (`sheets/narrow-all.png`, bottom row). Everything else at 320–430 is clean, and the
    old "Walk-/in/cooler/2" break is fixed.
- **Healthcare:** Y / **N** / Y / Y / **N** / Y / Y / Y
  - Real software: Social shows a flat blue rectangle and a "Sat 9 to 6" tag as the post photo, the
    referral fax is still skeleton lines, and the recall phone is a black slab with the bubble at its
    foot (`crops/hc-imagery.png`).
  - Phone: the holiday-hours grid in Local search is cut at the card edge: "Published" becomes "P" at
    320 and "Publishe" at 360 (`sheets/narrow-all.png`, top row; `crops/hc-320-clips.png`).
- **Professional services:** Y / Y / Y / Y / **N** / Y / Y / Y
  - Phone: Engagement automation shows an empty "Proposal sent · 3" column at every phone width
    (`frames/professional-services-390-tab06b.png`, `sheets/narrow-all2.png` middle row).
  - The H1 sets four lines on a phone. That is acceptable, but it is the tallest phone hero of the five.
- **Home services:** Y / **N** / Y / Y / **N** / Y / Y / **N**
  - Real software: the van render reads as a 3D blocking pass: untextured concrete, flat grey sky,
    blocky wheel arches and no depth of field (`crops/hs-brand.png` vs `crops/hosp-photos.png`).
  - The Conversion phones are still grey wireframes.
  - Phone: in the first moment at 320 the "Booked · we text when the tech is on the way" button runs
    past its card and is cut ("…on the wa") (`crops/hs-320-clips.png`). The AI call agent shows
    a single agent line and about 200px of empty grey at 320–375; the caller's problem is never seen
    (`sheets/narrow-all2.png`, bottom row).

## 3. The six §K lines

- **Dimensionality: yes, with gaps.**
  - Strong: layered light product windows on the dark shell; the PS stacked proposal papers; the
    ecommerce packaging cube and journal; the receipt paper; the PS client file sitting on a lit paper
    band with real elevation.
  - Gaps: the healthcare imagery and the HS van and wireframe phones flatten the moments they sit in.
- **Product identity: yes.** Each product has its own identity:
  - Hartwold cream cookware;
  - Trellicor green maintenance SaaS;
  - Tollenby navy serif health system;
  - Wexcombe oxblood serif firm;
  - Kilnmoor navy and orange trade.

  Each also has its own type, palette and products. No two pages look like the same app with swapped words.
- **Premium motion: yes, mostly.**
  - The first frame is complete with JS off on all five (`sheets/nojs-1440.png`, `sheets/nojs-390.png`).
  - The first state change comes within about 0.5–1 s of paint, and each moment makes its point in
    about 1–2.5 s (`sheets/e1440-video-tl.png`, `sheets/b2b-saas-1440-load.png`).
  - Reduced motion shows the resolved first moment, static (`sheets/rm-1440.png`).
  - Remaining issue: autoplay cross-fades still pass through a near-empty stage. At the 6 s
    phone first screens, 2 of 5 pages were caught mid-fade on a blank white or grey panel
    (`sheets/first-320.png`, PS and HS).
- **Art-directed lower sections: yes.** All five connect sections are now staged and interactive:
  - the ecommerce receipt (first and second order);
  - SaaS's account timeline with stores stepping 0 → 40 → 62;
  - healthcare's data-boundary switcher;
  - the PS client file with a fee chart whose marker follows the selected entry;
  - the HS dispatch board filtered by source.

  Healthcare's card is still small on its 600px paper band (`shots/n-healthcare-1440-s02.png`).
- **Compact readable phone: partly.**
  - Screens at 390: 6.89–7.50, all below hospitality's 7.83.
  - Nothing under 12px.
  - Tap targets: the only one under 44px is the last tab's partial width (40×44 or 39×44).
  - No document overflow at any width.
  - Failures: the clipping defects above (ecommerce, SaaS, healthcare, home services) and the PS
    empty column.
- **Commercial commitments: no new ones.**
  - No prices, terms, timelines or guarantees as the company's offer.
  - No %, Nx or banned words in rendered copy at 1440.
  - "every month" appears only inside Trellicor's fictional ad.
  - "A senior person reads every brief and replies with where we would start" remains on all five, as
    it does on the approved hospitality page; it is inherited (should 19 below, a founder question).

## 4. Previous `must` items

| # | Item | Status | Evidence |
|---|---|---|---|
| 1 | "Every course is at work in the map above" on all five | **Fixed** | Each page has its own line: "…on one store's orders" (ecommerce), "…on one account's year" (SaaS), "…around one practice's front desk" (healthcare), "…for one firm and its partners" (PS), "…from the call to the driveway" (HS). No "course" anywhere except a patient's "Of course." in healthcare. Hospitality keeps its own line. (`sheets/ecommerce-1440-screens.png`, `sheets/professional-services-1440-screens.png`) |
| 2 | HS: replace before/after capsules; lift the van | **Partly fixed** | The before/after is now a Blender basement swap with block wall, joists and copper, believable at hero size (`crops/hs-social.png`). The van is rendered with a yard sign, but its quality is well below hospitality's renders: flat grey sky, untextured slab, low-poly body, no depth of field, no light source (`crops/hs-brand.png` vs `crops/hosp-photos.png`). |
| 3 | Ecommerce 320: products table slices a row | **Fixed** | The table now ends on the "Brass knob, sp… · Excluded" row boundary (`sheets/ecommerce-320-tabs.png`, frame 3). |
| 4 | SaaS 320: "Walk-/in/cooler/2" | **Fixed** | Title and status stack: "Walk-in cooler 2 / Offline · 3 saved on this tablet" (`sheets/b2b-saas-320-tabs.png`, last frame). |
| 5 | Ecommerce: "Cart 1" vs "2 items" | **Fixed** | The badge steps 0 → 1 → 2 with the drawer's "1 item" → "2 items", subtotal $340 (`sheets/ecom-390-load.png`). |
| 6 | PS: rebuild "One engagement, one file." | **Fixed** | A real matter file: a fee step-chart ($16,650) whose marker moves to the selected date, a dated timeline of 8 entries with service chips, and each entry expanding in place with its own content (article, booking detail, proposal scope, signing, document checklist, invoice lines). Fees reconcile: proposal $14,500 in two parts = $7,250 + $7,250, plus $2,150 added work = $16,650. Works on the phone too. "Client 2041" is gone. (`sheets/ps-conn-1440.png`, `sheets/ps-390-file.png`) |
| 7 | PS: fill or shorten half-empty moments; H1 to two lines | **Mostly fixed** | People has four advisors plus a profile and slot picker. Insights has the interview transcript beside the article. Year-end has segments with the email preview. Analytics has three KPIs, a sources chart, a pieces table and a practice bar. The H1 is two lines at 1440 and the service links sit at y≈400 (`sheets/professional-services-tabs-0.png`, `-1.png`). Conversion's right column is still half empty, and Engagement automation's phone layout is broken (see below). |
| 8 | SaaS: empty first frame and blank panels | **Fixed** | The first frame shows the enriched company, the rep and the slots, with JS off too (`shots/nojs-b2b-saas-1440.png`). Route, Import, Pipeline and Search are full (`sheets/b2b-saas-tabs-0.png`, `-1.png`). |

**Main `should` items:**

| # | Item | Status |
|---|---|---|
| 9 | Tour cadence; empty stage between moments | **Partly.** First change at about 0.5–1 s after paint. Moments still cross-fade through a near-empty panel (`sheets/first-320.png`). |
| 10 | Shared blurred-pane backdrop | **Not fixed.** The same window-mullion backdrop is behind all five heroes (`crops/backdrops.png`; hospitality's rendered interior on the right). A `heroAmbient` prop was added to the hub types but is not used. |
| 11 | Healthcare fax, recall phone, data card, US spelling | **Spelling fixed** ("canceled"). **Fax, phone slab and small data card not fixed** (`crops/hc-imagery.png`). The Social post "photo" is also crude (new finding). |
| 12 | Healthcare paid media defers to the privacy officer | **Fixed.** Chip "Pending privacy officer". "Proposed, sent from the server: booking_confirmed, Clinic region: Triangle". Never sent: page address, visit type, name, email, phone. "The practice's privacy officer decides what, if anything, is sent. Nothing goes until they sign off." Browser ad tag on booking pages: Off. No click ID. No compliance claim. The data-boundary row says "At most, that a booking happened… if the privacy officer allows it." The FAQ leaves compliance to the privacy officer or counsel. All three agree. |
| 13 | Decorative IDs, reused figures | **Mostly.** "Run 4,118", "Client 2041…" and "1,214" on Kilnmoor are gone; Kilnmoor now shows 862 reviews. Job #48127 is $412 in both Job automation and Field apps. "Job #48127" still appears on two surfaces, and the receipt still reads "Order Q-20417", a Quenby leftover. |
| 14 | HS Conversion wireframe phones | **Not fixed** (`sheets/home-services-tabs-1.png`, frame 3). |
| 15 | Ecommerce order buttons 36px | **Fixed** (no sub-44px targets on the ecommerce phone). |
| 16 | HS phone call transcript clipped | **Not fixed**: one agent line and an empty grey field at 320–375. |
| 17 | PS phone search drops the AI answer | **Fixed**: the answer's substance is shown (`sheets/professional-services-390-tabs.png`, frame 2). |
| 18 | Identical Analytics/Conversion across pages | **Fixed for Analytics, partly for Conversion.** Analytics now varies: waterfall, pipeline with deal table, cost heat-grid, KPI and pieces table, channel table. Conversion is still "A/B bars + Running pill" on healthcare, PS and HS. |

## 5. Failure patterns (§J.1 and §K), fresh

| Pattern | Found? | Evidence |
|---|---|---|
| Bluish-grey sameness | No | each product's own palette (`sheets/nojs-1440.png`) |
| Neon / decorative light | Low: only the shared blurred-pane hero backdrop | `crops/backdrops.png` |
| Oversized components | No: H1 is 60px at 1440, 36–38.5px on phone | measurements |
| Three-dot chrome | No | — |
| Repetitive dashboards | Low: Conversion A/B bars on three pages | `sheets/healthcare-tabs-1.png`, `sheets/professional-services-tabs-1.png`, `sheets/home-services-tabs-1.png` |
| Terminal clutter | Yes, four dark mono panels remain: ecommerce "Order service" event list, healthcare `12:58 appointment.canceled`, PS `files service 09:41 request.opened 1099s`, HS "Office · live Board: #48127…". Ecommerce's is the most designed; the other three read as filler. | `sheets/professional-services-tabs-1.png` last frame; `sheets/healthcare-tabs-1.png` last frame |
| Numerical identifiers | Low: "Job #48127", "Order Q-20417" | as above |
| Skeleton placeholders | Yes, in five places: grey lines under the ecommerce AI-agent product image; the SaaS hero list's grey bar; three grey photo squares in the SaaS inspection checklist; the healthcare fax; the HS conversion phones | `sheets/ecommerce-tabs-0.png` (last), `sheets/b2b-saas-tabs-1.png` (last), `crops/hc-imagery.png` |
| Slow animation | No; see motion above | `sheets/e1440-video-tl.png` |
| Long phone | No: all below hospitality at 390 | measurements |
| Flat minimalism (§K) | No; lower sections are staged and interactive | connect sheets |

## 6. Checks asked for

- **Offer line is each page's own, no "course":** yes, on all five (section 4, item 1).
- **Home-services Blender renders vs hospitality:**
  - The water-heater pair is believable, though evenly lit and plastic next to hospitality's dusk
    exteriors and food shots with bokeh.
  - The van is clearly below standard: a blocking-stage render with a grey sky and no materials
    (`crops/hs-brand.png`, `crops/hosp-photos.png`).
- **Professional-services client file is interactive per entry:** yes.
  - All 8 entries change content at 1440 and on the phone, and the fee marker tracks the date
    (`sheets/ps-conn-1440.png`, `sheets/ps-390-file.png`).
- **First frames complete with JS off:** yes, all five at 1440 and 390 (`sheets/nojs-1440.png`,
  `sheets/nojs-390.png`).
  - "Pause the tour" renders but does nothing without JS, as on hospitality.
  - Hartwold shows "Cart 0" until JS runs, which is correct.
- **Clipping at 320–430:** four defects; see the `must` items. There is no document-level horizontal
  overflow at any width (`scrollWidth == clientWidth`).
- **Internal hrefs vs :4000:** nothing dropped except the same set hospitality dropped and the
  founder approved: the breadcrumb "/" and the eight `/start?need=…` chips. The `/start?from=…` CTA
  replaces them.
  - Every `/locations/*`, `/research*`, `/guides/*` and `/answers/*` link in `<main>` on :4000 is
    present on :3701, with equal counts per page (`mainhrefs.json`).
  - Added: 10–14 `/services/*` links per page from the offer map.
- **Healthcare paid media defers to the privacy officer, no compliance claim:** yes (section 4, item 12).
- **Numbers agree across moments:** mostly. Reconciled:
  - Hartwold receipt: 245 − 64 − 12 − 111 = 58; waterfall: 245 − 84 − 19 − 8 − 0 − 6 = 128; cart $340.
  - SaaS: 1,312 − 3 = 1,309 assets; stores 0 → 40 → 62; day 6 = Mar 24.
  - PS fees: $16,650; analytics 312 + 296 + 118 + 74 = 800 = 452 + 214 + 134; 800 / 79 = $10.1k;
    $176k / 11 ≈ $16k.
  - HS: 198 − 79 = 119 = 54 + 38 + 27; 318 + 742 + 905 = 1,965; board 3 + 2 + 2 + 3 = 10 jobs,
    $2,734 + 6,229 + 686 + 96 = $9,745; $412 on both job surfaces.
  - All weekdays checked are correct for 2027–28.

  Disagreements:
  - **PS:** the client file has the engagement signed Tue, Feb 2, with kickoff Thu, Feb 4, 9:00 am.
    The Engagement automation moment shows the same "Machine shop, Anoka" with kickoff
    "Thu, Mar 18, 9:00 am" under "New engagements · March".
  - **PS:** the People moment books Mira Castell for "Tue, Apr 13, 10:00 am"; the file says
    "Tue, Jan 19, 10:00 am · video", for the same manufacturing and R&D-credit visitor.
  - **PS:** the same 6-minute Mira Castell article has two titles: "The R&D credit for Minnesota
    manufacturers: what counts" (Search, file) and "The R&D credit isn't for labs. It's for shop floors."
    (People, Insights).
  - **Ecommerce:** Paid media's "Margin after shipping" for the Dutch Oven is $118. The waterfall gives
    245 − 84 − 19 = $142 ($134 after fees).
  - **Ecommerce:** the wholesale reorder is 3×4 + 1×4 + 2×6 = 28 units, but "stock.reserved · Reno
    warehouse · 30 units held".
  - **SaaS:** routing is stamped "Thu 9:42 am" while the account timeline has the demo booked on Mar 9,
    a Tuesday.
- **Truthfulness:** no %, "percent", Nx, guarantee or any banned phrase in rendered copy. No cadence
  promised as the company's term.
- **New names, web-searched:** Hartwold, Corrowan Kitchen Supply, Trellicor, Pemberline Foods, Dunstrel
  and Kilnmoor all returned no matching business.
  - Nearest hits were unrelated: "Pemberton's Gourmet Foods" (a Maine co-packer), Trellis or Trellix
    software, a Kilpatrick HVAC listing, and fantasy-wiki "Dunstan".
  - Each name appears once in the branch's `src`.
  - **Scope flag:** "Dunstrel" was introduced by editing `src/components/industry/worlds/ProfessionalWorld.tsx`
    (Callowmere → Dunstrel, commit 7af7302). That file is outside this family's folders and is rendered
    by `IndustryWorld` on other routes; it is not on these five pages. The change is text only, but the
    builder's report should list it as a non-family edit.
- **Hospitality on :3701 vs :3000:** identical under reduced motion.
  - First screen: 0 differing pixels at 1440 and at 390.
  - Full page at 390: 0 differing pixels (6758px tall on both).
  - Full page at 1440: 239 pixels differ, all inside the fixed header's glass strip (y 23–49), from
    the header's backdrop blur being sampled at a different moment; the header content is identical
    (`hosp/hdr-cmp.png`). Heights match (5103px).
  - Hospitality keeps "Every course is at work in the map above."

## 7. Send-backs, ranked

### `must`
1. **Home services: re-render the van (Brand & content) to hospitality's level, or replace it**
   (`crops/hs-brand.png`).
   - It needs real materials: painted metal, glass, rubber, decal, and concrete with texture.
   - It needs a light source (low winter sun or dusk), an HDRI sky instead of flat grey, a longer
     lens with shallow depth of field, and a house or driveway context. Hospitality's exteriors are
     the bar.
   - Failing that, crop to a believable detail (the door decal and yard sign) rather than show the
     whole low-poly vehicle.
2. **Healthcare: replace the three crude images** (`crops/hc-imagery.png`).
   - The Social post "photo" (flat blue rectangle and "Sat 9 to 6" tag): render the clinic entrance,
     or show the post as text plus a believable rendered still.
   - The skeleton-line fax: a referral form with letterhead, field labels and redaction bars.
   - The black-slab recall phone: a real lock-screen or messages UI.
   - This is the same standard that made the HS capsules a `must` last round.
3. **Phone clipping, four places. Each must fit or ellipsize at 320–430:**
   - **Ecommerce Conversion title**, cut at every phone width ("shippir", "sh", "pa")
     (`sheets/narrow-all2.png`, top row). Shorten it to "Phone product page" or wrap it.
   - **Healthcare Local search holiday-hours grid**: "Published" cut to "P" at 320 and "Publishe" at
     360 (`sheets/narrow-all.png`, top row). Stack it to one location per row under 380px.
   - **Home services first moment at 320**: the "Booked · we text when the tech is on the way"
     button overflows its card (`crops/hs-320-clips.png`). Wrap it, or use "Booked · we'll text you".
   - **SaaS AI agents header**: "Pemberli" at 320, "Pemberline Foo" at 360 (`sheets/narrow-all.png`,
     bottom row). Let the name ellipsize, or drop the filename chip under 380px.
4. **Professional services phone: the empty "Proposal sent · 3" column** in Engagement automation, at
   every phone width (`frames/professional-services-390-tab06b.png`). Show the three cards compactly,
   or drop the column and keep "Signed" plus "On signing" full width.
5. **Professional services: make the one story agree.**
   - The file's kickoff is Thu, Feb 4; Engage shows Thu, Mar 18.
   - The file's first meeting is Tue, Jan 19; People books Tue, Apr 13.
   - One article has two titles.
   - Pick one date set and one title. The page's claim is "one engagement, one file", so the tour must
     match the file.

### `should`
6. **Home services phone: AI call agent.** At 320–375 only the last agent line shows over about 200px
   of empty grey. Show caller then agent (the "nine degrees out" line carries the scene) and size the
   panel to its content.
7. **Home services Conversion:** put a real Kilnmoor mobile page behind each sticky bar instead of
   wireframe bars (carried over from should 14).
8. **Healthcare data-boundaries card:** enlarge it or give it a second layer, for example the
   selected system's actual payload, so it holds its 600px band. The "Schedule service" pill wraps
   alone onto a second line.
9. **Shared hero backdrop:** use the new `heroAmbient` prop for a per-industry render, or a plain dark
   ground (carried over from should 10).
10. **Cross-fades:** keep the outgoing moment until the incoming one has its first layer, so autoplay
    never shows a blank white or grey panel (`sheets/first-320.png`).
11. **Terminal panels:** retire the mono event logs on healthcare Apps, PS Client portal and HS Field
    apps, or design them as product UI the way ecommerce's Order service is. The PS portal's log also
    shows as an empty black slab on phone before it fills.
12. **Skeleton placeholders:**
    - grey lines under the ecommerce AI-agent product image;
    - the grey bar at the top of the SaaS hero list;
    - three grey photo squares in the SaaS inspection checklist (render coil, drain and gasket photos);
    - the half-empty right columns in the healthcare Referral and Conversion frames and the PS
      Conversion frame.
13. **Ecommerce numbers:** make Paid media's Dutch Oven margin match the waterfall ($142 after
    shipping), make the reserve 28 units, and rename "Order Q-20417" (a Quenby leftover).
14. **SaaS:** routing timestamp "Thu 9:42 am" vs demo booked Mar 9 (a Tuesday). Align them.
15. **Conversion composition** is still A/B bars plus a "Running" pill on healthcare, PS and HS. Vary
    one more (ecommerce's bar-and-phone and SaaS's form-length variants show the way).
16. **Desktop length, PS:** 5.91 screens and 704 words, above hospitality's 5.67 and 617. Trim the
    client-file intro or one FAQ.
17. **Founder question (inherited):** "A senior person reads every brief and replies with where we
    would start." is a staffing and process promise. It is on hospitality and all five.
18. **Scope:** list the `ProfessionalWorld.tsx` rename in the builder's report as a non-family edit.

## 8. Strong; keep as the pattern

- **The PS client file.** A fee step-chart tied to a dated timeline, with each entry opening its real
  artefact and the totals reconciling. This is now the best lower section in the family, at or above
  hospitality's guest record (`sheets/ps-conn-1440.png`).
- **One business per page.** Each hub follows one invented business through all 11 services, with
  numbers that reconcile across most moments (section 6).
- **Domain detail a practitioner would recognize:**
  - margin bidding with spare parts excluded;
  - an import assistant that holds 3 unplaceable rows;
  - "Opportunities created" as the ABM objective;
  - a privacy officer gating server events, with the browser tag off;
  - an R&D-credit interview turned into an article;
  - a weather rule raising the heating budget;
  - good/better/best on a tech's tablet with a homeowner signature.
- **The HS before/after basement render** (`crops/hs-social.png`) is the right kind of image for
  this site.
- **SEO intact.** Every locations, research, guides and answers link is kept. FAQ JSON-LD is present.
  There is one h1 per page.

## 9. Measurements

| Page | Desktop screens (1440) | Phone screens 320 / 375 / 390 / 430 | Words 1440 / 390 | H1 1440 / 390 / 320 | Text <12px | Taps <44px (phone) | Doc overflow |
|---|---|---|---|---|---|---|---|
| Ecommerce | 5.45 | 7.70 / 7.13 / 7.07 / 6.91 | 592 / 445 | 60 / 37.3 / 36 | 0 | 0 | none |
| B2B SaaS | 5.64 | 7.47 / 6.92 / 6.89 / 6.80 | 565 / 402 | 60 / 37.3 / 36 | 0 | 1 (last tab 40×44, partial) | none |
| Healthcare | 5.51 | 7.77 / 7.36 / 7.17 / 6.94 | 510 / 424 | 60 / 37.3 / 36 | 0 | 1 (same) | none |
| Professional services | 5.91 | 8.28 / 7.65 / 7.50 / 7.20 | 704 / 512 | 60 / 37.3 / 36 (2 lines at 1440) | 0 | 1 (same) | none |
| Home services | 5.54 | 7.98 / 7.40 / 7.33 / 7.05 | 590 / 442 | 60 / 37.3 / 36 | 0 | 1 (same) | none |
| Hospitality (benchmark) | 5.67 | — / — / 7.83 / — | 617 / 549 | 60 / 37.3 | — | — | none |

The "0px: Pause the tour" text node on phone is the visually hidden label of the icon button; it is not
visible text.

## 10. Supporting files

1. `sheets/ps-conn-1440.png`: the rebuilt client file, all 8 entries (must 6 fixed).
2. `crops/hs-brand.png` with `crops/hosp-photos.png`: the van vs hospitality's renders (must 1).
3. `crops/hs-social.png`: the new before/after (kept).
4. `crops/hc-imagery.png`: healthcare's flat door photo, skeleton fax and slab phone (must 2).
5. `sheets/narrow-all.png`: healthcare grid, HS button and SaaS header clipping across 320/360/375/430 (must 3).
6. `sheets/narrow-all2.png`: ecommerce title clipping, PS empty column, HS call agent across widths (musts 3, 4; should 6).
7. `sheets/professional-services-tabs-1.png`: Engage kickoff "Thu, Mar 18" vs the file's Feb 4 (must 5).
8. `sheets/nojs-1440.png`: complete first frames with JS off.
9. `sheets/e1440-video-tl.png`: the ecommerce load-to-second-moment timeline from the recording.
10. `crops/backdrops.png`: the shared blurred-pane backdrop on all five vs hospitality (should 9).
11. `sheets/first-320.png`: mid-fade empty stages on PS and HS (should 10).
12. `hosp/hdr-cmp.png` with the diff numbers in section 6: hospitality :3701 = :3000.
