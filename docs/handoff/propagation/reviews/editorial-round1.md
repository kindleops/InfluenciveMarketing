# Editorial family: independent creative review (review 7)

Served build: http://localhost:3708 (worktree `agent-acc6fbb804288cb6b`, HEAD 114c396). Originals: :4000. Approved benchmarks: :3000 `/services/seo`, `/industries/hospitality-luxury`, `/`.
All paths below are relative to `/tmp/claude-0/s/818727980211/scratchpad/review7/editorial/`.

Coverage: 10 pages sampled in depth (1440 and 390 screen by screen; full page at 320, 375, 390 and 430; originals at 1440 and 390; recordings, replay, interactions, reduced motion, no-JS). A quick pass (first screen at 1440 and 390, full page at 390) on 39 more routes: every other guide, playbook, research report and essay, all four other indexes, the other 17 markets, /terms and 7 answers. HTTP-level SEO and text checks ran on all 114 family URLs in the sitemap.

## 1. Verdict: **pass with fixes**

This family is the strongest propagation I have reviewed against the approved benchmarks. The reading pages now meet a real publication standard. Body text is set in Newsreader at 19px with a 1.66 line height on warm paper. A sticky contents rail tracks progress, the tables and figures are properly captioned, and the shells are dark and quiet. Each guide, playbook, report and essay opens on its own plate, a light product window drawn for that subject, and most plates make their point in about a second: an audit list re-ranking itself, a lead being routed, an attribution model switching. The original's AI tells are gone: the glow orbs, the tracked-mono labels and the glass cards. Phone length fell sharply (paid-search report from 23 to 18 screens, answer page from 11.5 to 8, Chicago from 16.4 to 8.6). SEO did not regress anywhere and the legal text is word for word.

It is not finished, for six reasons:
- The market pages are the weak half. Every market uses the same map card with the pin in the same spot. San Francisco's label is clipped, and D.C.'s header reads "Washington, D.C., DC".
- The first service chip on every market page sits 8 to 9px higher than the others.
- The paid-search report's hero plate has no values in its first frame (or ever, without JS).
- The essay plate's first frame is a "Classifying" fake-loading state.
- The calculator's controls are 18 to 26px tall on a phone.
- The index covers are cropped in-article plates; one of them (Attribution) reads as broken.

All of these are contained, concrete fixes.

## 2. The eight answers (family)

| # | Question | Answer | Evidence |
|---|---|---|---|
| 1 | Independently art-directed? | **Yes** | Each reading page has its own plate (audit plan, redirect map, bid ceiling, router, inbound classifier, attribution switcher) inside one consistent editorial system (`shots/g-tech-audit-1440-s01.png`, `shots/r-paid-search-1440-s01.png`, `quick/guides_marketing-attribution-models-1440-s01.png`). Market pages on their own would be **No**: 18 copies of one card (`crops/map-montage.png`). |
| 2 | Looks like real software? | **Yes** | The plates read as real light product windows with meaningful status labels (Blocker, Multiplier, Routed to finance). The dot-matrix market maps do not: they are low-information fields with mostly empty space (`crops/map-montage.png`). |
| 3 | Proportionate? | **Yes** | H1 58px desktop and 36px phone; plates at most 520px; no oversized panels. One exception: the calculator (Figure 2) is lopsided, with a long input column beside a short output column and empty space below it (`shots/r-paid-search-1440-s06.png`). |
| 4 | Copy natural and necessary? | **Yes** | Plain, confident, US spelling throughout (0 UK forms across 114 pages). The research says what it rests on ("not a survey and contains no client data"). Minor repetition: "Illustrative" appears 3 to 5 times per report. |
| 5 | Phone exceptional (320 to 430)? | **No** | Reading on the phone is excellent: no overflow at 320 or 430 on any page checked, and nothing under 12px. But the calculator's number fields are 84×26 and its sliders 18px tall. The San Francisco map label is clipped and its header wraps (`quick/locations_san-francisco-390-s01.png`). At 320 the audit plate truncates its findings with ellipses (`crops/320-tops.png`). |
| 6 | Motion immediate and purposeful? | **No** | Most plates move once, from a meaningful state a to state b, in about 1s (`crops/ga-load-sheet.png`, `crops/pb-load-sheet.png`). The bid ceiling, however, starts with every value blank and stays blank without JS (`crops/rp-load-sheet.png`, `crops/nojs-reduced.png`). The inbound plate's server state is a fake-loading "Classifying ×4". Market clocks first render as "--:-- --". |
| 7 | Expertise without trying too hard? | **Yes** | The economics report's worked chain ($30,000 → $18,000 → $5,400 → $540 → $27) is correct, and the calculator recomputes correctly ($80k, 42 of 100 qualify → $1,512 per lead, $75.60 per click). It reads like a practitioner's work, not a pitch. |
| 8 | At home on a globally respected company's site? | **Yes** | The reading pages, at a respected engineering-blog standard. The market pages need the fixes below before the same can be said of them. |

## 3. Failure patterns (directive §J.1)

| Pattern | Found? | Where |
|---|---|---|
| Bluish-gray app interfaces | No | Plates are warm off-white windows on the dark shell. |
| Neon blue/green/yellow | No | Computed-style scan found no text-shadow, no blur filters and no 0-offset glow box-shadows in `<main>` on the sample pages. Green and amber appear only as labelled status chips. |
| Oversized headings or panels | No | — |
| Three-dot browser windows | No | — |
| Repetitive dashboards or flow diagrams | Partly | The market map card repeats 18 times with an identical layout and pin position (`crops/map-montage.png`). Every index hero is the same template: dark band, H1 on the left, a white contents card on the right (`shots/answers-1440-s01.png`, `shots/guides-1440-s01.png`, `quick/research-1440-s01.png`, `quick/insights-1440-s01.png`). |
| Unnecessary numerical identifiers | **Yes** | Mono "01 02 03…" numbering on every index contents card and on the answer pages' "Key points" (`shots/ans-seo-cost-1440-s01.png`, `shots/guides-1440-s01.png`). Mono topic counts ("10", "5") on the answers index. |
| Decorative section numbering | Mild | "Figure 1/2/3" set as pill chips (`shots/r-paid-search-1440-s03.png`). |
| Shimmer | No | — |
| Repeated status indicators | **Yes** | The insights cover shows "Connected" four times and "One system" five times (`quick/insights-1440-s01.png`). |
| Excessive captions or disclosures | **Yes** | The paid-search report shows "Illustrative" as a chip, again as a value label and again at the start of the caption on Figure 3. The $50K report repeats it five times (text check). |
| Repetitive process tiles | No | — |
| Inconsistent radii | **Yes** | The CSS in `src/components/reading/**` uses 2, 3, 4, 5, 6, 10, 12, 20 and 26px radii besides the system's 8 and 14px and full. |
| Slow animations | No | The state change itself is about 1s. Start-up is hydration-bound. |
| Long phone layouts | Acceptable for long-form | Reports run 15.8 to 18.5 screens and playbooks 14 to 16 at 390. Each is 2,000 to 2,700 words of real substance with a short version first and a collapsible contents list. See §4 S-5. |

## 4. Send-backs, ranked

### must

1. **Market map card bugs (all 18 markets, 1440 and 390).**
   - San Francisco: the pin label "San Francisco Bay Area" is clipped at the card edge (`crops/sf-dc-maps.png`). At 390 the card header wraps to "San Francisco Bay Area, / CA" and "7:49 AM / PST" (`quick/locations_san-francisco-390-s01.png`).
   - D.C.: the header reads "Washington, D.C., DC".
   - Fix: anchor long labels to the left of the pin or shorten them to "San Francisco", dedupe the state code for D.C., and keep the header to one line at 320.
2. **Service chips misaligned on every market page.** The first chip under "Services for {city} companies" sits 8 to 9px above its siblings (measured on Chicago, Boston, Miami and Denver; `crops/chicago-chips.png`). Align the flex row (`align-items: center` or remove the first child's margin).
3. **Calculator tap targets on the phone (paid-search report, Figure 2).**
   - The number inputs are 84×26 and the range inputs 18px tall at 390 and 320 (measured).
   - Make each control at least 44px tall.
   - Clamp the "of 100" fields to 0 to 100: entering 150 is accepted today.
4. **Plate first frames must be complete.**
   - The bid ceiling's server state, and its state before hydration (also under reduced motion until JS runs), shows every value blank. It stays empty with JS off (`crops/rp-load-sheet.png` frames load+0 to +2s; `crops/nojs-reduced.png`).
   - The inbound essay plate's server state is "Classifying" on all four rows, which is the fake-loading pattern VISUAL-SYSTEM bans (`crops/nojs-reduced.png`).
   - Fix: render the computed values (or at least $30,000 and $27) in state a and animate emphasis, and use real unsorted rows rather than "Classifying". The audit plate's "Crawl export, as found" is the model to follow.
5. **Index covers are crops, not covers** (`crops/guides-covers.png`).
   - Attribution shows three empty bars and one blue block, which reads as broken.
   - Audit plan, Redirect map and Landing are cut mid-row and mid-word ("/roofing", "Office cleaning,").
   - Compose each `bare` plate for the cover box: the final state, scaled to fit, nothing cut.
6. **Market openings imply an existing local client base.**
   - "We work with companies across the city…" appears on Chicago and New York.
   - Austin, Minneapolis, Phoenix, San Diego and San Francisco use the same "We work with…" form: San Francisco has "We work with software, fintech and AI teams here", Phoenix "We work with them on…".
   - The text is inherited from the original, but it is still a factual claim the founder has not confirmed for each city.
   - Rephrase as an offer: "We build … for companies across the city…" or "For Chicago companies, we build…".

### should

1. **Drop the decorative mono numbering** ("01 to 05") on the index contents cards and the answer "Key points". Use plain rules or a quiet sans numeral if order matters.
2. **One disclosure per report.**
   - Keep the "What this rests on" box.
   - Remove the "Illustrative" chip and the leading "Illustrative." from figure captions (three times in paid search, five in the $50K report).
3. **Reading measure.** Body text runs 80 to 85 characters per line at 19px (measured on the answer, guide, report, playbook and Chicago pages). Narrow the column to about 560 to 580px, or set the body at 20 to 21px, to reach roughly 65 to 72 characters, the publication standard. Also use curly quotes in body copy: it currently has straight ' and " ('crawled but not indexed', 'good').
4. **Give market pages one art-directed element below the fold, and differentiate the map.**
   - Below the hero, every market page is a plain document stack, the same template 18 times (`shots/loc-chicago-1440-full.png`).
   - Minimum: give each market's map a zoom and framing that suits the city (so Denver's is not all dots and Miami's not 40% empty sea), and label two or three named sub-areas from "This page covers".
   - Better: turn "How growth works in this market" or the state rules into one composed artefact.
   - Dropping "How we work" was correct: it held weekly-update and senior-reply cadence promises the founder never approved. Keep it dropped.
5. **Long reports: keep the length, tighten the repeats.** At 15 to 18 phone screens, the reports and playbooks are acceptable as long-form because the content is the product and the SEO substance must stay. But the FAQ answers restate the body (the $540 and $27 sums appear three times on the paid-search page). Shorten those FAQ answers to one sentence each and link to the section.
6. **National map on /locations.** The 18 dots are unlabeled at rest, and on touch there is no hover, so they stay unlabeled (`shots/locations-1440-full.png`, `crops/320-tops.png`). Label the cities at rest, or at least the hovered or nearest one, on phones.
7. **Repeated status chips on the insights cover.** Replace the four "Connected" and five "One system" chips with one statement.
8. **Phone polish.**
   - The audit plate truncates findings at 320 ("robots.txt blocks render re…").
   - The attribution tabs wrap "Position-based" onto a second line at 390; use a horizontally scrolling segmented control.
   - The breadcrumb wraps with an orphaned leading "/" on articles at 390.
   - The answers search placeholder is cut off ("e.g") at 390.
9. **Radii.** Bring the reading and plate CSS to 8, 14 and full, with product-chrome exceptions documented.
10. **Answers index.** The "By topic" card in the hero duplicates the chip filter row directly below it; keep one.
11. **Date formats.** Essays use "Aug 18, 2026"; everything else uses "September 29, 2026". Pick one.
12. **Figure 2 layout.** Make the outputs sticky beside the inputs, or put the inputs full-width with a single result bar, so the right column is not empty below the result.
13. **"We reply with a first view, specific to your situation"** now closes 112 of the 114 pages. It replaces the original's "A senior strategist replies…", correctly dropping the staffing claim. It still promises a personalized reply, but the founder-approved SEO benchmark says "We reply with where we would start". Treat it as approved-by-precedent and ask the founder once to confirm.

## 5. What is strong and should be the pattern

- **Plates as subject-specific product windows with a meaningful before and after**, one movement, a Replay control and no loop. The model is the audit plate's "Crawl export, as found" to "Blockers / Multipliers / Housekeeping" (`crops/ga-load-sheet.png`), and the routing plate's "Unassigned" to "East team, next rep" (`crops/pb-load-sheet.png`).
- **A real working model inside a report** (paid-search Figure 2). The math is correct, it reproduces the worked example, it has a reset link, and its numbers animate to their new values.
- **Honest research framing.** "Every number in it is an illustrative input you can replace; it is not a survey and contains no client data." Also the research index's "Studies in design", which announces a method without inventing results.
- **Editorial typography**: Newsreader body, Inter headings, a sticky contents rail with a progress line, and captioned tables. This departs from VISUAL-SYSTEM's "Inter body", and rightly so for reading pages.
- **Dark shell, paper reading zone, dark onward rail**: a consistent rhythm that fits the homepage's house character.
- **Market pages without cadence promises** (the "How we work" removal) and without the "senior strategist" claim.

## 6. Measurements

New pages at :3708. Screens = page height ÷ viewport height. Words in `<main>` at 1440. "Measure" is the longest body paragraph in characters per line. "Taps <44" counts controls in `<main>` at 390 (breadcrumb links included, at 32px).

| Page | 1440 | 390 | 320 | 375 | 430 | Words | H1 1440/390 | Measure | Taps <44 @390 | Text <12px |
|---|---|---|---|---|---|---|---|---|---|---|
| /answers | 5.56 | 6.73 | 7.38 | 6.79 | 6.52 | 2120 | 58/36px | 54ch (lead) | 1 | 0 |
| /answers/how-much-does-seo-cost | 5.79 | 8.04 | 8.97 | 8.22 | 7.71 | 1220 | 58/36 | 83ch | 3 | 0 |
| /guides | 4.75 | 5.99 | 6.67 | 6.08 | 5.83 | 1064 | 58/36 | — | 5 | 0 |
| /guides/technical-seo-audit | 7.56 | 10.18 | 11.62 | 10.48 | 9.88 | 1376 | 58/36 | 84ch | 2 | 0 |
| /research/paid-search-… | 13.04 | 18.16 | 21.14 | 18.65 | 17.10 | 2663 | 58/36 | 85ch | **15** (calculator) | 0 |
| /playbooks/speed-to-lead | 10.42 | 15.76 | 17.69 | 16.19 | 15.07 | 2074 | 50/32 | 83ch | 2 | 0 |
| /insights/ai-is-infrastructure | 4.27 | 5.80 | 6.56 | 5.86 | 5.42 | 653 | 58/36 | 82ch | 2 | 0 |
| /locations | 3.85 | 4.96 | 5.27 | 5.01 | 4.88 | 334 | 58/36 | — | 1 | 0 |
| /locations/chicago | 6.60 | 8.59 | 9.83 | 8.90 | 8.22 | 1073 | 50/32 | 84ch | 6 | 0 |
| /privacy | 4.45 | 5.93 | 6.64 | 6.11 | 5.58 | 525 | 58/36 | 83ch | 1 | 0 |

Originals (:4000) at 1440/390 screens: /answers 11.0/16.8; answer 8.1/11.5; /guides 4.7/6.2; audit guide 10.9/14.3; paid-search 16.0/23.1; speed-to-lead 13.4/19.6; essay 5.5/6.9; /locations 7.7/11.4; Chicago 11.3/16.4; privacy 4.2/6.1.
Benchmarks (:3000) at 1440/390: /services/seo 5.6/6.8; hospitality 5.7/8.0; homepage 20.0/24.5.

Quick-pass routes at 390: the other markets 8.4 to 9.3 screens; guides 12.6 to 14.4; playbooks 14.1 to 15.0; reports 15.8 to 18.5; essays 5.6 to 6.1; answers 6.8 to 8.9; terms 3.9. No `<main>` text under 12px on any of them (`quick.log`).

Horizontal overflow: none. Document scrollWidth equals the viewport at 320 and 430 on all 13 pages checked.

### SEO (all 114 URLs, :3708 against :4000; `seo-norm.txt`)
- Titles, meta descriptions, canonicals (except the host), H1 count (1) and HTTP 200: **identical** on all pages, with three exceptions:
  - The /insights/ai-is-infrastructure description was reworded: "real leverage" became "real value", same intent.
  - The Denver H1 was reworded: "not a mountain postcard" became "as the people who work here see it".
  - The paid-search H1 changed its non-breaking hyphen to an ordinary hyphen.
- All 74 answer pages: the H1 is the question (ends in "?").
- JSON-LD: types and counts are unchanged on every page except gains. /insights gained CollectionPage, BreadcrumbList and ItemList; each essay gained a BreadcrumbList.
- Internal links: **no page lost a link** in its content. The only links missing are the footer's `/start?need=*` set, which is absent from the :3000 benchmark build as well (a base-commit footer change, not this builder). The indexes and essays gained cross-links.
- No heading-level skips.

### Legal text
- /privacy and /terms: the rendered `<main>` text, minus the breadcrumb, is **word-for-word identical** to :4000 (Playwright innerText diff, empty; `text/rendered-*`).
- The only additions are the breadcrumb and a contents rail. The "Template text. Have this document reviewed by counsel…" banner is carried over unchanged from the original; that is for the founder, not this builder.

### Truthfulness and copy (text scan of all 114 pages)
- Banned phrases: none used as claims. "Guarantee" appears seven times, every time warning readers against agencies that guarantee results. "Percentile" appears twice (Core Web Vitals).
- No "%" character, no "Nx" forms, no UK spellings.
- Commitments:
  - The guide's "We check daily for the first two weeks and weekly for the following three months" (migration checklist) and Minneapolis's "a reserve that can be released within a day" describe the company's process. Both are inherited from the original. They should get founder sign-off or be reworded as advice ("check daily…").
  - The "We reply with…" CTA is covered in should 13.
- Research pages present models and blueprints with stated assumptions; nothing poses as survey data. The fictional businesses use `.example` domains.

## 7. Supporting files (twelve)

1. `crops/map-montage.png`: 17 market map cards, identical composition (San Francisco label clipped, D.C. header duplicated).
2. `crops/sf-dc-maps.png`: San Francisco clipped label; "Washington, D.C., DC".
3. `crops/chicago-chips.png`: the first service chip sits high.
4. `crops/rp-load-sheet.png`: bid ceiling frames from load+0 to +5s, blank until about +3s.
5. `crops/nojs-reduced.png`: no-JS bid ceiling blank; inbound "Classifying"; reduced-motion final state complete.
6. `crops/ga-load-sheet.png`: the audit plate's before and after, the model to follow.
7. `crops/guides-covers.png`: cropped covers; the Attribution cover looks broken.
8. `crops/model-frames.png`: calculator before and after input ($27.00 to $72.45 mid-tween, then $75.60).
9. `crops/rp-390-sheet.png`: the whole paid-search report on a phone; long but composed.
10. `shots/ans-seo-cost-1440-full.png`: the answer page, clean editorial with mono key-point numbers.
11. `shots/loc-chicago-1440-full.png` against `orig/o-loc-chicago-1440-full.png`: cleaner, but the lower page is now a plain document.
12. `crops/320-tops.png`: five page tops at 320; audit plate truncation; national map dots unlabeled.

Recordings: `video/*.webm`. Frames: `frames/`. Scripts: `cap.js`, `quick.js`, `rec.js`, `frames.sh`, `seo.py`, `legal.js`, `model.js`, `sw.js`, `contrast.js`.
