# Independent creative review: services index and the three engineering service pages

Pages under review, served at http://localhost:3703 (builder branch `prop/services-build`, worktree head e3ed8a4):
`/services`, `/services/backend-development`, `/services/frontend-development`, `/services/web-app-development`.
I judged them against the approved benchmarks at :3000 (`/services/seo`, `/industries/hospitality-luxury`, `/`) and the originals at :4000,
under PHASE-II-DIRECTIVE §J, §K, §L and §M (L and M take precedence) and the builder brief `briefs/propagate.md`.
All file names below are relative to this folder (`/tmp/claude-0/s/818727980211/scratchpad/review7/build-a/`).

## 1. Verdicts

| Page | Verdict |
|---|---|
| `/services` (index) | **send back** |
| `/services/backend-development` | **pass with fixes** |
| `/services/frontend-development` | **pass with fixes** |
| `/services/web-app-development` | **pass with fixes** (strongest of the four) |
| **Overall (this build)** | **send back**: the three detail pages are close and need fixes; the index needs a rethink |

**Index: send back.** The hero "demonstration" is a mega-menu: three columns listing all 18 services, plus a small white card holding 4 key/value rows that changes every ~2.6 s. It is the site navigation again, not a product. M asks for "real platform, real integrations, real interfaces… multiple things happening". The page then lists the same 18 services again in three near-identical white tables (name, tagline, description), and the footer lists them a third time. On a phone the hero becomes a block of 18 pills that fills the first 1.3 screens. The tour highlights a pill every 2.6 s while the preview it drives is off-screen below, so a phone visitor sees pills blinking with no visible effect. The page also renders a cadence commitment ("weekly budget pacing built in"). It is better than the original's numbered-tile directory, but it does not sit next to the SEO page or the hospitality hub as an equal.

**Back end: pass with fixes.** This is a credible, expert demonstration in three acts: an idempotent retry with a replayed 201, a HubSpot outage with queue depth, backoff and dead-letter replay, and a zero-downtime Postgres migration (batched backfill, `CREATE INDEX CONCURRENTLY`, `NOT VALID` then `VALIDATE`). A back-end engineer would recognise every act and respect it. The "Push traffic at it" capacity model is a real, working control. Three things hold it back:
- On phones the fixed-height frame cuts off the Retry act's punchline.
- The first frame, and the reduced-motion still, is an empty black log box with "Checking…" and zero counters.
- A badge briefly reads "HubSpot responding" in red while jobs are still failing.

**Front end: pass with fixes.** Three tools a front-end lead would recognise:
- a Storybook-like component explorer with real states and a props table;
- a Lighthouse-CI-style budget check against `main`, with a filmstrip;
- a WCAG 2.2 AA audit with criterion numbers and fixes.

"Drag the edge" is a real responsive demo that reflows columns and shows real `srcset` reasoning. What holds it back:
- At 320 the demo's tab labels run together, and the audit list is clipped by the frame.
- The reduced-motion still is stuck on "Visual check running…".
- The flat clip-art mountain-and-cabin thumbnails, repeated about 10 times, are the cheapest-looking thing in the build. They read well below the hospitality hub's renders and the homepage's product photography.

**Web app: pass with fixes.** This is the best story in the family. A GitHub-style PR with checks and a review, then the shipper portal preview where a dock slot gets booked, then a Vercel-style deploy, Sentry-style monitoring and an instant-rollback note. The "What a handover looks like" repository browser lets you open real files: SQL with a GiST exclusion constraint, a runbook, an ADR, CI config. What holds it back:
- On phones the PR act's end state ("Merged into main") is clipped by the frame at every width from 320 to 430.
- The PR title is an `<h3>` inside the demo, sitting directly under the H1.

## 2. The eight answers

### /services
1. Independently art-directed? **No.** The hero is the site's service menu restyled. The lower page is three copies of the same table component (`svc-1440-s02/s03/s04.png`).
2. Real, professionally designed software? **No.** The preview cards are 4-row key/value lists ("Headline: Says what, where, how fast"), not product screens (`frames/sheet-svc-cards.png`).
3. Proportionate? **No.** On a phone, 18 pills take the first 1.3 screens before any preview appears (`frames/sheet-390-firstscreens.png`, column 1).
4. Copy natural and necessary? **No.** Each tagline appears twice on the page (tour card header and table). "Weekly budget pacing built in" is a cadence promise.
5. Phone exceptional at 320–430? **No.** The tour runs on pills while its preview is off-screen (`frames/sheet-svc-390-load.png`). The page is 7.5 screens at 390, against 6.6 for SEO.
6. Motion immediate and purposeful? **No.** The card blanks for about 0.5 s on every change (bright-pixel ratio drops 0.95 → 0.0 → 0.66 in `frames/svc-1440-gap-019.15..021.65`). The motion is a carousel, not work happening.
7. Expertise without trying too hard? **Yes.** The descriptions are concrete (SPF/DKIM/DMARC, incrementality, Core Web Vitals) and the tone is calm.
8. On a globally respected company's site? **No.** It reads as a well-styled sitemap.

### /services/backend-development
1. **Yes.** The page has its own scenario and its own second interaction, and the capacity model is a distinct composition.
2. **Yes.** The idempotency, outage and migration acts are technically exact. Real marks are used (HubSpot, Postgres).
3. **Yes** at 1440. On phones the frame clips (see 5).
4. **Yes.** "The phone lost signal; the app never saw the reply." is good, human copy. The one disclosure ("A simple model of the service above, worked out on this page.") is unobtrusive.
5. **No.** At 375 and 390 the payoff line "Two sends, one order, one charge." and the database rows sit below the frame's fixed 520 px edge (`frames/sheet-tabs-390.png`, left). At 320, "card charges · 1 · $86.40" is cut.
6. **No (narrowly).** Once playing, each act lands in 2–4 s. But the first frame is an empty black log box plus "Checking…" and 0/0/0 (`shots/be-1440-firstframe-nojs.png`, `frames/sheet-be-390-pick.png` left). Under reduced motion the page freezes in that unfinished state (`shots/be-1440-rm-9s.png`).
7. **Yes.**
8. **Not yet.** It will be once the musts are fixed.

### /services/frontend-development
1. **Yes.**
2. **Yes.** The component explorer, budget check and WCAG audit are believable tools (`frames/fe-1440-load-016.73.png`).
3. **Yes** at 1440. The "Drag the edge" stage is half empty by design at narrow widths, which is acceptable.
4. **Yes.**
5. **No.** At 320 the demo tabs "Components / Performance / Accessibility" have no visible gaps between them (`frames/sheet-320-top.png`, column 3). The audit list is clipped by the frame at 320 and 375.
6. **Yes.** The first frame is complete (explorer and tokens) and the acts are quick. Under reduced motion it rests on "Visual check running…" with only one card state (`shots/fe-1440-rm-9s.png`).
7. **Yes.**
8. **No.** The clip-art triangle-mountain thumbnails are repeated across about 10 cards (`shots/fe-1440-s02.png`). Next to the hospitality renders they read as placeholder art.

### /services/web-app-development
1. **Yes.**
2. **Yes.** PR, then preview, then deploy, then monitoring, in recognisable GitHub, Vercel and Sentry idioms without copying their trade dress (`frames/sheet-wa-1440-load-b.png`).
3. **Yes.** One weak spot: the "First 30 minutes" panel is blank for about 3 s during Building (`shots/wa-1440-s01.png`).
4. **Yes.**
5. **No.** "Merged into main" is cut by the frame at 320, 375, 390 and 430. At 320 the Ship act's metric tiles are cut (`frames/sheet-320-top.png`, column 4).
6. **Yes.** The first frame is complete (PR with queued checks), and reduced motion shows the merged end state (`shots/wa-1440-rm-1s.png`).
7. **Yes.**
8. **Yes**, once the phone clipping is fixed.

## 3. Failure patterns (§J.1), with evidence

| Pattern | Found? | Where |
|---|---|---|
| Repetitive bluish-gray interfaces | Partly | The demo chrome is the same navy bar on all three detail pages (tinted green on FE), which is shared with SEO and intended. The index switchboard is a grey-blue panel. |
| Excessive neon blue/green/yellow | Minor | Dark log blocks on the index with yellow and green monospace text (`frames/sheet-svc-cards.png` left). No glows found by computed style in `main`. |
| Oversized elements | No | H1 is 58 px at 1440 and 37 px at 390, matching SEO. |
| Fake three-dot chrome | No | |
| Repetitive dashboards/flow diagrams | Partly | The index's three identical tables. The detail pages share the SEO page's demo shell (allowed by the brief), with distinct contents. |
| Excessive technical terminology | No on detail pages | The terms (idempotency, p95, INP) belong to the audience. |
| Unnecessary numerical identifiers | No | WCAG criterion numbers, job IDs and commit hashes are what the real tools show. |
| Decorative section numbering | No | |
| Artificial shimmer | No | The skeleton loader in the FE "Loading" card state is legitimate. |
| Repeated status indicators | Minor | The BE outage badge shows text and colour out of sync (`frames/be-1440-load-016.70.png`: "HubSpot responding" in red while jobs still fail with 503). |
| Excessive captions | No | One disclosure on the BE page. |
| Repetitive process tiles | **Yes (index)** | 18 pills in the phone hero, then three tables of the same 18 services. |
| Identical compositions across unrelated services | Partly | The three detail pages share the hero, interaction, table, not-a-fit, FAQ, related and close order. Each mirrors SEO, which the brief accepts. |
| Inconsistent typography/radii/spacing | Minor | The dark log blocks on the index have zero left padding, so labels sit flush against the black edge (`frames/sheet-svc-cards.png`; `term.js` measured leftInset=0). |
| Slow animations | Minor | The index card blinks blank about 0.5 s per change. The BE first frame is incomplete. |
| Long phone layouts | **Yes (index)** | 7.53 screens at 390 and 8.34 at 320. |

**Decorative light (L/M).** The index has a coloured radial light behind each group section (blue, violet `155,140,255` and cyan `127,224,255`, at 8 % alpha) plus the close section's navy light, so four tinted lights are stacked on one page. The close light `radial-gradient(900px 520px at 88% 20%, rgba(91,124,255,.12)…)` is byte-identical to the approved SEO close. On the detail pages it is inherited, not invented. The decision on it belongs at the benchmark level, not as a send-back to this builder.

## 4. Send-backs, ranked

### must
1. **Rebuild the `/services` hero as a demonstration, not a menu.** Show the three pillars as working product, for example one client's system with an app, an agent run and a search or ads surface moving together, in the homepage's "Watch the work move" material. Link to services from it.
   - Stop listing the 18 services three times. Keep one complete, scannable list (the tables are fine), and drop the pill grid on phones.
   - On phones, the preview or demo must be on the first screen. Never animate controls whose effect is off-screen.
   - Doing this brings the page to about 6.5 screens at 390, against 6.6 for SEO. At 390 it is now 7.53; the hospitality hub is 7.83, but the excess here is pure repetition.
2. **Let the demo frame fit its content on phones** (shared `film.module.css` `.frame`, fixed 548/520 px). At 320–430 it cuts off each act's end state:
   - BE Retry: "Two sends, one order, one charge.", "card charges" and "idempotency keys";
   - WA Pull request: the "Merged into main" button;
   - FE Accessibility: the last audit items at 320 and 375;
   - WA Ship: the metric tiles at 320.

   Either size the frame to the tallest act at each breakpoint, or condense each act on phones so the payoff stays in view. (Measured with `vclip.js`.)
3. **Make the first frame and the reduced-motion still the completed act.** Today the BE server render and reduced motion show an empty black log box, "Checking…" and 0/0/0; FE reduced motion rests on "Visual check running…" with only one card state. Render the act's finished state server-side and under `prefers-reduced-motion`, then animate from it, as WA already does.
4. **Remove the cadence commitment "weekly budget pacing built in"** from the Paid media row on `/services`. Also soften "Each month builds on the last." on the SEO row, which implies a monthly engagement. The string comes from shared `src/content/commercial/services.ts:152` and also renders on the approved paid-media page. The coordinator should fix it at the source, or the builder should override it locally on the index.
5. **FE at 320: separate the demo tabs.** "Components", "Performance" and "Accessibility" run together with no visible gap, and the selected pill touches the bar's edge. Use shorter labels or icon-plus-label on phones.

### should
6. Replace the FE clip-art cabin thumbnails. They are flat triangle mountains with a house, recoloured. Crafted renders or a richer SVG/canvas landscape in the hospitality material would do; this is the cheapest-looking element in the family.
7. `/services`: remove the three tinted group-section lights (violet and cyan in particular). Crossfade the tour card instead of blanking it. Give the dark log blocks inner padding, and consider light log rows instead of black blocks with yellow and green monospace.
8. Fix the BE outage badge so its text and colour change together.
9. Check the capacity model's arithmetic: at 2,400 rps with 12 × 180 = 2,160 capacity it shows 305 turned away, not 240. If that is deliberate headroom, show it in "Scaling". Also give the slider a ≥44 px hit area; the range inputs are 28 px tall on phones.
10. "Stop the tour" is 102 × 36 on phones; make it ≥44 px.
11. WA: render the PR title in the demo as a `div`, not an `<h3>`; today the page outline goes H1 → H3. Fill the "First 30 minutes" panel during Building, for example with the previous release's traffic. In `ci.yml`, add `runs-on`; an engineer will notice it is missing.
12. BE Migration: "The store, meanwhile" leaves the lower half of the right column empty. Add the orders-placed sparkline or the replica-lag line there.
13. The index reuses detail-page clients for other services: Thistlerock Heating & Air, the workflow page's client, appears as the web design client; Pinemark appears as the branding client. Use the matching page's own client, or new names.
14. Copy that predates this work but now sits in the new design: "One senior team, one standard." (meta) and "Senior product engineering…" are staffing claims. The index descriptions also lean on em dashes and "not just X" constructions ("not just visits", "not just pageviews", "not platform ROAS").

## 5. What is strong and should be the pattern

- **The BE acts are the model for engineering demos:** real failure modes, exact technical detail (`Idempotent-Replayed: true`, `NOT VALID` then `VALIDATE`, backoff 1/2/4/8/16 s), and a plain-English payoff line under each.
- **Second interactions that teach:** "Push traffic at it" (rules visible, outcomes in words) and "Drag the edge" (columns, filter placement and image bytes change together). Both are honest about being a model, in one quiet line.
- **WA's narrative arc** of PR, preview, ship, watch, plus a repository you can open. This is "several things happening" done with restraint.
- **Lower pages hold the SEO standard:** an area table with chips, "Not the right fit", a searchable FAQ and a compact related rail. FAQ schema counts and internal links are unchanged from the originals (5/4/5 FAQ entries; no content links lost).
- **No banned phrases, no % signs, no "Nx".** US spelling throughout, US places and dollars. axe reports no violations at 1440 and 390 on all four pages after the demos finish. No horizontal overflow from 320 to 430.
- **Versus the originals:** everything the founder named as slop is gone (breadcrumbs, numbered tiles, "SIMULATION · EXAMPLE DATA" chips, three-dot chrome, 15–31 screen pages; see `frames/sheet-orig-1440.png`). Two things were lost:
  - the original web-app page's isometric layered-stack visual, the only dimensional element in the family. Something with that depth would answer L/M's "dimensional" better than flat panels.
  - the original index's large "Build it. / Automate it. / Grow it." floor composition, which had more presence than the new mega-menu.

## 6. Builder-flagged items

- **/services is 7.6 phone screens against 6.6 for SEO.** Confirmed: 7.53 at 390, 8.34 at 320. The comparable hub (hospitality) is 7.83, but the extra length here is duplication (pill grid plus tables). That makes it a must, folded into must 1.
- **BE first screen at 1440: panels clipped at left and right.** Not reproduced: no camera move and nothing visibly clipped; neither intentional nor a visible defect.
  - Across the load sequence and all three acts' end states at 1440 × 900, the frame spans x = 144–1296 and nothing visible is cut. See `frames/sheet-be-1440-load-a.png`, `frames/sheet-be-1440-load-b.png` and `shots/be-1440-tab0/1/2-end.png`.
  - The code has no camera move; the only motion is a 12 px rise on arrival (`film.module.css .stage`).
  - The only out-of-bounds element is the Migration sparkline's SVG path, which extends 16 px past the frame and is invisibly clipped.
  - The real clipping in this family is vertical, on phones (must 2).
- **BE close reuses the SEO close's navy light.** Confirmed byte-identical: `rgba(91,124,255,.12)` at 88% 20%. It is inherited from an approved benchmark, so it is not a send-back here. If the founder's "no decorative light" is to be enforced, remove it at the shared close for every page at once. On `/services` it stacks with three more tinted lights (should 7).

## 7. Truthfulness

- **No fabricated metrics, clients, testimonials or prices claimed as the company's own.** The figures inside client screens are working data ($86.40 order, $189 a night, p95s, etc.).
- **Cadence or commitment:** "weekly budget pacing built in" (must 4); "Each month builds on the last" (soft). WA FAQ "The repository, infrastructure and accounts live in your organization from the start" is an ownership commitment, carried over unchanged from the original FAQ; I am flagging it for the founder, not as a send-back.
- **Invented names, web-searched (US):** Pinemark (cabin booking, Asheville), Haddon Freightworks (Memphis), Nettlefield Market (Burlington VT), Thistlerock Heating & Air, Corlane Supply (Columbus OH) and Quarrow Outfitters. None matched a real US business; the nearest hits were unrelated ("Freightworks Transportation" in NC; "TJ Thistlewood Plumbing & HVAC"; "Castle Rock Heating and Air"). The cabin names (Laurel Ridge A-frame, Hollow Creek cabin, Spruce Knob loft, Blue Hollow cottage, Cove Road cabin, Fox Run treehouse) are generic listing names; low risk.
  - **Person names reused across the site:** "Priya N." also appears in the homepage flows and other demos.
  - **Domains:** all `.example`.

## 8. Measurements

| | 1440 screens | 390 screens | 320 / 375 / 430 screens | Words in `main` (1440 / 390) | H1 (1440 / 390 / 320) | Largest H2 | Overflow 320–430 | Text <12 px |
|---|---|---|---|---|---|---|---|---|
| /services | 5.81 | **7.53** | 8.34 / 7.67 / 7.25 | 932 / 516 | 58.1 / 37.3 / 32 px | 40 px | none | 0 |
| backend | 5.39 | 6.43 | 7.07 / 6.59 / 6.29 | 595 / 355 | 58.1 / 37.3 / 32 | 40 | none | 0 |
| frontend | 5.45 | 6.55 | 6.95 / 6.69 / 6.33 | 653 / 383 | 58.1 / 37.3 / 32 | 40 | none | 0 |
| web app | 5.47 | 6.44 | 6.92 / 6.52 / 6.09 | 589 / 368 | 58.1 / 37.3 / 32 | 40 | none | 0 |
| SEO benchmark | 5.60 | 6.57 | 7.03 (320) | 664 / 428 | 58.1 / 37.3 / 32 | | | |
| Hospitality benchmark | 5.67 | 7.83 | | 617 / 557 | 60 / 37.3 | | | |
| Originals (svc / be / fe / wa) | 18.0 / 15.1 / 15.1 / 17.3 | 30.8 / 23.1 / 23.4 / 28.5 | | ~2,000–3,200 | | | | many |

- **Tap targets under 44 px on phones:** "Stop the tour" (102 × 36); range inputs (28 px tall); inline text links in sentences (exempt).
- **Autoplay start, unloaded machine:** BE playing at 1.35–2.7 s after navigation; WA at 2.4–3.3 s; SEO at 2.7–3.9 s.
- **axe:** no violations on any page at 1440 or 390.

## 9. Supporting files (12)

1. `shots/svc-1440-s01.png`: the index hero as a mega-menu with a small key/value card
2. `frames/sheet-390-firstscreens.png`: phone first screens of all four pages (index pill grid)
3. `frames/sheet-svc-390-load.png`: phone tour animating pills while the preview is off-screen
4. `shots/svc-1440-s04.png`: three-table repetition, "weekly budget pacing built in"
5. `frames/sheet-tabs-390.png`: BE at 390, Retry punchline cut by the frame
6. `frames/sheet-320-top.png`: 320 tops: FE tab crowding, frame clipping, index pills
7. `frames/sheet-firstframes-1440.png`: server-rendered first frames (BE empty log box)
8. `frames/sheet-rm.png`: reduced-motion stills (BE and FE stuck mid-act)
9. `frames/be-1440-load-016.70.png`: outage badge text and colour out of sync
10. `frames/sheet-be-1440-load-b.png`: BE outage and migration acts (strong)
11. `frames/sheet-wa-1440-load-b.png`: WA PR, preview and ship arc (strongest)
12. `frames/sheet-fe-1440-ix.png`: "Drag the edge" interaction and clip-art thumbnails

Scripts: `capture.js`, `rec.js`, `frames.sh`, `timing.js`, `nojs.js`, `tabs.js`, `vclip.js`, `taps.js`, `axe.js`, `glow.js`, `pseudo.js`, `close.js`, `rm.js`.
Recordings: `video/*.webm` (1440 and 390 for each page), with event logs in `video/*.log`.
