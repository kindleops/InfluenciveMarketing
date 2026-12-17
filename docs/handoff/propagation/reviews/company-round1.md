# Company family: independent creative review (round 7)

Pages under review: http://localhost:3707 (branch `prop/company`, worktree `.claude/worktrees/agent-a3b5408e2aa9ff75b`, HEAD b09f5f2).
Originals: :4000. Benchmarks: :3000 `/`, `/services/seo`, `/industries/hospitality-luxury`.
All captures in this folder: `shots/` (screen-by-screen `-sN`, full pages `-full`), `frames/` (recording frames `-tMS`, post-interaction `-iN`, `-reduced`, intake steps `start-*`), `vid/` (webm recordings), `data/` (measurements JSON, page text, intake logs).
The machine was heavily loaded (load average about 40 on 4 cores), so frame times after load are approximate.

## 1. Verdict: **send back**

The hero demonstrations on Build, Automate, Grow, Managed services, Approach, Capabilities and About are a real step up. The originals had wireframe diagrams and neon. These show light app windows of real platforms working together: a GitHub pull request, a Vercel preview, a Brakemoor portal on desktop and phone; Looker Studio, Google Ads search terms and HubSpot; Sentry, Vercel and n8n; Zendesk, an agent and Slack. They are believable and specific, and a person in each field would recognize the products. They sit comfortably beside the SEO and hospitality benchmarks.

The family still fails on the lower pages, on the pages the builder did not finish, and on several hard rules:
- **Managed services:** below the hero, a single column of paper cards leaves two thirds of a 1440 screen empty, and every card carries an "Available now" status pill.
- **/automations:** after the reused homepage theatre comes the old dense dark card grid. It has 122 text nodes under 12px and runs to 10.4 phone screens.
- **/intelligence:** a generic dark chat shell with tracked uppercase mono labels and a mostly empty panel.
- **/work/[slug]:** not rebuilt. It keeps the case-file stamp, the giant "06" and the uppercase mono, and every concept page publishes a "Timeline" (10–14 weeks, 12–20 weeks, 3–10 week sprints, quarterly programs). That is a timeline promise presented as the company's process.
- **/about:** types the company name in a typeface as a stand-in wordmark, which brand/GUIDELINES.md forbids.
- **Lower pages generally:** almost every one falls back to stacked text, numbered process tiles (5 or 7 steps), "01/02/03" or roman-numeral numbering and paper tables.
- **Hero films:** they open on a loading state (spinners, "In progress", empty Slack cards). On a phone, Build shows "0 of 5, In progress" for about 3 s before anything happens.

## 2. The eight answers

### In-depth pages

| Page | Art-directed | Real software | Proportionate | Copy | Phone | Motion | Expertise | Global-company |
|---|---|---|---|---|---|---|---|---|
| /build | yes (hero) / no (lower) | yes | no | yes | no | no | yes | no |
| /grow | no | yes | no | yes | no | no | yes | no |
| /automations | no | no | no | no | no | no | no | no |
| /managed-services | no | yes | no | yes | no | yes | yes | no |
| /intelligence | no | no | yes | no | no | no | no | no |
| /about | no | yes | yes | no | yes | no | no | no |
| /work | no | yes | no | yes | no | no | yes | no |
| /start | no | yes | yes | yes | yes | yes | yes | no |

Evidence, one line each:

- **/build:**
  1. The hero is composed and the lower page is template text: `shots/build-1440-s1..s5`.
  2. GitHub PR, checks, Vercel preview and portal on phone and desktop: `frames/build-1440-t8000.png`.
  3. 7.8/8.6/9.3 screens at 1440/390/320; the benchmark is about 5.6/6.8, and 320 is over 9.
  4. Plain and confident, but "a named team after launch" is a staffing promise.
  5. Over 9 screens at 320; a phone mockup inside a phone; clipped "LCP 1.4 s · JS 14": `shots/build-320-s0.png`.
  6. Spinner state for 2–3 s before checks pass: `frames/sheet-build-390.png`.
  7. Yes.
  8. Not with the lower page as it is.
- **/grow:**
  1. The same composition as Build (stamped layout); the lower page is the same template.
  2. A convincing Looker / Ads / HubSpot week: `frames/grow-1440-t8000.png`.
  3. 7.8/9.0/9.8 screens.
  4. Yes.
  5. Over 9 at 320; the demo is stacked over more than 1.5 phone screens: `frames/strip-grow-390a.png`.
  6. The film lasts 4.9 s and the point is not made in 1–2 s.
  7. Yes.
  8. No.
- **/automations:** fails all eight.
  - It reuses the homepage theatre as the hero, then a 15-card dense dark library with icon chains, dot bullets and "The problem" labels: `shots/automations-1440-s3.png`.
  - 10.4/12.1 phone screens and 122 text nodes under 12px.
  - The first frame is a near-blank Slack card: `frames/sheet-automations-390.png`.
- **/managed-services:**
  1. The hero is good; the lower page is broken: `shots/managed-services-1440-s2.png`.
  2. Sentry, Vercel and n8n are real: `frames/managed-services-1440-t8000.png`.
  3. 8.6/9.2/10.4 screens, with empty two-thirds columns.
  4. Honest about terms ("set in your agreement").
  5. 10.4 screens at 320.
  6. The film tells a clear story in about 5 s.
  7. Yes.
  8. No.
- **/intelligence:**
  1. A generic dark chat with tracked mono labels "CONSULTANT" and "Solutions consultant · guided", a white-dot avatar and an empty well: `shots/intelligence-1440-s0.png`.
  2. It works, but replies read as keyword echo ("You mentioned "manual": …"): `frames/intel-1440-b-6s.png`.
  3. 3.3 screens.
  4. A 45-word lead with an em dash, plus three overlapping disclosures (lead, caption under the input, rules table).
  5. Chips are 34px tall, under 44.
  6. Nothing moves until you type.
  7. No.
  8. No.
- **/about:**
  1. Decorative "01 02 03" mono numbering, and the lower page is text plus a table plus a 2x2 list: `shots/about-1440-full.png`.
  2. The Figma, Notion and GitHub windows are clean.
  3. 4.5/6.4 screens.
  4. "Three companies, one standard" is wrong (it is one company with three crafts); "Taste is not optional" tries too hard.
  5. Phone is compact and fine.
  6. The film holds 2.8 s per beat.
  7. No.
  8. No.
- **/work:**
  1. The catalog window is a good idea, but with "01–09" numbering, "Own products · 04" and a mostly empty right pane for "This website": `shots/work-1440-full.png`.
  2. Real captures.
  3. A 6-line, 50-word lead.
  4. Honest labeling.
  5. Catalog links are 26px tall; 8.4/8.8 screens.
  6. Autoplays at 2.6 s per entry (10.4 s).
  7. Yes.
  8. No.
- **/start:**
  1. The same as before in a flat panel, still with uppercase tracked mono labels ("01 — OBJECTIVE", "NAME", "OBJECTIVE" in review).
  2. A credible form.
  3. 2.7/3.6 screens.
  4. Yes.
  5. Behaves well at 390.
  6. Not applicable; transitions are quick.
  7. Yes.
  8. Not yet: the typographic labels and the success-state layout bug hold it back.

### Remaining pages (first screens, phone full page, recording)

| Page | Verdict | Note |
|---|---|---|
| /automate | pass with fixes | Zendesk + agent + Slack is the best demo in the family (`frames/automate-1440-t8000.png`), but it opens on an empty Slack card and an empty agent panel (`frames/pair-automate.png`). Same template lower page. 8.8 phone screens. |
| /architect | pass with fixes | A light planner window. The "Rules-based · not an AI" pill with a blue dot is a status-dot pill, and "01 — OBJECTIVE" is tracked mono. 6.2 phone screens. |
| /capabilities | send back | The Sorrelby Figma/site/search sequence is good. The lower page is a 6-section numbered text list (`shots/capabilities-390-full.png`). "Most agencies sell disconnected services" is a competitor jab. |
| /approach | send back | The Linear + FigJam/Notion hero is good. The lower page is a 7-stage process tile stack, then roman numerals I–IV and a 56px H2 (system max 40) (`shots/approach-390-full.png`). "Layered onto a proven system" uses a banned-adjacent word. |
| /work/the-relaunch | send back | Old look (`frames/pair-work_the-relaunch.png`): stamp, outline "06", "CASE FILE · 06 OF 09", H1 120px, uppercase mono everywhere, a "+14%" type-specimen label (uses the % character), and "TIMELINE 10–14 weeks". 9.8 phone screens. |

## 3. Failure patterns (directive §J.1)

| Pattern | Seen? | Where |
|---|---|---|
| Repetitive bluish-gray app interfaces | yes | /intelligence chat shell (`shots/intelligence-1440-s0.png`); /automations library cards (`shots/automations-1440-s3.png`); intake panel |
| Excessive neon | no | Computed-style checks found only inset hairlines on the company pages. The header "Ask" orb is shared and out of scope. |
| Oversized headings/panels | partly | /work/[slug] H1 at 120px; /approach H2 at 56px; Sentry window with a large empty lower half (`frames/managed-services-1440-t8000.png`) |
| Fake three-dot browser windows | no | Windows use back/forward/reload and a URL bar, which is acceptable |
| Repetitive dashboards / flow diagrams / command centers | yes | /automations library icon chains (rounded boxes joined by lines) and the dark node row in the theatre; the family hero composition (H1 left, lead right, 2–3 overlapped light windows) repeats on Build, Grow, Automate and Managed |
| Excessive technical terminology | some | the theatre run log in mono (`triage(job)`, `events.insert`): `shots/automations-1440-s1.png` |
| Unnecessary numerical identifiers | yes | /work catalog "01–09"; "Own products · 04"; "Internal builds · 01"; /work/[slug] "No. 06", "06 of 09" |
| Decorative section numbering | yes | /about "01 02 03"; /capabilities "01–06"; /approach "01–07" and I–IV; intake "01 — OBJECTIVE" |
| Shimmer | no | none |
| Repeated status indicators | yes | managed "Available now" pills on every card; /automations yellow dot bullets on all 15 cards; architect "Rules-based · not an AI" dot pill |
| Excessive explanatory captions | some | a caption under every hero film, plus /intelligence's three disclosures |
| Repetitive process tiles | yes | Build/Grow/Automate "Map, prototype, evaluate, launch, operate"; /approach seven stages |
| Identical compositions across services | yes | the three pillar pages share an identical page structure and lower sections (PillarPage template) |
| Inconsistent type/radii/spacing | some | breadcrumb above H1 on 4 pages, label above H1 on 4 others; /work/[slug] in a different system |
| Animations too slow | yes | Build opens on spinners; Approach holds 2.3 s × 6; Work 2.6 s × 4; About 2.8 s × 2; Automate and Grow about 5 s |
| Long mobile layouts | yes | /automations 10.4 (390) and 12.1 (320); managed 10.4 at 320; grow 9.8 at 320; build 9.3 at 320 |

## 4. Send-backs, ranked

1. **must:** Remove the "Timeline/duration" field from every concept on /work/[slug] (`src/content/work.ts` durations "10–14 weeks", "12–20 weeks", "3–10 week sprints", "Ongoing · quarterly programs"; line 405 "in hours, not weeks"). These are timeline and cadence promises presented as the company's process.
2. **must:** Rebuild /work/[slug] in the family's system: no stamp, no outline numeral, no "CASE FILE · 06 OF 09", no uppercase tracked mono; H1 within 40–68px; drop the "+14%" type-specimen label; at most 9 phone screens.
3. **must:** /about: stop typing `brand.name` as a stand-in wordmark in the Figma board (`src/components/company/about/DeskScene.tsx` `Board`). brand/GUIDELINES.md says the name is never retyped in a typeface. Use the real logo asset.
   - Fix the palette too: "Ground #0a0b0d" is the `--text-inverse` token, not the brand's ground, which is Obsidian #08090A. Use the guideline's names (Obsidian, Ivory, Cobalt…) so the "real brand tokens" claim is literally true.
4. **must:** /managed-services lower page: lay the service cards out as a real grid or composed index, not one 375px column on a 1440 page (`shots/managed-services-1440-s2.png`). Remove the "Available now" pill from every card; keep only "By arrangement" as text where it differs. Bring 320 under 9 screens.
5. **must:** /automations below the hero: replace the 15-card dense dark grid with a compact, light, scannable index.
   - Remove the icon-chain diagrams, dot bullets and the "The problem" and "Objective/Suits" labels.
   - Remove all text under 12px (122 nodes at 390).
   - Make the filter chips 44px.
   - Get under 9 phone screens.
   - Also stop the theatre opening on a near-blank Slack window (`frames/sheet-automations-390.png`).
6. **must:** Hero films must show a complete, meaningful first frame and make the point within 1–2 s.
   - Build: open with checks passing or passed, not five spinners. On a phone the film waits about 3 s at "0 of 5" (`frames/sheet-build-390.png`).
   - Automate: no empty Slack card or empty agent panel at load.
   - Cut the beat holds on Approach (2.3 s × 6), Work (2.6 s × 4) and About (2.8 s × 2) to the 140–400ms state changes the system asks for.
7. **must:** /intelligence:
   - Remove the tracked uppercase "CONSULTANT" label and the mono "Solutions consultant · guided".
   - Fill the empty chat well with something useful at load: the four starting problems as a composed light panel, or a worked first exchange that is clearly a sample.
   - Keep one disclosure, not three.
   - Make the chips 44px tall on a phone.
   - Shorten the 45-word lead.
8. **must:** Lower sections of the pillar pages and of /about, /capabilities and /approach must be art-directed (§K). Replace:
   - numbered process tiles (Map → Operate; seven stages);
   - "01/02/03", "01–06" and I–IV numbering;
   - plain text columns ("Everything else stands on this.", "One system, seen from three sides", "Built for companies with momentum").

   Use at least one staged artefact with an interaction per page, as the SEO page's "Check your own site" and the hospitality guest record do.
9. **should:** Remove the remaining commitments and claims:
   - "a named team after launch" (Build, Operate row);
   - "answered within minutes" (Automate "connects" copy);
   - "a named owner is alerted" (managed);
   - "layered onto a proven system" (/approach);
   - "usually a matter of weeks" and "within weeks… months" in the pillar FAQs;
   - "Three companies, one standard" on /about.
10. **should:** /work: drop the "01–09" catalog numbers and the "· 04" / "· 01" counts. Give "This website" a real screen instead of an empty checkbox pane. Make the catalog links 44px. Trim the 50-word lead.
11. **should:** Give the three pillar pages distinct compositions. Today Build, Grow and Automate share an identical hero layout and an identical lower-section template with swapped words, and the originals each had their own character (centered Build; Grow's editorial italic line).
12. **should:** Fix clipping in the overlapped hero windows: "5 of 5" and the "Pickup" column cut by the portal window on Build at 1440; "LCP 1.4 s · JS 14", "Cost per qualifie…" and "$5…" cut at 320. Replace the `*.vercel.app` preview domain with an `.example` host.
13. **should:** /start:
    - Replace the uppercase tracked mono step and field labels ("01 — OBJECTIVE", "NAME", review keys) with the family's label style.
    - Fix the success-state "We reply to … to arrange a first conversation" row. It splits into three squeezed columns and clips "conversation." at 390 (`frames/start-new-390-12-outcome.png`). This bug was already on :4000; fix it while you are here.
    - At 1440 the Continue button sits at the fold edge (`frames/start-new-1440-11-after-reload.png`).
14. **should:** The phone hides the "How we build it" column of the capability tables and the service notes. Either show them compactly or remove them on every width, so the phone is not a lesser page.

## 5. What is strong and should be kept as the pattern

- **Multi-window product scenes:** several real products changing together on one beat. Build (GitHub → Vercel preview → portal desktop and phone), Managed (Sentry spike → Vercel rollback → n8n retries → Slack note) and Automate (Zendesk → agent → Slack approval) are the right idea. They have specific, plausible US data (Columbus → Atlanta lanes, Raleigh heat-pump terms, a $64 refund over a $50 limit).
- **film.tsx:** plays once when seen, rests on the end state, and is replayable. Reduced motion lands on the final beat (`frames/*-reduced.png`).
- **Honest labeling on /work:** "Own product · built and owned by us", "Concept · no client named", and "local run on synthetic data" in the URL bar. The product captures come from the documented portfolio captures in `public/work/*` (committed 12–14 Dec under "founder-approved case studies with redacted captures"). No concept is presented as a client engagement.
- **/about's three artefacts are real:**
  - The code window shows `e2e/seo.spec.ts` lines 60–72 ("one primary query and one title per page"), lightly shortened.
  - The principles come from `src/content/principles.ts`.
  - Every swatch value exists in `src/styles/tokens.css`. The labeling problem is item 3.
- **/start:** behavior is unchanged from :4000 at 1440 and 390:
  - the same validation messages;
  - focus moves to the first invalid contact field;
  - the draft persists across reload, with the step resetting to 1 on both;
  - the same success copy;
  - the honeypot stays hidden.

  Only the `glass` and pointer-light classes were removed. Option cards are 74px and inputs 48px.

## 6. Measurements

Screens are page height divided by viewport height (1440×900, phone ×844). Words are visible `<main>` text including demo text; FAQ answers are closed. H1 is in px at 1440/390. Small is the count of visible text nodes under 12px at 390. Taps is visible controls under 44px at 390, excluding visually hidden labels. Overflow is horizontal overflow at 320/375/390/430/1440.

| Page | 1440 | 390 | 320 | Words 1440/390 | H1 | Max H2 | Small | Taps | Overflow |
|---|---|---|---|---|---|---|---|---|---|
| /build | 7.8 | 8.6 | 9.3 | 1248/734 | 58/37 | 40 | 1 | 0 | none |
| /grow | 7.8 | 9.0 | 9.8 | 1195/724 | 58/37 | 40 | 4 | 0 | none |
| /automations | 9.1 | 10.4 | 12.1 | 2431/1265 | 58/37 | 40 | 122 | 16 | none |
| /managed-services | 8.6 | 9.2 | 10.4 | 1006/955 | 58/37 | 40 | 2 | 1 | none |
| /intelligence | 3.3 | 4.6 | 5.0 | 292/288 | 58/37 | 40 | 4 | 6 (chips 34px) | none |
| /about | 4.5 | 6.4 | 6.8 | 486/460 | 58/37 | 40 | 6 | 0 | none |
| /work | 6.8 | 8.4 | 8.8 | 1092/648 | 58/37 | 40 | 2 | 10 (links 26px) | none |
| /start | 2.7 | 3.6 | 3.9 | 82/66 | 58/37 | 55 (question) | 5 | 2 | none |
| /automate | 7.7 | 8.8 | | 1285/799 | 58/37 | 40 | 0 | 0 | none |
| /architect | 4.5 | 6.2 | | 443/406 | 58/37 | 40 | 5 | 1 | none |
| /capabilities | 5.2 | 7.8 | | 730/583 | 58/37 | 40 | 6 | 0 | none |
| /approach | 5.3 | 7.3 | | 631/565 | 58/37 | 56 | 2 | 0 | none |
| /work/the-relaunch | 8.2 | 9.8 | | 491/464 | 120/45 | 111 | 26 | 2 | none |
| Benchmark /services/seo | 5.6 | 6.8 | | 666/429 | 58/37 | | 0 | | none |
| Benchmark hospitality | 5.7 | 8.0 | | 651/568 | 60/37 | | 1 | | none |
| Original /build (:4000) | 12.3 | 18.2 | | 1505/1483 | 115/58 | | 33 | | |
| Original /automations | 10.7 | 22.3 | | 2771/2641 | 49/32 | | 133 | | |
| Original /managed-services | 7.1 | 14.3 | | 1281/1262 | 34/32 | | 154 | | |
| Original /about | 8.7 | 10.6 | | 478/460 | 159/53 | | 5 | | |
| Original /work | 12.0 | 16.4 | | 1516/1276 | 86/42 | | 122 | | |

The 7px "small" nodes are app-window favicons (single letters), which is acceptable. The 11.5px nodes are URL bars, which is acceptable.

## 7. Files that best support the verdict

1. `frames/build-1440-t8000.png`: the strongest hero (keep).
2. `frames/managed-services-1440-t8000.png`: Sentry/Vercel/n8n story end state (keep).
3. `frames/automate-1440-t8000.png`: best demo, and `frames/pair-automate.png` for its empty first frame.
4. `frames/sheet-build-390.png`: spinners for about 3 s on a phone before the point.
5. `shots/managed-services-1440-s2.png`: single-column cards and empty two thirds; "Available now" pills.
6. `shots/automations-1440-s3.png`: dense dark library cards, icon chains, dot bullets.
7. `frames/sheet-automations-390.png`: theatre opening on a blank Slack window on a phone.
8. `shots/intelligence-1440-s0.png`: generic dark chat, tracked mono labels, empty well.
9. `shots/about-1440-s0.png`: typed wordmark, "01 02 03" numbering, mislabeled ground swatch.
10. `frames/pair-work_the-relaunch.png`: unrebuilt case page with stamp and "TIMELINE 10–14 weeks".
11. `shots/build-1440-s3.png`: process tiles and the template lower page.
12. `frames/start-new-390-12-outcome.png`: intake success row clipped at 390 (already on :4000).
