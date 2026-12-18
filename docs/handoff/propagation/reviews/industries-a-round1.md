# Independent creative review: industry hubs, group A

Pages: `/industries/ecommerce`, `/industries/b2b-saas`, `/industries/healthcare`,
`/industries/professional-services`, `/industries/home-services`. New pages served at :3701, originals at :4000.
Benchmark: `/industries/hospitality-luxury` at :3000 (founder-approved), plus `/services/seo` and `/`.
Everything below comes from rendered pages: screenshots at 1440, 430, 390, 375 and 320; per-moment captures of
all 11 hero moments at 1440 and 390 (and 320 for ecommerce and SaaS); load sequences at 0–12 s; recordings
(`video/ecommerce-1440.webm`, `video/ecommerce-390.webm`); reduced-motion captures; and computed-style
and contrast scans. File paths are relative to this folder.

## 1. Verdicts

| Page | Verdict |
|---|---|
| Ecommerce | **pass with fixes** |
| B2B SaaS | **pass with fixes** |
| Healthcare | **pass with fixes** |
| Professional services | **send back** |
| Home services | **pass with fixes** (one `must` on imagery) |

The five hubs use the hospitality template faithfully. Each has its own invented business, platforms and
11 moments: Quenby cookware, Vantlow maintenance SaaS, Tollenby Health in the Triangle, the Wexcombe CPA
firm in the Twin Cities, and Kettlerock HVAC in Columbus. The numbers in them are internally consistent:
the receipt reconciles to $58, the margin waterfall to $128, Kettlerock's 198 − 79 = 119 unbooked calls
break down as 54 + 38 + 27, and the Comfort Club segments add to 1,965. Dates fall on the right weekdays,
including Thanksgiving on Thu, Nov 25, 2027. Compared with the originals the change is large. The
originals ran 12–16 desktop screens and 18–24 phone screens, with 1,475–2,198 words, 34–120 text nodes
under 12px, glass "problem" tiles and uppercase breadcrumbs. The new pages run 5.4–5.6 desktop screens
and 6.9–7.3 phone screens at 390, with 390–600 words and nothing under 12px. That is a real improvement.

What holds them below hospitality is consistent across the five:
- **Many frames are half empty.** About a third of the 55 desktop frames leave 30–50% of a white panel blank.
- **Some imagery is crude.** Grey capsule "photos", a clip-art van, skeleton phones and a skeleton fax
  sit where hospitality has rendered photography.
- **The lower "connect" sections are thinner than hospitality's guest record.** Professional services
  is the weakest: one static text card per tab, which is exactly what VISUAL-SYSTEM §"Depth, motion and
  ambition" forbids.

Professional services is sent back for three reasons together: that lower section, the most empty-frame
moments of the five (People, Insights, Engage, Year-end, Analytics), and a three-line H1 that pushes the
service links to the fold at 1440.

## 2. The eight answers (directive §12)

Order: art-directed / real software / proportionate / copy natural / phone exceptional / motion immediate /
expertise without trying / globally respected.

- **Ecommerce:** Y / Y / Y / Y / **N** / Y / Y / Y
  - Phone: the cart badge reads "Cart 1" while the drawer says "2 items". At 320 a table row is sliced
    through. The order buttons are 36px. The first moment holds about 10 s.
- **B2B SaaS:** Y / Y / **N** / Y / **N** / Y / Y / **N**
  - Proportion: the first frame shows the demo form half empty. Search, Route, Import, Pipeline and
    Conversion each leave large blank areas.
  - Phone: at 320 the "Walk-in cooler 2" title breaks one word per line.
- **Healthcare:** Y / Y / **N** / Y / Y / Y / Y / Y
  - Proportion: the data-boundary card is small on a 600px paper band. The slot picker, referral and
    analytics frames have empty halves.
  - Phone (430–320) is clean, readable and recomposed.
- **Professional services:** Y / Y / **N** / Y / **N** / Y / Y / **N**
  - Proportion: there are empty columns in Engage and the People and Year-end panels are mostly blank.
    The H1 runs to three lines and puts the service links at the fold.
  - Phone: the search moment drops the actual AI answer and keeps only "A CPA firm can review…"; the
    first phone screen is 70% blank panel.
  - Lower page: the connect section is a static document card.
- **Home services:** Y / **N** / Y / Y / **N** / Y / Y / **N**
  - Real software: the before/after "photos" are two grey capsules, the van is clip-art, and the
    sticky-bar test shows wireframe phones.
  - Phone: the AI call agent frame is half blank at the top with the start of the conversation clipped.

## 3. Failure patterns (directive §J.1)

| Pattern | Found? | Evidence |
|---|---|---|
| Repetitive bluish-gray interfaces | Mostly no. Each product carries its own palette: Quenby cream, Vantlow green, Tollenby navy, Wexcombe oxblood, Kettlerock navy and orange. | `sheets/ecom-1440-tabs-a.png`, `crops/hc-tabs-00.png`, `crops/ps-tabs-02.png` |
| Excessive neon | No. No coloured box-shadows and no text-shadows. Radial gradients appear only inside product art and on the shared offer card. | `glow.js` output (in this report) |
| Oversized components | No; the H1 is 60px, with 36–38.5px on phone. Professional services' three-line H1 is the exception. | `shots/n-professional-services-1440-first.png` |
| Fake three-dot chrome | No. | — |
| Repetitive dashboards and flow diagrams | Partly. Every page has a horizontal-bar "Analytics" moment and an A/B "Conversion" moment with two bars and a "Running" pill, so the same composition appears five times. Ecommerce Email and SMS is a node-and-arrow flow (closer to Klaviyo, so acceptable). | `crops/saas-tabs-09.png`, `crops/ps-tabs-08.png`, `crops/hs-tabs-08.png`, `crops/hc-tabs-08.png` |
| Excessive technical terminology | Low. Event logs in mono (`order.created`, `appointment.cancelled`, `request.opened 1099s`) appear on ecommerce, healthcare, professional services and home services. This is "terminal clutter" in four dark panels inside light products. | `crops/ecom-tabs-5.png`, `crops/hc-tabs-10.png`, `crops/ps-tab10.png`, `crops/hs-tab10.png` |
| Unnecessary numerical identifiers | **Yes**: "Run 4,118" (SaaS routing), "Client 2041 / 2058 / 1987" (professional services, on four surfaces plus the connect card), "Job #48113", "Job #48127" (home services). The review count "1,214" is reused for both Quenby and Kettlerock. | `crops/saas-tabs-05.png`, `crops/ps-tabs-06.png`, `crops/hs-tabs-04.png` |
| Decorative section numbering | No; the only numbers are the 1–4 step circles in Kettlerock's job automation. | `crops/hs-tabs-06.png` |
| Shimmer | No. | — |
| Repeated status indicators | Some. Green check and dot timelines appear in Routing (SaaS), Help desk (ecommerce), On signing (professional services) and Requested documents. They are acceptable in context but are a shared tic. | `crops/saas-tabs-05.png`, `crops/ps-tabs-06.png` |
| Excessive captions | No; one caption line per moment, carried over from hospitality. | — |
| Repetitive process tiles | No. | — |
| Identical compositions across services | **Partly**: see the Analytics and Conversion row above. Within a page the 11 moments are well differentiated. | as above |
| Inconsistent type, radii and spacing | Mostly consistent with hospitality. | — |
| Slow animations | **Partly.** Each moment completes in about 1–2.5 s, but the first moment then rests about 6–8 s. In the ecommerce recording the first change after load comes at about 10 s on desktop and about 13 s on phone; hospitality moves at about 1.2 s. Moment changes cross-fade through a nearly empty stage. | `sheets/e1440-tl.png`, `sheets/e390-tl.png`, `frames/b2b-saas-1440-load-05000.png`, `sheets/hosp-load.png` |
| Long mobile layouts | No: 6.9–7.3 screens at 390 (hospitality 7.8). | measurements |

**Hero backdrop (builder flag).** All five hubs share one default backdrop. It has 8 children at
`rgba(240,212,166,0.08)` under `filter: blur(16px)`, which reads as soft window mullions and light falling
through them (`frames/b2b-saas-1440-load-05000.png`). Hospitality has no blurred panes; its backdrop is a
rendered interior with a real light source (`shots/b-hosp-1440-first.png`). The new backdrop is faint and
not neon, but it is simulated decorative light, and it is identical on five unrelated industries, which
works against "industries reflect their visual character". It should be either a per-industry render or
plain dark ground.

## 4. Send-backs, ranked

### `must`
1. **All five pages: the offer card says "Every course is at work in the map above."** "Course" belongs
   to hospitality's menu card and means nothing for an ecommerce store, a CPA firm or an HVAC company
   (`sheets/n-ecom-1440.png`, lower right of the offer card).
   - Add an optional prop to `OfferCard` (additive, so hospitality is unchanged), for example "Every
     service here is at work in the tour above."
   - "Map" is also unclear, because the hero is a tour, not a map.
2. **Home services: replace the Social before/after "photos" and lift the Brand van.**
   - The photos are two grey capsules on grey (`crops/hs-tabs-04.png`) and fail §M's "realistic,
     expensive". Render a real basement water-heater swap (a Blender still like hospitality's) or crop the
     moment to text plus a believable photo.
   - The van (`crops/hs-tabs-02.png`) reads as clip-art; give it material, perspective and a yard sign,
     or render it.
3. **Ecommerce at 320: the paid-media products table slices the "Brass knob, spare · Excluded" row
   through its text** (`crops/ecom-320-paid.png`). Hide the row cleanly, or end the table on a row
   boundary.
4. **B2B SaaS at 320: the "Walk-in cooler 2" heading wraps one word per line** ("Walk- / in / cooler / 2")
   because the "Back online · synced" status claims the row (`sheets/saas-320-tabs.png`, last frame).
   Stack the status under the title on narrow widths.
5. **Ecommerce: the cart badge says "Cart 1" while the drawer says "2 items" and the subtotal is $340**
   (`sheets/ecom-390-load.png`, frames 5–10). A merchant spots this at once; make the badge read 2.
6. **Professional services: rebuild the "One engagement, one file." section.** Each tab is the same white
   text card with a title and two lines (`sheets/ps-conn.png`). This is the static document preview that
   §K and VISUAL-SYSTEM forbid, and it sits far below hospitality's guest record
   (`sheets/hosp-1440.png`). Make it a real matter or client file:
   - a timeline down the left with the article, proposal, letter, portal requests and invoices as
     artefacts;
   - fees accruing against the source;
   - the selected entry expanding in place.
   Drop "Client 2041".
7. **Professional services: fill or shorten the half-empty moments.**
   - People (two cards, then 200px blank: `crops/ps-tabs-00.png`): add a third person, or a profile
     preview with the booking slot.
   - Insights (left column three lines in a 400px card: `crops/ps-tabs-04.png`).
   - Engage (three columns with one card each and empty below: `crops/ps-tabs-06.png`).
   - Year-end (blank lower half), and Analytics (blank top third: `crops/ps-tabs-08.png`).
   - Cut the H1 to two lines at 1440 so the service links sit above the fold
     (`shots/n-professional-services-1440-first.png`, links at y≈890).
8. **B2B SaaS: fix the empty first frame and the blank panels.**
   - At load the "Book a demo" card is half white between the email field and the button, before the
     enrichment arrives (`frames/b2b-saas-1440-load-00000.png`, phone `sheets/saas-390-load.png`
     frame 1). The first frame must be complete (VISUAL-SYSTEM Motion), so show the enrichment state at
     rest.
   - Tighten Route (right panel half empty), Assets import, the Pipeline chart (blank top third) and
     Search (`crops/saas-tabs-05.png`, `crops/saas-tabs-09.png`).

### `should`
9. **All five: start the tour sooner and keep the stage visible between moments.**
   - The first moment's action begins about 1.3–2.3 s after load and then rests about 6–8 s
     (`sheets/e1440-tl.png`, `sheets/e390-tl.png`).
   - Cross-fades pass through a nearly empty stage (`frames/b2b-saas-1440-load-05000.png`).
   - Match hospitality's cadence (first change at about 1.2 s) and cross-fade without dropping to empty.
10. **All five: replace or remove the shared blurred-pane backdrop.** See section 3: give each industry
    its own render, as hospitality has, or a plain dark ground.
11. **Healthcare.**
    - Replace the skeleton-line fax in Referral intake with a believable referral form (letterhead, fields
      with redaction bars) (`crops/hc-tabs-06.png`).
    - Give the recall-text phone a real screen: the bubble now sits on a black slab
      (`crops/hc-recall-phone.png`).
    - Enlarge or enrich the data-boundaries card (`sheets/hc-conn.png`).
    - US spelling: "cancelled" → "canceled" (Board, Agent, the apps setting line).
12. **Healthcare, truthfulness check (not a fabrication).**
    - The Paid media moment and the Ad platforms row present "Told only that a booking happened, from the
      server, with a click ID" as the privacy-safe configuration.
    - Under HHS tracking-technology guidance, a click ID tied to the fact of a booking with a provider can
      itself be argued to be PHI. The FAQ answer correctly defers compliance to the practice's privacy
      officer; the demo should match it.
    - Change "Health policy reviewed" and the row copy to something like "Only what the privacy officer
      approved", or drop the click ID chip.
    - No medical claims, no HIPAA-compliance claim, no EHR trade dress (the schedule is generic
      "Therapist A/B" with initials). Google health-ads policy is respected: a search campaign, no
      remarketing, no health-condition audiences.
13. **Remove decorative IDs and reused figures.**
    - "Run 4,118"; "Client 2041/2058/1987"; "Job #48113", "Job #48127".
    - Kettlerock's "1,214 reviews" duplicates Quenby's "(1,214)".
    - Job #48127 is invoiced at $286 (Good) in Job automation but sold at $412 (Better) in Field apps;
      make them agree.
14. **Home services, Conversion test:** the two phones are grey wireframe bars (`crops/hs-tabs-08.png`).
    Show a real mobile page behind each sticky bar. The same applies to ecommerce Conversion's empty
    lower half (`crops/ecom-tabs-4.png`).
15. **Phone tap targets:** ecommerce's "First order" and "Second order" buttons are 36px tall (measured,
    all widths). Make them at least 44px.
16. **Home services phone:** the AI call agent's conversation is clipped at the top with blank space above
    (`sheets/hs-390-tabs.png`, frame 6). Anchor the transcript to the top on phone.
17. **Professional services phone:** the Search moment drops the AI answer's substance and keeps only "A
    CPA firm can review which projects and costs count." (`shots/n-professional-services-390-first.png`).
    Keep the answer and drop the closing sentence instead.
18. **Five near-identical Analytics (horizontal bars) and Conversion (A/B bars plus a "Running" pill)
    moments across the family.** Vary at least two of them by page, for example a cohort grid for SaaS
    renewals or a calendar heat map for home-services demand.
19. **Inherited from the benchmark (raise with the founder rather than the builder):** "A senior person
    reads every brief and replies with where we would start." is a staffing and process promise under
    the propagation brief's commerce rules. It is on hospitality too.
20. **Borderline contrast to verify:** 12px grey captions in ecommerce Help desk ("Return label for the
    old lid…", about 4.4:1) and the dark Order service footer ("Five systems updated…", about 4.3:1).
    These come from the automated scan and depend on how the background is detected.

## 5. Strong; keep as the pattern

- **One business per page, followed through every service.** Each hub invents one business and follows
  it through all 11 services, and the figures reconcile across moments. Examples:
  - the Quenby receipt;
  - Vantlow's Marrowby account running from search to renewal;
  - Kettlerock's weather rule driving the ad budget and the dispatch board.
- **Domain detail a practitioner would recognize:**
  - margin-based shopping bids with spare parts excluded;
  - "Opportunities created" as the ABM objective;
  - negative keywords for CPA search terms;
  - an S corp return due Mar 15;
  - an AFUE furnace on a good/better/best tablet;
  - an after-hours call agent that asks about a gas smell;
  - healthcare messages that never name a visit reason.
- **Ecommerce's "One order, read to the dollar." receipt and home services' interactive dispatch board.**
  These are the two lower sections that reach the hospitality standard (`sheets/n-ecom-1440.png`,
  `sheets/hs-conn.png`).
- **Healthcare's FAQ and data-boundary concept.** Both are honest about who decides compliance.
- **Reduced motion** shows each page's resolved first moment with no tour (`sheets/rm.png`).
- **SEO is intact:** titles, meta descriptions, canonicals, JSON-LD (Service, BreadcrumbList, FAQPage),
  every original FAQ question and answer, and the Related rail. There is one h1 per page.
- **Names checked by web search:** Quenby, Tollenby Health, Vantlow and Wexcombe returned no matching
  business.

## 6. Measurements

| Page | Desktop screens (1440) | Phone screens 390 / 320 | Words (main, 1440 / 390) | H1 1440 / 390 / 320 | Largest H2 | Overflow 320–430 | Text <12px | Phone taps <44px |
|---|---|---|---|---|---|---|---|---|
| Ecommerce | 5.44 | 7.06 / 7.67 | 587 / 440 | 60 / 37.3 / 36 | 56 (offer), 40 | none | 0 | 2 (36px order buttons) |
| B2B SaaS | 5.64 | 6.89 / 7.44 | 599 / 397 | 60 / 37.3 / 36 | 56, 40 | none | 0 | 0 (tab "Social" 40×44) |
| Healthcare | 5.48 | 7.17 / 7.74 | 501 / 415 | 60 / 37.3 / 36 | 56, 40 | none | 0 | 0 |
| Professional services | 5.43 | 6.90 / 7.52 | 545 / 392 | 60 / 37.3 / 36 (3 lines at 1440) | 56, 40 | none | 0 | 0 |
| Home services | 5.54 | 7.33 / 7.95 | 583 / 435 | 60 / 37.3 / 36 | 56, 40 | none | 0 | 0 |
| Hospitality (benchmark) | 5.67 | 7.83 / — | 668 / 549 | 60 / 37.3 | — | none | — | 0 |
| Originals (range) | 12.3–15.7 | 18.0–23.9 (390) | 1,475–2,198 | 34–83 | 55 | none | 34–120 | 16–26 |

Overflow: `scrollWidth` equals `clientWidth` at every width. The off-screen elements found (the backdrop
panes and the header menu) are clipped by their parents.

## 7. Supporting files (twelve)

1. `sheets/ecom-1440-tabs-a.png`: the ecommerce tour, showing the range of real products.
2. `crops/hs-tabs-04.png`: the crude home-services before/after photos (must 2).
3. `crops/ecom-320-paid.png`: the sliced row at 320 and the "Cart 1 / 2 items" mismatch (musts 3 and 5).
4. `sheets/saas-320-tabs.png`: the "Walk-/in/cooler/2" break at 320 (must 4).
5. `sheets/ps-conn.png`: the professional-services connect section as a static card (must 6).
6. `crops/ps-tabs-06.png`: Engage and Year-end, both half empty (must 7).
7. `frames/b2b-saas-1440-load-00000.png`: the incomplete first frame (must 8).
8. `frames/b2b-saas-1440-load-05000.png`: the empty-stage cross-fade and the blurred-pane backdrop
   (shoulds 9 and 10).
9. `sheets/e1440-tl.png`: one-second timeline showing a first moment of about 10 s (should 9).
10. `crops/hc-tabs-02.png`: healthcare paid media, with the click ID and "Health policy reviewed"
    (should 12).
11. `sheets/hs-conn.png`: the dispatch board, a lower section to keep.
12. `sheets/hosp-1440.png`: the benchmark's guest record and offer card, for comparison.
