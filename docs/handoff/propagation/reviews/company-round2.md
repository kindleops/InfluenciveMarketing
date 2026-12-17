# Company family: independent creative re-review (round 8)

**Scope**
- Pages under review: http://localhost:3707, served by `next start` from worktree `.claude/worktrees/agent-a3b5408e2aa9ff75b` (branch `prop/company`). HEAD is e394378, and `.next/COMMIT` matches it. 14 commits since round 7 (b09f5f2).
- Benchmarks: :3000 `/`, `/services/seo`, `/industries/hospitality-luxury`. Originals: :4000.

**Captures in this folder**
- `shots/`: screen-by-screen `-sN` and full pages `-full`.
- `frames/`: recording frames `-tMS`, post-interaction `-iN`, `-reduced`, contact sheets `sheet-*`, intake steps `start-*`, intelligence `intel-*`.
- `vid/`: webm recordings.
- `data/`: measurement JSON, `text-*.txt` page text, `seo.txt` metadata diff, intake logs.

**Caveat:** the machine ran at a load average of 25–37 throughout. Hydration happened 2–3 s after `load`, so film start times measured after load overstate the real delay. Beat timings were cross-checked against the source (`useFilm` DELAYS).

## 1. Verdict: **pass with fixes**

**What was fixed since round 7**
- **/work/[slug]:** rebuilt in the family's frame. No stamp, no outline numeral, no uppercase mono. H1 is 58px and no timeline appears anywhere, including JSON-LD.
- **/about:** uses the real logo component and Obsidian #08090A.
- **/managed-services:** a full-width index with no status pills.
- **/automations:** a compact light index instead of the dense dark grid.
- **/intelligence:** opens on a useful first turn with 44px starting points.
- **Hero films:** open on a finished frame.
- **Lower pages:** numbering and process tiles are gone.
- **Phone:** sits between 3.6 and 8.5 screens at 390, with no text a reader needs under 12px.
- **Truthfulness:** the residual commitments are gone.

The heroes on Build, Automate, Grow, Managed, Capabilities, Approach and About are real, specific product scenes. They sit comfortably next to the SEO and hospitality benchmarks.

**What keeps this from a plain pass**
1. **/automations layout bug:** the new index renders with no inner padding. Row text sits flush against the paper panel's left edge, and the "Watch it run" buttons touch its right edge, at 1440 and 390. The computed padding of `.d3saQa_grid` is `0px`, though the source says `0 24px 8px`.
2. **Lower sections (§K) only partly fixed:** they now use one shared "bench" (tab list plus two sentences in a paper card, with an empty right half). The same template appears on Build, Grow, Automate, Capabilities, About, Approach, SignPro and the concepts. It is cleaner and interactive, but it is still a text panel, not a staged artefact. The three pillar pages still share one identical lower composition.
3. **/intelligence:** the second turn only half-hears the visitor. It adds "Understood — a field services business" and then repeats the same recommendation, the same question, and a "You mentioned 'manual'" card the visitor never typed.

All three are contained fixes, not a rethink.

## 2. The eight answers

| Page | Art-directed | Real software | Proportionate | Copy | Phone | Motion | Expertise | Global co. | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| /build | yes (hero) / partly (lower) | yes | yes | yes | yes | yes | yes | yes, after lower fix | pass with fixes |
| /grow | yes (hero) / partly (lower) | yes | yes | yes | yes | yes | yes | yes, after lower fix | pass with fixes |
| /automations | partly | yes (theater) | yes | yes | yes | partly | yes | no, until padding fixed | pass with fixes (must) |
| /managed-services | hero yes, lower no | yes | yes | yes | yes | yes | yes | yes | pass with fixes |
| /intelligence | no | partly | yes | yes | yes | n/a | no | no | pass with fixes (must) |
| /about | yes | yes | yes | yes | yes | yes | yes | yes | pass with fixes |
| /work | yes | yes (real captures) | partly (1,077 words) | yes | yes | yes | yes | yes | pass with fixes |
| /work/the-relaunch (concept) | partly | partly | yes | partly | yes | n/a | yes | not yet | pass with fixes |
| /work/signpro | yes | yes | yes | yes | yes | yes | yes | yes | pass |
| /start | yes | yes | yes | yes | yes | yes | yes | yes | pass |

### Evidence, one line each

**/build**
1. **Hero:** GitHub PR → Vercel preview → Varnaby portal on desktop and phone, opening on "All checks have passed" (`frames/sheet-build-1440.png`). It ends merged and live (`frames/build-1440-t5000.png`).
2. **Lower page:** the tab bench has an empty right half (`shots/build-1440-s1.png`). "One system, seen from three sides" is still a plain text column (`shots/build-1440-s2.png`).
3. **Size:** 5.5 / 7.1 / 7.7 screens at 1440 / 390 / 320.
4. **Leftover from the rename:** the phone mock still shows a "B" app mark beside "V Varnaby" on desktop (`ShipScene.tsx:208`).

**/grow**
1. **Hero:** Looker Studio report, Google Ads search terms and a HubSpot contact. A wasted term is excluded, budget moves and a lead is booked (`frames/grow-1440-t8000.png`).
2. **Beats:** 550–700ms each, so the point lands at about 1.3–1.9 s after the film starts.
3. **On a phone:** only the Looker window is in the first screen, so the change a visitor sees is the "Dec 8" bar filling. The excluded term happens one screen down.
4. **Lower page:** the same template as Build (`shots/grow-1440-s1.png`, `-s2.png`).

**/automations**
1. **Hero:** the founder-approved homepage theater, now opening on the first flow.
2. **Index:** light and scannable; filter chips are 44px; 8.0 / 8.4 phone screens.
3. **Padding bug:** rows are unpadded (`shots/automations-1440-s2.png`, `shots/automations-390-s3.png`).
4. **Layout shift on a phone:** the "Order to books" title and pause button insert after hydration and push the Shopify window down by about 28px (`frames/sheet-automations-390.png`, frames 3→4).
5. **Run log:** at load it mixes the previous flow's entries ("Missed call · texted back", Google Calendar, Twilio) with Order #1042.

**/managed-services**
1. **Hero:** Sentry spike → Vercel rollback → n8n retries; the story is intact.
2. **Lower page:** a proper full-width index with sticky group headings; the "Available now" pills are gone (`shots/managed-services-1440-s1.png`).
3. **Still a document:** 14 rows of dark text, no artefact. At 320 it measures 9.0 screens, exactly the ceiling.

**/intelligence**
1. **Round-7 asks delivered:** mono labels gone, starting points fill the well, lead cut to 27 words, chips ≥44px.
2. **Still generic:** a dark chat shell with a white-dot avatar and navy user bubbles.
3. **Second turn defective:** it repeats the first turn verbatim (`frames/intel-390-d-8s.png`).

**/about**
1. **Hero:** the real Wordmark component plus a palette named as the guidelines name it: Obsidian #08090A, Ivory, Graphite, Silver, Cobalt (`frames/about-1440-tab-Studio.png`).
2. **Copy:** "One company, three crafts" replaces "Three companies".
3. **Lower page:** "Built for companies with momentum" is still a 2x2 text list (`shots/about-1440-s2.png`).

**/work**
1. **Catalog:** the window now has no 01–09 numbers, and the right pane shows real captures.
2. **Lower page:** entries carry honest labels.
3. **"This website" card:** still has no image (`shots/work-1440-s4.png`).
4. **Breadcrumb:** "Home / Work" above the H1, unlike the pillars.
5. **Length:** 1,077 words at 1440.

**/work/the-relaunch (concept)**
1. **Rebuild:** done properly (`shots/work_the-relaunch-1440-s0.png`).
2. **"plan.example" window:** a 2x2 grid of text cards in a browser frame, a document dressed as a product.
3. **Approach bench:** one sentence per tab.
4. **Disclosure:** made four times (H1 "An engagement concept.", the pill, "What this is", and the right-hand note) (`shots/work_the-relaunch-1440-s1.png`).

**/work/signpro**
1. **Content:** a 10-screen walkthrough of real captures, a verification bench, an architecture table and an honest "Not verified" list (`shots/work_signpro-1440-s0..s3.png`).
2. **Hero text:** the H1 runs to three lines and the lead to 52 words.

**/start**
1. **Behavior:** identical to :4000 (details in §5).
2. **Labels:** now sentence case.
3. **Success list:** wraps correctly at 390 (`frames/start-new-390-12-outcome.png`).
4. **Continue:** within the first screen at 1440 (`frames/start-new-1440-00-step1.png`).

### Remaining pages (first screens at 1440/390/320, full page at 390, recording)

| Page | Verdict | Note |
|---|---|---|
| /automate | pass with fixes | Zendesk + agent + Slack now opens complete ("Waiting for approval", full Slack request) (`frames/sheet-automate-1440.png`). 7.3 phone screens (8.0 at 320). Lower page is the pillar template. |
| /architect | pass with fixes | Light planner; the status-dot pill is gone. "labelled" (UK spelling) in "Or describe it". 6.2 / 6.8 phone screens. |
| /capabilities | pass with fixes | Sorrelby Figma → site → HubSpot → Looker sequence. No numbering. Bench lower page. 4.8 phone screens. |
| /approach | pass with fixes | Linear + FigJam hero. The Linear stepper still shows padded mono "02…07" (`shots/approach-1440-s0.png`). Holds are 1.3 s × 6. The principles section is a plain text stack. |
| /work/this-website, /agntei, /biluxr, /reivesti | pass with fixes | Good walkthroughs of real captures. Phone hero leads run to 7–8 lines, pushing the capture under the first screen (`frames/strip-work-slugs-390.png`). |
| /work/the-growth-engine, /the-operating-layer, /the-product-surface | pass with fixes | Same as the-relaunch. The Operating Layer claims "routing … in seconds" and "handle multiples of the volume". |

## 3. The six extra lines (§K)

- **Dimensionality: yes in the heroes, no below them.**
  - Heroes layer real windows: a phone over a desktop portal, Slack over an agent panel over Zendesk. They use one frame shadow and tinted product chrome.
  - Lower sections are flat paper cards and dark text rows.
- **Product identity: yes, except /intelligence and the concept pages.**
  - Strong: GitHub, Vercel, Looker Studio, Google Ads, HubSpot, Zendesk, Slack, Sentry, n8n, Figma, Linear, and the real captures of the company's own products.
  - Weak: /intelligence is a generic dark chat; the concept "plan.example" window is a text grid.
- **Premium motion: partly.**
  - What works:
    - Films open on finished frames and play once.
    - Build, Automate and Grow beats are 550–1,100ms.
    - Reduced motion lands on the final state (`frames/sheet-reduced-390.png`).
  - What doesn't:
    - Approach (1.3 s × 6), Work (1.4 s × 4) and About (1.5 s × 2) still hold far longer than the 140–400ms state changes the system asks for.
    - /automations shifts its layout on hydration.
- **Art-directed lower sections: no (partly).** Interactive tab benches replaced the numbered tiles, but:
  - each bench is two sentences in a large card;
  - the same template repeats across eight page types;
  - "One system, seen from three sides", "Built for companies with momentum" and the Approach principles are plain text.
- **Compact readable phone: yes.**
  - 3.6–8.5 screens at 390 and at most 9.0 at 320.
  - Body text 15–16px, no reader text under 12px, no horizontal overflow at 320–430.
  - Tap targets are ≥44px apart from the Send button (40px) and inline text links.
- **No unapproved commercial commitments: yes.**
  - Durations are removed from every concept, in both content and JSON-LD.
  - Managed services says "Terms, response times and price are set in your agreement."
  - The Grow and Build FAQs make no time promises.
  - Residuals, all `should`:
    - "alerts reach the on-call engineer" (managed services);
    - "routing … in seconds" and "handle multiples of the volume" (The Operating Layer concept);
    - "Monitored, maintained, improved every month" in the shared header mega-menu (out of this family's scope).
- **Grow's "weekly growth review" question:** the demo shows a Looker Studio report titled "Gorsewell Heating & Air / Growth review · Dec 8 to 14", and the caption calls it "A heating and air company's week". It reads as the client's own report in the client's own tool, not as a cadence we promise. The source comment in `week.module.css` ("the weekly report") is not public copy. Acceptable.

## 4. Previous `must` items

| # | Round-7 must | Status | Evidence |
|---|---|---|---|
| 1 | Remove timelines from /work/[slug] | **Fixed** | `duration` removed from all four concepts in `src/content/work.ts`. "weekly cadence", "in hours, not weeks" and "weekly increments" rewritten. No weeks or months in rendered text or JSON-LD for any slug (`data/text-work_*.txt`, `data/new-work_*.html`). |
| 2 | Rebuild /work/[slug] in the family system | **Fixed** | No stamp, numeral, "CASE FILE" or mono. H1 58px. No "+14%". 4.9–7.9 phone screens (`shots/work_the-relaunch-1440-s0.png`, `work_signpro-1440-s0.png`). Concept pages are thin (see §5). |
| 3 | /about: real logo asset; Obsidian #08090A with guideline names | **Fixed** | `<Wordmark>` from `@/components/brand/BrandMark` (rendered as the Ascervon SVG, 152px). Swatches read Obsidian #08090A, Ivory #F4F5F7, Graphite #1B1C20, Silver #C7CEDB, Cobalt #5B7CFF, matching brand/GUIDELINES.md (`frames/about-1440-tab-Studio.png`). |
| 4 | /managed-services grid; no "Available now" pills; 320 under 9 screens | **Fixed** (320 at the limit) | Full-width three-group index. "By arrangement" appears as plain text on one row. 9.0 screens at 320 (`shots/managed-services-1440-s1.png`). |
| 5 | /automations: compact light index; no icon chains, dots or labels; no text <12px; 44px chips; <9 phone screens; theater not opening blank | **Partly fixed** | All the listed items are done: 8.0 / 8.4 screens, chips 44px, no visible text <12px at 390, theater opens on Shopify #1042. **New defect:** index rows have no inner padding (computed `padding: 0px` on `.d3saQa_grid`; rows start at x=144, the panel's own edge). "Watch it run" touches the panel's right edge (`shots/automations-1440-s2.png`, `-390-s3.png`). A layout shift follows on hydration. |
| 6 | Hero films: complete first frame, point within 1–2 s, cut long holds | **Partly fixed** | Build opens on "All checks have passed" and Automate on a full approval request (fixed). Grow and Managed open on a complete "before" frame. Holds were shortened (Approach 2.3→1.3 s, Work 2.6→1.4 s, About 2.8→1.5 s) but remain over a second per beat, not 140–400ms. |
| 7 | /intelligence: drop mono labels, fill the well, one disclosure, 44px chips, shorter lead | **Fixed as specified** | All five done (`shots/intelligence-1440-s0.png`). New issue: the second-turn repetition (§5). |
| 8 | Lower sections art-directed; no process tiles or numbering; at least one staged artefact with interaction per page | **Partly fixed** | Numbering, roman numerals and process tiles are gone. Benches with tabs, a quote selector and a searchable FAQ were added. No page has a staged artefact comparable to the SEO page's "Check your own site". The bench is the same text card everywhere, and the pillar lower pages remain one template (`shots/build-1440-s1.png` vs `shots/grow-1440-s1.png`). |

Round-7 `should` items now resolved:
- the commitment phrases ("named team", "within minutes", "proven system", "Three companies");
- /work numbering and catalog link heights;
- Build clipping of "5 of 5" and the Pickup column;
- the `.vercel.app` host, now `.example`;
- intake labels, the success row and the Continue position.

Still open:
- distinct pillar compositions (round-7 should 11);
- phone hiding the "How we build it" column (round-7 should 14). The bench now shows it on every width, so this one is resolved.

## 5. Send-backs, ranked

1. **must: /automations index padding.**
   - The row list renders with zero horizontal padding (`.d3saQa_grid` computes `padding: 0px`; the rule in `src/components/flows/library.module.css` is being overridden or not applied).
   - Restore the 24px inset so row text aligns with the filter block above it and the "Watch it run" pill clears the panel's right edge, at 1440 and on phones.
   - While here:
     - Reserve the theater title and pause button in the server render, so nothing shifts on hydration (`frames/sheet-automations-390.png`).
     - Start the run log empty, or with the current flow's entries only.
2. **must: art-direct the pillar lower pages, and make them different from each other (§K, §1 identical compositions).**
   - Build, Grow and Automate run the same five blocks with swapped words: bench, "One system, seen from three sides", buyer quotes, FAQ, Keep reading.
   - Replace each pillar's bench with one staged artefact from its own hero product that responds to the tab:
     - **Build:** each capability shows the matching Varnaby portal surface.
     - **Grow:** each channel re-filters the Looker report.
     - **Automate:** each capability shows the agent run at that step.
   - Turn "One system, seen from three sides" into something other than two text rows.
   - Apply the same idea to About's "Built for companies with momentum" and Approach's principles, which are still plain text stacks.
3. **must: /intelligence second turn.**
   - After the visitor answers the first question, the consultant adds "Understood — a field services business" and then repeats the identical recommendation, the identical question ("Which tools does the team use… A CRM, spreadsheets, a helpdesk, accounting software?") and a "You mentioned 'manual'" card, even when the message did not say "manual" (`frames/intel-390-d-8s.png`).
   - A visitor reads this as a broken bot. Acknowledge the new information (lead follow-up → speed to lead, missed-call text-back), never repeat a question already shown, and drop the keyword-echo prefix.
4. **should:** /build phone mock shows a "B" app mark (left over from "Brakemoor") next to the "V Varnaby" desktop portal (`ShipScene.tsx:208`). Change it to "V".
5. **should: concept pages.**
   - State the concept nature once (the H1 "An engagement concept." already does). Drop the "What this is" section and its duplicate note.
   - Replace the plan.example text grid with something that looks like a planning product, or present it editorially without browser chrome.
   - Remove "in seconds" and "multiples of the volume" from The Operating Layer.
6. **should: motion holds.** Approach (6 × 1.3 s), Work catalog (4 × 1.4 s), About (2 × 1.5 s) and Capabilities still hold over a second per beat. Bring changes under about 400ms, and let the visitor step.
7. **should: copy residue.**
   - "labelled" → "labeled" (/architect).
   - "alerts reach the on-call engineer" → "alerts reach whoever your agreement names" (/managed-services).
   - The em-dash habit in leads (Capabilities, Approach, Relaunch, About caption).
   - The shared header mega-menu's "improved every month" is a cadence promise; flag it to the header owner.
8. **should: hero text on work slugs.** On phones the three-line H1 plus a 50–70-word lead puts the capture below the first screen. Cut leads to 24 words or fewer (system rule) (`frames/strip-work-slugs-390.png`).
9. **should: consistency.**
   - A breadcrumb sits above the H1 on /work, /managed-services, /automations, /intelligence, /architect and the work slugs, while a plain label sits there on the pillars, /about, /approach, /capabilities and /start. Choose one.
   - The Approach Linear stepper still shows padded mono "02–07".
10. **should: /work.**
    - Give "This website" a real capture: the site's own pages or the checks screen already used on its slug page.
    - Trim to 700 words or fewer at 1440 (now 1,077).
11. **should: SEO.**
    - The pillar H1s dropped the pillar word ("Build. Software that…" → "Software that…"). It now sits only in the label above the H1. Consider restoring it inside the H1 (for example as a visually small span).
    - /about, /approach, /capabilities and /start have no canonical (true on :4000 as well). Add canonicals.
    - Everything else matches :4000:
      - titles (managed now "programs");
      - metas (managed dropped "how often", correctly);
      - FAQPage, Service and BreadcrumbList JSON-LD;
      - sitemap (215 = 215 URLs);
      - internal links: only "/" breadcrumb links are gone, and /answers and /architect were gained.
12. **should: /intelligence look.** The dark chat with a white-dot avatar is the least designed surface in the family. Give it the material of the other demos (a light consultant panel, or a recommendation card that looks like a real proposal), and make Send 44px.

## 6. What is strong and should be kept

- **Multi-window product heroes**, each specific to its page:
  - Build: GitHub → Vercel → portal.
  - Grow: Looker, Google Ads and HubSpot.
  - Automate: Zendesk, agent and Slack.
  - Managed: Sentry, Vercel and n8n.
  - Capabilities: Figma → site → HubSpot → Looker.
  - Approach: Linear and FigJam.
  - About: Figma, Notion and GitHub, with the real seo.spec.ts.
- **US data throughout:** Columbus → Atlanta lanes, Raleigh heat pumps, an Austin landscaper, Denver clinics.
- **New names check out.** Web searches for "Varnaby Freight", "Gorsewell Heating" and "Carrowfield Paper" found no matching business; the only near-misses were a UK rail operator (Varamis) and UK/Irish place names. Each name appears in one source file only.
- **/work/signpro as the case-study pattern:** a walkthrough of real captures (all from `public/work/*`, unchanged since the 12–14 Dec founder-approved commit), a verification bench, an architecture table and an explicit "Not verified" list. No concept is presented as a client engagement anywhere: concepts say "Concept · no client named" and "We would measure".
- **/start:** behavior identical to :4000 at 1440 and 390:
  - the same validation messages (empty objective, empty needs, contact fields, bad email);
  - focus moves to the first invalid contact field;
  - the draft persists across reload, and the step returns to 1 on both versions;
  - the same success copy, word for word;
  - the honeypot is present and hidden.

  The success list now wraps correctly at 390.
- **Reduced motion** lands every film on its final state.

## 7. Measurements

Screens are page height divided by viewport height (1440×900; phones ×844).
- **Words:** visible `<main>` text, with FAQ answers closed.
- **Small:** visible text nodes under 12px at 390. The 7 on /automations are 0px hidden timestamps.
- **Taps:** visible controls under 44px at 390. Most are inline text links and visually hidden labels.
- **Overflow:** horizontal overflow at 320, 375, 390, 430 or 1440.

| Page | 1440 | 390 | 320 | Words 1440/390 | H1 1440/390 | Max H2 | Small | Taps | Overflow |
|---|---|---|---|---|---|---|---|---|---|
| /build | 5.5 | 7.1 | 7.7 | 643/478 | 58/37 | 40 | 0 | 1 | none |
| /grow | 5.5 | 7.4 | 8.2 | 629/516 | 58/37 | 40 | 0 | 2 | none |
| /automations | 5.4 | 8.0 | 8.4 | 1172/1109 | 58/37 | 40 | 0 (7 hidden) | 6 | none |
| /managed-services | 6.0 | 8.2 | 9.0 | 780/729 | 58/37 | 40 | 0 | 1 | none |
| /intelligence | 3.0 | 4.5 | 4.9 | 243/239 | 58/37 | 40 | 0 | 3 (Send 40px) | none |
| /about | 3.7 | 5.2 | 5.7 | 407/367 | 58/37 | 40 | 0 | 0 | none |
| /work | 6.8 | 8.5 | 8.8 | 1077/632 | 58/37 | 40 | 0 | 1 | none |
| /work/the-relaunch | 3.2 | 4.9 | 5.2 | 239/239 | 58/37 | 40 | 0 | 2 | none |
| /work/signpro | 5.5 | 7.3 | 7.9 | 483/478 | 58/37 | 40 | 0 | 2 | none |
| /start | 2.6 | 3.6 | 3.8 | 85/68 | 58/37 | 55 (question) | 0 | 2 | none |
| /automate | 5.6 | 7.3 | 8.0 | 680/550 | 58/37 | 40 | 0 | 1 | none |
| /architect | 4.5 | 6.2 | 6.8 | 441/404 | 58/37 | 40 | 0 | 1 | none |
| /capabilities | 3.3 | 4.8 | 5.3 | 471/359 | 58/37 | 40 | 0 | 0 | none |
| /approach | 3.8 | 5.8 | 6.4 | 368/360 | 58/37 | 40 | 0 | 0 | none |
| /work/this-website | 4.9 | 6.8 | 7.7 | 472/472 | 58/37 | 40 | 0 | 2 | none |
| /work/agntei | 5.5 | 7.1 | 7.6 | 490/485 | 58/37 | 40 | 0 | 2 | none |
| /work/biluxr | 5.4 | 7.0 | | 434/429 | 58/37 | 40 | 0 | 2 | none |
| /work/reivesti | 5.2 | 6.7 | | 388/383 | 58/37 | 40 | 0 | 2 | none |
| /work/the-growth-engine | 3.2 | 4.9 | 5.2 | 236/236 | 58/37 | 40 | 0 | 2 | none |
| /work/the-operating-layer | 3.2 | 4.9 | | 245/245 | 58/37 | 40 | 0 | 2 | none |
| /work/the-product-surface | 3.2 | 5.0 | | 245/245 | 58/37 | 40 | 0 | 2 | none |
| Benchmark /services/seo | 5.6 | 6.8 | | 664/428 | 58/37 | 40 | 0 | 3 | none |
| Benchmark hospitality | 5.7 | 8.0 | | 651/568 | 60/37 | 72 | 1 | 0 | none |
| Original /work/signpro (:4000) | 10.6 | 14.3 | | 1083/1076 | 120/45 | | 25 | 10 | |
| Original /work/the-growth-engine | 8.3 | 9.4 | | 456/417 | 120/45 | | 34 | 10 | |

Round 7 for comparison:
- /automations: 9.1 / 10.4 / 12.1 screens, with 122 small nodes.
- /managed-services: 8.6 / 9.2 / 10.4 screens.
- /build: 7.8 / 8.6 / 9.3 screens.

## 8. Files that best support the verdict

1. `frames/build-1440-t5000.png`: the strongest hero, merged and live (keep).
2. `frames/sheet-automate-1440.png`: Automate now opens on a complete approval request.
3. `frames/about-1440-tab-Studio.png`: the real logo and Obsidian #08090A (must 3 fixed).
4. `shots/automations-1440-s2.png`: index rows with no inner padding; "Watch it run" on the panel edge (must 1).
5. `shots/automations-390-s3.png`: the same on a phone.
6. `frames/sheet-automations-390.png`: layout shift when the theater hydrates.
7. `shots/build-1440-s1.png`: the bench, two sentences in a large card with an empty right half (must 2).
8. `shots/grow-1440-s1.png`: the same template on Grow (must 2).
9. `frames/intel-390-d-8s.png`: the consultant repeating itself on the second turn (must 3).
10. `shots/work_the-relaunch-1440-s1.png`: rebuilt concept page, thin bench and repeated disclosure.
11. `shots/work_signpro-1440-s0.png`: the case-study pattern to keep.
12. `frames/start-new-390-12-outcome.png`: the intake success row fixed at 390.
