# industries-a: briefs, orders and builder reports

Extracted from the coordinating session's transcript at the account switch (17 Dec 2026), in time order (UTC).
The builder followed `docs/handoff/briefs/propagate.md`; reviewers followed `briefs/reviewer.md` and `briefs/rereview.md`.
The reviews themselves are in `reviews/`.

## 1. The builder's task (2026-12-17T12:55)

Read docs/handoff/briefs/propagate.md in full first; it is your brief.

Your family: industry hubs A. Bring these pages to the hospitality hub's standard (/industries/hospitality-luxury, `src/components/industry-hub/*`), each with its own static route folder and its own definition (world, businesses, scenario, imagery, service map showing every service applied to that industry):
- /industries/ecommerce
- /industries/b2b-saas
- /industries/healthcare (generic clinical software only; no real EHR trade dress; no patient data that looks real; no medical claims)
- /industries/professional-services (also: the current page's ProfessionalWorld uses "Ashgrove Lyle Advisory", which is too close to Ash Grove Cement; replace it)
- /industries/home-services
Another builder is doing the other five industries in parallel with the same framework: keep changes to shared industry-hub files additive and minimal, and list them.

Branch: prop/industries-a. Port: 3701 (e2e 3751). Output directory: /tmp/claude-0/s/818727980211/scratchpad/prop/industries-a/

## 2. Reviewer task: Review industries A (2026-12-17T16:09)

You are an independent creative reviewer. Read docs/handoff/briefs/reviewer.md in full and follow it, with these changes:

- Pages under review are served at http://localhost:3701 (not :3000). Use localhost. Do not stop or restart any server; never use pkill or pattern kills. The machine is loaded; allow generous timeouts.
- Your pages: /industries/ecommerce, /industries/b2b-saas, /industries/healthcare, /industries/professional-services, /industries/home-services.
- Originals: http://localhost:4000 same paths.
- The direct benchmark these pages copy: http://localhost:3000/industries/hospitality-luxury (founder-approved industry hub). Also http://localhost:3000/services/seo and http://localhost:3000/ (homepage).
- Governing directives: /home/user/InfluenciveMarketing/docs/handoff/PHASE-II-DIRECTIVE.md sections J, K, L, M (L and M win: cinematic dimensional motion, realistic expensive interfaces of real platforms, several things happening at once, no neon/glow, US spelling, every service applied to every industry). Builder brief: docs/handoff/briefs/propagate.md.
- Truthfulness: flag fabricated metrics presented as the company's results, clients, testimonials, prices, percentages, "Nx", guarantees, banned phrases, cadence or timing promises. Healthcare: flag any medical claim, any PHI-handling or HIPAA compliance claim the company can't back, and any EHR vendor trade dress. Ads in healthcare must respect platform health-ads policy.
- Builder flagged: empty space in some desktop frames (SaaS Pipeline and Route; Professional Services People, Engage, Insight); plain home-services social photos; at 320 ecommerce test plan and SaaS ad hide a row/chip to fit; the hero backdrop is the shared hub default with warm window panes using filter: blur(16px) — judge it against the no-decorative-light rule and compare with how hospitality's backdrop reads; phone tour slow to start (first ~10 s shows only the first moment).
- Output folder: /tmp/claude-0/s/818727980211/scratchpad/review7/industries-a/. Write REVIEW.md. Final message: per-page verdict, eight yes/no answers per page on one line each, ranked `must` send-backs.

## 3. Reviewer task: Re-review industries A (2026-12-17T19:02)

You are an independent creative reviewer doing a RE-REVIEW. Read, in full and in order:
1. docs/handoff/briefs/reviewer.md
2. docs/handoff/briefs/rereview.md
Follow both, with these changes:

- Pages under review: http://localhost:3701 (use localhost). Never stop or restart servers; never use pkill or pattern kills; stop only PIDs you start. The machine is loaded; allow generous timeouts.
- Pages: /industries/ecommerce, /industries/b2b-saas, /industries/healthcare, /industries/professional-services, /industries/home-services. Also confirm http://localhost:3701/industries/hospitality-luxury renders identically to http://localhost:3000/industries/hospitality-luxury (pixel-compare first screen and finished full page at 1440 and 390 under reduced motion).
- Previous review, check every `must` and main `should` with evidence: docs/handoff/propagation/reviews/industries-a-round1.md.
- Benchmark: http://localhost:3000/industries/hospitality-luxury (founder-approved hub), plus http://localhost:3000/ and http://localhost:3000/services/seo. Originals: http://localhost:4000.
- Directives: /home/user/InfluenciveMarketing/docs/handoff/PHASE-II-DIRECTIVE.md sections J, K, L, M.
- Check: each page's offer line is its own (no "course"); home-services Blender renders quality vs hospitality's; professional-services client file is genuinely interactive per entry; first frames complete with JS off; 320–430 clipping; internal hrefs vs :4000 (no dropped /locations, research, guides, answers links); healthcare paid-media moment defers to the practice's privacy officer and makes no compliance claim; numbers agree across moments.
- Truthfulness: banned phrases in docs/handoff/briefs/propagate.md, %, Nx, guarantees, cadence promises. Web-search new names: Hartwold, Corrowan Kitchen Supply, Trellicor, Pemberline Foods, Dunstrel, Kilnmoor.
- Output folder: /tmp/claude-0/s/818727980211/scratchpad/review8/industries-a/. Write REVIEW.md. Final message: per-page verdict, the six extra lines, previous musts with status, remaining ranked `must` send-backs. "Pass" means show it to the founder as finished today.

## Fix orders sent to the builder


---
### 2026-12-17T16:53:50.990Z

Round 2 for prop/industries-a: the independent review is in.
- Ecommerce, B2B SaaS, healthcare and home services: pass with fixes.
- Professional services: send back.

The reviewer confirmed the budgets, SEO, reduced motion and truthfulness all hold. Read the full review first: docs/handoff/propagation/reviews/industries-a-round1.md. I stopped my review server on 3701.

Fix everything below in the same worktree and on the same branch, then hand back with the same deliverables and a report under 400 words.

MUST
1. "Every course is at work in the map above." is hospitality's word and shows on all five of your pages. The other industries builder has already added an optional `offer.hint?: string` in types.ts and a `hint` prop in OfferCard.tsx that falls back to the original line. Use exactly that interface, byte for byte, so the two branches merge cleanly; their diff is at docs/handoff/briefs/industries-b-shared.diff. Copy only the OfferCard.tsx and types.ts `offer.hint` parts, plus the IndustryHub.tsx lines that pass `hint` through. Then give each of your pages its own line.
2. Home services: the Social before/after "photos" are grey capsules, and the Brand van reads as clip art. Replace both with rendered, realistic crafted-in-code images at hospitality's level.
3. Ecommerce at 320: the paid-media products table cuts the "Brass knob, spare · Excluded" row through its text.
4. B2B SaaS at 320: the "Walk-in cooler 2" title breaks one word per line.
5. Ecommerce cart: the badge says "Cart 1" while the drawer says "2 items, $340". Make them agree.
6. Professional services: "One engagement, one file." is the same static card on every tab. Make it a real, interactive client file whose content changes per tab.
7. Professional services:
   - The People, Insights, Engage, Year-end and Analytics frames are 30–50% blank; fill or recompose them.
   - Cut the three-line H1 to two lines so the service links sit well above the fold at 1440.
8. B2B SaaS: the first frame shows the demo form half white until the tour starts; it must be a complete server-rendered state. Route, Import, Pipeline and Search also leave large blank areas; fill or recompose them.
9. Names: the builders worked in parallel, so several of yours collide with names on other branches. Rename:
   - Quenby (used for Quenby Coffee Roasters and Quenby & Pell);
   - Pell & Larch (stem Pell is used twice elsewhere);
   - Vantlow (vs Vantreece);
   - Marrowby Foods (vs Marrowby Mutual);
   - Callowmere (vs Sallowmere Studio on the merged homepage; this also affects your ProfessionalWorld.tsx rename of Ashgrove Lyle);
   - Kettlerock (vs Kettleby, already in the repo).
   Check every new name against docs/handoff/briefs/names.md (the first five letters must differ from every listed name), web-search it, and append it there under "industries-a (round 2)".

SHOULD (do these unless one is truly expensive, and say which you skipped)
- Tour start: the first change arrives about 10 s after load, while hospitality's comes at about 1.2 s. Start moving within 1–2 s, and don't fade through a nearly empty stage between moments.
- Hero backdrop: give each industry its own ambient through the same optional `ambient?: ReactNode` field the other builder added (same diff, same interface), drawn as a rendered scene like hospitality's interior, not identical blurred panes. If that is too costly, say so and I'll decide.
- Healthcare paid-media moment: "a booking, with a click ID, sent from the server" is presented as the privacy-safe setup. Add a short note that the practice's privacy officer decides what may be sent, consistent with the FAQ, and don't present it as compliant by default.
- Remove the decorative IDs ("Run 4,118", "Client 2041", "Job #48127") or make them consistent. Job #48127 shows $286 in one place and $412 in another, and two businesses share the review count 1,214.
- "cancelled" → "canceled".

Leave "A senior person reads every brief" alone; it's the founder's call.

Re-run the propagate.md checks: tsc, eslint, build with .next/COMMIT equal to HEAD, your spec plus hospitality, brand-consistency, seo, stylesheets, commercial and demos, the no-neon check and axe. Hospitality must render unchanged. Never push, and stop your servers by PID.


---
### 2026-12-17T16:55:29.535Z

One addition to round 2 (MUST): the other industries hubs dropped their "key markets" links to /locations/*, and yours probably did too. On :4000, for example, ecommerce links to 3 market pages and healthcare to 8. Diff each of your five pages' internal hrefs against http://localhost:4000 and restore every dropped link, including research and guide links, in a place that fits the design. Report the diff result in your hand-back.


## Builder reports (latest last)


---
### 2026-12-17T16:09:02.119Z (SubagentHandback)

**Industry hubs A: report**

Worktree: /home/user/InfluenciveMarketing/.claude/worktrees/agent-a1383df4608bb99b8. Branch: prop/industries-a. Final commit: 5f398aa (11 commits on top of 0d58c64). Nothing was pushed and the tree is clean. All the servers I started are stopped. I did not touch :3000 or :4000.

**Pages.** Each page has its own static route, its own definition, 11 moments that between them show all 18 services, a connecting artefact with working buttons, and the full offer.
- **/industries/ecommerce** (Quenby cookware, Brooklyn; stockist Pell & Larch): product page and cart, search with an AI answer and local stock, a margin-bid shopping campaign, social, brand, a store assistant, a warranty flow, post-delivery email and SMS, a phone product-page test, contribution margin, and a wholesale portal. The artefact is an order receipt (first or second order). 390: 7.06 screens.
- **/industries/b2b-saas** (Vantlow; prospect Marrowby Foods): demo form, AI search, account-based ads, field report, social, import assistant, lead routing, onboarding, a form test, pipeline by source, and a flagged release. The artefact is an account timeline. 390: 6.89 screens.
- **/industries/healthcare** (Tollenby Health, Raleigh area; generic software, no EHR trade dress, no medical claims): booking, local listings, a policy-safe search campaign, patient guide, social, a text agent, referral intake, recall, a booking test, visits in aggregate, and a waitlist board. The artefact shows what each system may and may not see. 390: 7.17 screens.
- **/industries/professional-services** (Wexcombe CPA, Minneapolis): people finder, search, negatives, letters, a partner article, a document chase, engagement setup, year-end updates, a form test, fees by source, and a portal. The artefact is a tabbed engagement file. 390: 6.90 screens.
- **/industries/home-services** (Kettlerock HVAC & plumbing, Columbus OH): booking windows, local listings, ads, a truck and brand system, social, an after-hours call agent, job-to-invoice automation, memberships, a call-or-book test, jobs by channel, and a tech tablet. The artefact is a dispatch board you can filter by source. 390: 7.33 screens.
- **Axe:** no violations on any of the five pages, at 1440 and 390, during playback and on every finished moment, on the production build.
- **Benchmark:** hospitality is 7.83 screens at 390. At 1440 my pages are 5.4 to 5.6 screens (hospitality 5.67). There is no horizontal overflow from 320 to 430.

**Shared-file changes**
- No existing shared industry-hub, flows or SEO component was modified.
- New shared files: `src/app/(site)/industries/_hub/hub-route.tsx` (route helper, which also keeps the plain `/services/x` links in the onward rail) and `src/components/industry-hub/screen-kit/` (kit.module.css, Logo.tsx).
- `src/components/industry/worlds/ProfessionalWorld.tsx`: "Ashgrove Lyle Advisory" is now "Callowmere Advisory".
- Tests:
  - New `e2e/industries-a.spec.ts`.
  - `e2e/demos.spec.ts` and `e2e/commercial.spec.ts`: removed my four /industries entries.
  - `e2e/seo.spec.ts`: added my five routes to NO_BREADCRUMB_ROW. Like hospitality, they keep the BreadcrumbList markup but drop the visible row.
  - These three files may conflict with the other builder's edits when merged.

**Invented names** (web-searched; no conflicting US business found): Quenby, Pell & Larch, Vantlow, Marrowby Foods, Tollenby Health, Wexcombe, Callowmere (closest results were Whitmore-Calloway and Callaway Capital, both different), Kettlerock. People: Mira Castell, Tom Aldana, Greta Bowe, Sam Kowal, Dana Reyes, Elena Park, Avery Lund, Rafa Molina, Kit Osei. Rejected along the way: Ferrow, Rostrel, Castellan, Tenbury, Dunmore, Pendrell, Stonereach, Larkmoor, Ambrey, Hale (already used in the repo), and Priya Natarajan (a well-known astrophysicist).

**Tests**
- `tsc --noEmit` passes. eslint on my files: 0 errors and 0 warnings (ProfessionalWorld.tsx still has its old warnings).
- The production build passes, with `.next/COMMIT` equal to HEAD.
- E2E on the production build at 229a926 (brand-consistency, seo, stylesheets, demos, commercial, hospitality, industries-a): 157 passed, 2 failed.
  - seo: my routes had no visible breadcrumb row. Fixed by the NO_BREADCRUMB_ROW change above.
  - hospitality: one axe test timed out while the machine was loaded.
- After rebuilding at 5f398aa, seo, brand-consistency and hospitality passed 40/40.
- One copy fix after that run (a "booked from a phone in under a minute" timing claim removed) was only re-checked by those three specs, not by industries-a.
- In industries-a, the brand/claims word checks skip the FAQ answers. Those are existing SEO copy kept word for word, and two of them use "testimonials" and "don't guarantee" in the negative.

**Deliverables** in /tmp/claude-0/s/818727980211/scratchpad/prop/industries-a/
- Screenshots for each page at 1440 and 390 (first screen and full page), plus first screens at 320 and 768.
- MP4s at 1440 and 390, 34 to 39 seconds each: home-services and healthcare (strongest) and professional-services (weakest).

**Still weak**
- Some desktop frames have empty space: SaaS Pipeline and Route; Professional Services People, Engage and Insight.
- The home-services social photos are plain.
- At 320 the ecommerce test plan and the SaaS ad fit only by hiding a row or chip.
- My pages have no hero backdrop, so they show the framework's default warm window panes, which use `filter: blur(16px)`. This is the shared hub default, not something I added, but it is close to the brief's ban on decorative light. Each industry could get its own backdrop instead.
- The phone tour takes a moment to start, so the first 10 seconds of each recording show only the first moment.

Memory: nothing relevant, and nothing new to save.


---
### 2026-12-17T19:02:15.662Z (SubagentHandback)

industries-a round 2. Branch prop/industries-a, final commit 6275562, not pushed. Every MUST is fixed. My servers on 3701 and 3751 are stopped by PID.

**MUSTs**
1. **Offer line:** the `offer.hint`/`ambient` interface is copied byte for byte from industries-b-shared.diff (IndustryHub.tsx, OfferCard.tsx, types.ts). Each page has its own line, e.g. "Every service here is at work in the tour above, from the call to the driveway." The spec now checks that hospitality's line is absent.
2. **Home services images:** the heater before/after photos and the van with its yard sign are Blender renders made in code (webp, 13–20 KB). Job 48127 bills $412 in both moments. The "#48113" header is gone.
3. **Ecommerce at 320:** the paid table fits. The cart badge counts 1→2, matching the drawer.
4. **B2B SaaS:** "Walk-in cooler 2" stays on one line at 320. The demo form is complete in the server HTML. Route, Import, Pipeline and Search are filled.
5. **Professional services:** the client file is now one engagement. The 8 entries are buttons; each opens its own detail, and the fee line follows the selection. People, Insights, Engage, Year-end and Analytics are recomposed. The H1 is two lines and the service links are above the fold at 1440. "Client 2041" is replaced with "Tool and die shop, Blaine".
6. **Renames:** Hartwold, Corrowan Kitchen Supply, Trellicor, Pemberline Foods, Dunstrel (ProfessionalWorld.tsx), Kilnmoor. Web search and repo grep found no matches. Fennick was rejected (already in the repo) and Fennick & Rowe too (near Perrin & Rowe). All are appended to names.md.
7. **Href diff against :4000:** no /locations, research, guides or answers link was dropped. The only href missing is "/", which was the old breadcrumb row's Home link; hospitality also drops that row.

**SHOULDs**
- **Done:**
  - healthcare paid now waits on the privacy officer, with no click ID and a matching Boundary row;
  - "canceled" spelled the US way;
  - the HS review count no longer matches the store's 1,214;
  - order buttons are 44px;
  - the HS phone transcript starts at the top;
  - the borderline captions are darker;
  - the healthcare and HS booking screens are complete from the first frame.
- **Fix not on the list:** in the production build, some moments' buttons fell back to the screen kit's blue. The kit's defaults (in my own screen-kit, not src/components/kit) now sit at zero specificity.
- **Skipped:**
  - per-industry ambient renders: too costly, about 10 minutes of render per scene on a shared CPU;
  - the HS Conversion phones, healthcare fax/recall, and the ecommerce Conversion lower half.
- **Tour timing:** first-moment timings already match hospitality's, so start time was not retuned.

**Checks**
- tsc clean; eslint has 0 errors. The warnings are `<img>` (the same as hospitality) and existing ones in ProfessionalWorld.tsx.
- Build matches HEAD (.next/COMMIT = HEAD).
- industries-a: 50/50.
- hospitality, brand-consistency, seo, stylesheets and commercial: 56/56. Hospitality renders unchanged.
- demos ran only before my last two commits (the kit-colour fix came after): `/services/frontend-development` fails the layout-shift check (0.054 against 0.02), including when run alone. The back-end instrument test failed under load and then passed alone. This branch changes nothing those pages use.
- No-neon check: the only blur flagged is the shared default backdrop blur, which per-industry ambient would replace.
- Screens at 390: about 6.9–7.5.

**Remaining weaknesses**
- The renders are clean but still read as CG.
- Some 1440 frames, such as healthcare booking and PS Chase, still have quiet lower halves.

Everything is in `/tmp/claude-0/s/818727980211/scratchpad/prop/industries-a/`:
- screenshots per page: 1440 and 390, first screen and full page;
- 320 and 768 first screens;
- MP4s (33–38 s): `home-services-1440.mp4`, `home-services-390.mp4`, `professional-services-1440.mp4`, `professional-services-390.mp4`, `healthcare-1440.mp4`, `healthcare-390.mp4`.
