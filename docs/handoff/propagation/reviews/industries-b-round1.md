# Independent creative review: industries family B (17 Dec 2026)

Pages reviewed on http://localhost:3702 (worktree `prop/industries-b`, 596aa76): `/industries`, `/industries/fintech`,
`/industries/law-firms`, `/industries/real-estate`, `/industries/multi-location`, `/industries/dental-medical-practices`.
Originals at :4000. Benchmarks at :3000: `/industries/hospitality-luxury` (the direct template), `/services/seo` and `/`.
Everything below comes from my own Playwright captures (folder `shots/`, `frames/`, `hosp/`, `vid/`). I read source only to find the cause of something I had already seen.

## 1. Verdicts

| Page | Verdict |
|---|---|
| /industries/fintech | **pass with fixes** |
| /industries/law-firms | **pass with fixes** |
| /industries/dental-medical-practices | **pass with fixes** |
| /industries/real-estate | **send back** |
| /industries/multi-location | **send back** |
| /industries (index) | **send back** |

Overall: the five hubs are a real step up from the originals (11 to 15 desktop screens and 1,500 to 2,200 words cut to about 5.5 screens and 500 to 620 words, with no neon and no tracked mono labels). Each has its own product, with recognizable platforms and nine distinct moments that show every service applied to the industry. Fintech and law firms are the strongest and sit credibly beside hospitality. Regulated-industry care is good throughout: I found no fabricated company results, prices, guarantees or banned words. Three things keep the family from passing.

- **Index:** only the first screen was rebuilt. Below it, the page falls back to the pre-reset template, with a `01 | Index` section number, "Industry" repeated eleven times, truncated summaries, a 111px CTA and a vertical `(10) START A PROJECT` mono label. Its eleven previews are wireframe-level, and the hospitality preview has lost the benchmark's renders.
- **Real estate:** it relies on flat clip-art houses for a visual industry, has a four-line H1, and has lost every `/locations/*` link.
- **Multi-location:** the opening moment is three-quarters blank for about 2 s (the index has the same fault), and its "pool caustic" hero background reads as camouflage, not as light.

Every hub page has dropped its "key markets" `/locations/*` internal links (5 to 10 per page), which the SEO rule forbids.

Shared files: the changes are opt-in, and hospitality is unchanged. `http://localhost:3702/industries/hospitality-luxury` matches `:3000` to within 1/255 per channel on every pixel. I checked the first screen and the full finished page at 1440 and 390 with reduced motion (`hosp/diff` results: max difference 1, zero pixels above 2). The offer-card colors compute the same (`rgb(243,234,219)`, `rgb(233,213,174)`).

## 2. The eight answers (directive §12)

Order: 1 art-directed · 2 real software · 3 proportionate · 4 copy · 5 phone · 6 motion · 7 expertise · 8 globally respected.

**Fintech:** Y · Y · N · Y · Y · Y · Y · Y
- 1. Ledgerwick has its own identity: the vermilion and bone palette, a tilted metal card, a claims library under every service.
- 2. The sign-up flow, Google-style results with an AI answer, campaign settings, a support inbox, verification ops and a payment approval with an audit log are all believable.
- 3. The Analytics, Automation and Apps windows leave 40 to 50 percent of their area blank (`frames/fintech-1440-m6…b3s.png`, `m5`).
- 4. The copy is plain and specific: "Every fee is listed on one page."
- 5. 7.5 screens at 390, no overflow from 320 to 430, the moments are re-composed for the phone, and every tap target is at least 44px.
- 6. The first frame is complete; the cursor finishes verification by about 3 s.
- 7. The FAQ says sign-off belongs to the client's compliance team, and the claims "sent back" line shows judgment.
- 8. Yes, once fixed.

**Law firms:** Y · Y · N · Y · Y · Y · Y · Y
- 1. Pellmont has its own identity: an oxblood serif, warm blinds light, and a contingency explanation.
- 2. Clio is named, there is a map pack, a conflict check, a client portal and an intake heat map.
- 3. The H1 runs to three lines. The Automation, Email and Analytics windows are half empty.
- 4. The copy is natural.
- 5. The phone moments are compact (`frames/law-390-moments.png`).
- 6. The booking completes by about 3 s.
- 7. "Never confirms who is or was a client" and "I can't give legal advice" show the right care.
- 8. Yes.

**Real estate:** Y · N · N · Y · Y · Y · Y · N
- 1. The concept is strong: one client record from November to June, and a housing-category ad.
- 2. Fifteen or more flat cartoon houses (gable, two windows, round trees, triangle mountains) stand in for listing photography in a portal, a guide, an email and a social grid. Compass or Zillow would never look like this.
- 3. The H1 runs to four lines (13 words), pushing the demo to the fold and its caption below it.
- 4. The copy is good.
- 5. The phone layout is good.
- 6. The motion is immediate.
- 7. Fair-housing handling is exemplary.
- 8. The clip art undoes it.

**Multi-location:** Y · Y · N · Y · N · N · Y · N
- 1. A swim-school chain is a fresh choice. The geogrid, launch checklist and seat-driven budgets are real multi-location work.
- 2. The interfaces are credible.
- 3. The H1 runs to four lines. "In sync" appears six times. The email preview is mostly blank.
- 4. The copy is fine.
- 5. The first phone screen opens on an empty window for about 2 s.
- 6. 0 to 2,000 ms shows a nearly blank window (`frames/multi-1440-load.png`, `multi-390-load.png`).
- 7. The page shows expertise without straining.
- 8. The camouflage hero texture and the empty opening are not at that level.

**Dental and medical:** Y · Y · N · Y · Y · Y · Y · Y
- 1. Marenhill has its own identity: a green serif, implants, and booking a Saturday.
- 2. The interfaces are credible.
- 3. The opening Website moment has an empty band about 130px tall in the middle of the window at 1440 (`shots/dental-medical-practices-1440-s00.png`). The H1 runs to four lines (14 words).
- 4. The copy is good.
- 5. The phone layout is good.
- 6. The motion is immediate.
- 7. "No clinical advice · left for the dentist", patients shown as first name and initial, and a caught "promised a result" headline show the right care.
- 8. Yes, once fixed.

**Index:** N · N · N · N · N · N · N · N
- 1. Only the first screen is new. The rest is the old template.
- 2. The previews are flat blocks: a beige rectangle for a mug, wavy lines for a map, empty forms (`frames/index-1440-moments.png`).
- 3. The CTA heading is 111px, nearly double the 60px H1.
- 4. "Industry" appears eleven times, the summaries are cut off with an ellipsis, and casing is mixed ("Professional Services").
- 5. The phone shows the same old lower page.
- 6. The first frame is empty for about 2 s (`frames/index-1440-load.png`).
- 7 and 8. Not at the standard of the hubs it indexes.

## 3. Failure patterns (directive §J.1)

| Pattern | Found? | Evidence |
|---|---|---|
| Repetitive bluish-gray interfaces | No | Each hub has its own palette (vermilion, oxblood, forest green, teal, dental green). |
| Neon blue/green/yellow | No | None in the pages. (The header "Ask" orb is outside scope.) |
| Oversized headings or components | **Yes** | Four-line H1s on real estate, multi-location and dental (`shots/*-1440-s00.png`, 11 to 14 words against the 8-word budget and the benchmark's 7). The index CTA heading is 111px (`shots/index-1440-s02.png`). |
| Fake three-dot windows | No | |
| Repetitive dashboards, flow diagrams, command centers | Minor | The bar-chart "report" moment repeats on every hub (`m6`). Multi's owner report is three identical stat cards plus bars. |
| Excessive terminology | No | |
| Unnecessary numerical identifiers | No | |
| Decorative section numbering | **Yes, index** | `01 | Index` and the vertical `(10) START A PROJECT` (`shots/index-1440-s01.png`, `s02`). |
| Shimmer | No | |
| Repeated status indicators | **Yes** | "In sync" ×6 (`shots/multi-location-1440-s01.png`). "Live" ×4 in fintech onboarding (`frames/fintech-1440-m3…b3s.png`). "Complete" ×3 in the multi locations list. |
| Excessive captions | No | One caption line per moment, plus one italic sign-off per record. |
| Repetitive process tiles | No | |
| Identical compositions across services | Partly | The hubs share the hospitality template, as briefed. The connect sections are all "record card on paper with filter chips", varied in content but identical in staging. |
| Inconsistent type, radii, spacing | Minor | The index lower page uses the old system (mono labels, blue tint). |
| Animations too slow | **Yes** | The multi and index opening moments are blank for about 2 s. |
| Long mobile layouts | No | 6.8 to 8.2 phone screens. The benchmark has 8.0. |
| Decorative light (§M) | **Yes, multi** | The `pool` caustic is an animated feTurbulence that reads as camouflage across the hero (`frames/rm-multi-location-1440.png`, top half). The glass, blinds, dusk and daylight panes are at the hospitality benchmark's intensity, monochrome and slow: acceptable. Each paper section has a "lamp" radial bloom in the top right (`shots/fintech-1440-s01.png`, `law-firms-1440-s01.png`). It is inherited from the benchmark, but it is decorative light. |
| Clip-art imagery | **Yes, real estate, multi, index** | Cartoon houses (`frames/re-1440-moments.png`). The pool lane with an orange blob swimmer (`shots/multi-location-1440-s00.png`). Flat hotel blocks replace the benchmark's renders (`shots/index-1440-s00.png` against `hosp/bench-1440-first.png`). Flat color swatches stand in for "photos, captioned" (multi Launch automation). |

## 4. Send-backs, ranked

1. **must, index:** rebuild everything below the hero to the hub standard. Remove the `Chapter eyebrow="Index"` (the `01 | Index` number), the eleven "Industry" labels and the truncated summaries, and use sentence-case names. Replace `ProjectCTA` (the 111px heading and the vertical `(10) START A PROJECT` mono label) with the hub close used on the industry pages. The hero tour already lists all eleven, so the list can be compact.
2. **must, index and multi-location:** show a complete first frame. The multi Locator moment and the index Hospitality preview start with an empty window and fill in about 2 to 3 s later (`frames/multi-1440-load.png`, `multi-390-load.png`, `index-1440-load.png`). Render the resting state at 0 ms and animate changes on top of it, as fintech and law already do.
3. **must, all five hubs (SEO rule):** restore the "key markets" `/locations/*` internal links each original carried.
   - fintech: new-york, boston, chicago, dallas, austin, miami, atlanta, charlotte, san-francisco.
   - law: new-york, philadelphia, washington-dc, chicago, dallas, houston, miami, los-angeles, phoenix.
   - real estate: new-york, washington-dc, dallas, austin, miami, los-angeles, phoenix, denver, and `/research/paid-search-economics-high-ticket-services`.
   - multi: philadelphia, chicago, minneapolis, dallas.
   - dental: philadelphia, houston, miami, los-angeles, san-diego, seattle, phoenix.
   
   A "Markets" group in the onward index is enough. All 97 links now on the pages return 200.
4. **must, real estate:** replace the flat cartoon houses with real-looking listing imagery. Use Blender renders committed as webp, as hospitality does, or at minimum a crafted, lit, photographic-style treatment with varied architecture: Park Hill brick bungalows, a 1920s Tudor, a modern infill. It appears in Website, Neighborhood, Paid, AI agent, Listing email and Brand & social. Real estate sells on photography. As drawn, the page reads cheaper than the hospitality hub it copies.
5. **must, index:** bring the eleven previews up to hub fidelity. Hospitality must use the benchmark's own renders, not flat blocks. The ecommerce mug is a beige rectangle, the multi-location map is three wavy lines, and the B2B SaaS form is half empty. The simplest fix is to show a scaled crop of each hub's first moment.
6. **must, multi-location:** remove the `pool` ambient (animated SVG feTurbulence). It reads as camouflage, not light, and it is an endless decorative loop. Use one of the pane ambients or none.
7. **must, real estate, multi-location, dental (should for law):** cut the H1 to the hospitality proportion (two lines at 1440, about 8 words). The full demo window, its caption and its service links should sit in the first 900px, as on hospitality (`hosp/bench-1440-first.png`). The demo now ends at y≈893 with the caption below the fold.
8. **must, all hubs:** fix the sentence-case helper in `shared-b/route.tsx`. It renders "B2B saaS", "Go-to-Market strategy" and "high-Ticket services" in the Related rails (fintech, law, dental). Its regex lower-cases any capital that follows whitespace, including inside acronyms, and misses words after hyphens.
9. **should, all hubs:** fill or shorten windows that leave large blank areas, so each moment looks finished. Fintech Analytics, Automation and Apps; law Automation, Email and Intake report; dental Website (hero), Consult analytics, Recall email and Brand; multi Local email and Owner report. Size each moment to its content or add the real detail a product would show.
10. **should:** reduce repeated status pills: multi "In sync" ×6 (one line such as "All six updated 9:14 am" is enough), fintech onboarding "Live" ×4, multi "Complete" ×3.
11. **should:** keep fictional dates in the past. Today is Dec 2026, yet the pages show "closed Jun 2027" (real estate record), "Closed May 2026 to Apr 2027" (real estate report), "Q1 2027" (law intake report) and "Reviewed … Apr 2027" (dental guide). Reports dated in the future read as fabricated. Shift the scenario to spring 2026.
12. **should:** AI-agent windows are dark (fintech support inbox, law after-hours line) against the "light app windows on the dark shell" scheme. Make them light, or make the dark one clearly the product's own night theme.
13. **should:** small typesetting fixes:
    - fintech paid ad headline breaks before "| Ledgerwick";
    - the fintech claims "In review" note has a double-height line gap;
    - "applied Mon, Apr / 12" leaves an orphan;
    - "Operating ••4…" and "Hollow Oak job…" are truncated in Apps;
    - the dental phone schedule wraps "Nina / P." and "Sam / L.".
14. **should:** the paper-section "lamp" bloom (`--hub-lamp`, a 900×760 radial at 0.9) is decorative light. Lower it to a barely perceptible falloff, or drop it on these five pages. Hospitality is approved and stays as it is.
15. **should:** the index fintech preview shows "Wire out $15" while the fintech hub's fee table says domestic wires are $8. Use one fee schedule.
16. **should, multi:** the "Photos, captioned" moment shows flat color swatches where photos are promised.

## 5. Strong, keep as the pattern

- **The fintech claims library and the law intake record** as the "connect" artefact. Each is a single, specific record that every service writes to, with working filter chips and a sign-off line in Newsreader. This is the clearest expression of "every service applied to the industry".
- **Regulated-industry judgment written into the product rather than into disclaimers:**
  - law: "Sending this doesn't make us your lawyers"; a review reply that "never confirms who is or was a client"; an agent that refuses legal advice and runs a conflict check before the attorney is paged;
  - real estate: the Special Ad Category with age and gender locked, a 15-mile minimum radius, Equal Housing Opportunity, and an agent that "can't describe a neighborhood by who lives there";
  - dental: "No clinical advice · left for the dentist", and patients shown as first name and initial;
  - fintech: claims "sent back" as "not supportable as written", and the FAQ placing compliance sign-off with the client.
- **Phone recomposition:** each moment is redrawn for 390, not shrunk (`frames/law-390-moments.png`, `fintech-390-moments.png`). There is no overflow from 320 to 430, every phone tap target is at least 44px, and nothing a reader needs is under 12px. Contrast is at least 4.5:1 in every end state I probed.
- **The offer card:** every published service grouped by stage of the client's year, each linking to the service-for-industry page and back to its moment in the map. This meets §L.5.
- **The opt-in shared-file discipline.** Hospitality is unaffected to within 1/255.

## 6. Measurements

| Page | 1440 screens | 390 screens (320 / 375 / 430) | Words 1440 | H1 1440 / 390 | Largest heading 1440 | Overflow 320 to 430 | Phone targets <44px |
|---|---|---|---|---|---|---|---|
| fintech | 5.5 | 7.5 (8.2 / 7.6 / 7.3) | 593 | 60 / 37.3px, 11 words, 2 lines | 71.7px (serif offer title) | none | 0 |
| law-firms | 5.6 | 7.5 (8.0 / 7.5 / 7.3) | 620 | 60 / 37.3, 12 words, 3 lines | 71.7 | none | 0 |
| real-estate | 5.4 | 7.1 (7.6 / 7.2 / 6.9) | 503 | 60 / 37.3, 13 words, 4 lines | 71.7 | none | 0 |
| multi-location | 5.5 | 7.5 (8.1 / 7.6 / 7.3) | 541 | 60 / 37.3, 11 words, 4 lines | 71.7 | none | 0 |
| dental | 5.5 | 7.3 (8.1 / 7.4 / 7.2) | 556 | 60 / 37.3, 14 words, 4 lines | 71.7 | none | 0 |
| index | 4.5 | 6.8 (7.3 / 7.0 / 6.7) | 693 | 60 / 37.3 | **111px** (CTA) | none | 0 |
| hospitality benchmark | 5.7 | 8.0 | 651 | 60 / 37.3, 7 words, 2 lines | 71.7 | none | 0 |
| originals (fintech / law / RE / multi / dental) | 11.4 / 13.5 / 15.5 / 12.0 / 13.8 | 17.8 / 20.2 / 23.0 / 18.3 / 20.9 | 1,608 / 1,676 / 2,165 / 1,582 / 1,827 | | 109px | | 17 to 53 |

Other checks:
- One h1 per page.
- Titles and canonicals are kept. JSON-LD is Service, BreadcrumbList and FAQPage on the hubs, and CollectionPage and BreadcrumbList on the index.
- FAQ content is unchanged from `src/content/commercial/industries.ts`.
- Invented names returned no matching US business in web searches: Ledgerwick, Pellmont Law Group, Brackwater, Halcyra, Marenhill Dental, Teresa Vandermeer, Maya Brandvold, Dr. Moravec. All phone numbers use 555.
- Banned-word grep over the new components: clean.

## 7. Files that best support the verdict

1. `shots/index-1440-s01.png` and `shots/index-1440-s02.png`: the index lower page in the old template.
2. `frames/index-1440-moments.png`: the low-fidelity previews, including the flat hotel blocks.
3. `frames/multi-1440-load.png`: about 2 s of a blank opening (the 0 to 2,000 ms tiles).
4. `frames/rm-multi-location-1440.png`: the camouflage caustic and the four-line H1.
5. `frames/re-1440-moments.png`: cartoon houses throughout.
6. `shots/real-estate-1440-s00.png`: four-line H1, demo at the fold.
7. `shots/fintech-1440-s00.png` and `shots/fintech-1440-s01.png`: the family at its best.
8. `frames/law-1440-moments.png`: nine distinct, credible law moments.
9. `frames/law-390-moments.png`: phone recomposition.
10. `frames/fintech-1440-m6-Conversion_analytics-b3s.png`: the half-empty window pattern.
11. `shots/dental-medical-practices-1440-s00.png`: empty band in the opening moment.
12. `hosp/bench-1440-first.png` against `hosp/new-1440-first.png`: hospitality unchanged (max diff 1/255).
