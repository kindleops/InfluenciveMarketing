# Re-review: services index and the seven engineering and AI service pages (round 8)

**Pages.** http://localhost:3703: `/services`, `/backend-development`, `/frontend-development`, `/web-app-development`, `/ai-automation`, `/ai-agent-development`, `/workflow-automation` and `/custom-ai-development`, all under `/services`. The build is the production build of worktree `agent-a73fbb076a02e131e`, branch `prop/services-build`, head c5a7043; `.next/COMMIT` matches.

**Compared against:**
- the founder-approved benchmarks on :3000 (`/`, `/services/seo`, `/industries/hospitality-luxury`);
- the originals on :4000.

**Governing:** PHASE-II-DIRECTIVE §J, §K, §L and §M (L and M win), VISUAL-SYSTEM "Depth, motion and ambition", and `briefs/propagate.md`.

All paths below are relative to `/tmp/claude-0/s/818727980211/scratchpad/review8/build/`. The machine load average was 12 to 33 during capture, so absolute timings are somewhat inflated.

## 1. Verdicts

| Page | Round 7 | Now |
|---|---|---|
| `/services` (index) | send back | **pass with fixes** |
| backend-development | pass with fixes | **pass with fixes** (one phone clip at 320) |
| frontend-development | pass with fixes | **pass with fixes** (the cabin renders) |
| web-app-development | pass with fixes | **pass** |
| ai-automation | pass with fixes | **pass with fixes** (one phone clip at 320) |
| ai-agent-development | pass with fixes | **pass with fixes** (28 px trace rows on phone) |
| workflow-automation | pass with fixes | **pass with fixes** ("Run succeeded" clipped on phones) |
| custom-ai-development | pass with fixes (weakest) | **pass** |
| **Family** | send back | **pass with fixes** |

### Index

**It is now a real demonstration, not a menu. It is not on the homepage's level.** The hero follows one wholesale roaster, Tidecombe Coffee of Portland, ME, through three acts. The data holds together across all three: the order lines sum to $380.00, the roast plan rises by exactly the bags added, and the emailed swap ("one Harbor for a second Guji") becomes Harbor ×3, Guji ×2, Decaf ×1.
- **Build:** a café's order in the wholesale portal, the roast plan and the orders-api log.
- **Automate:** an emailed reorder in Gmail, an agent run, and a Slack approval for an off-route Wednesday delivery.
- **Grow:** Search Console, Analytics and a HubSpot pipeline row taking a Bath bakery from applied to a portal account.

The 18-service pill grid and the triple listing are gone. The phone runs 6.0 screens at 390 (SEO is 6.76), and the demo is on the first phone screen.

Measured against the homepage's "Watch the work move" (`shots/home-1440-watch-a.png`: a real Stripe dashboard with browser bar, sidebar and a cursor acting in it), the index windows are all one generic card shell: icon, name, right-aligned meta. Search Console has none of Search Console's interface, the Slack message has no author or avatar, and Analytics is three bars. There is:
- no cursor and no hand acting;
- no dimensionality: flat cards in a paper tray (`shots/index-1440-s01.png`);
- no motion at all for the first 4 s. The Build act opens finished and does not play its own beats until the second loop, about 20 s in. Frame differencing shows zero change from 1.5 s to 5 s (`frames/sheet-idx1440-a.png`).

On phones, the payoff windows are cut:
- Automate ends on the agent's step list, with no Slack approval;
- Grow ends on Analytics bars, with no HubSpot pipeline or "Portal account opened" (`frames/sheet-idx-acts-phone.png`).

The phone story therefore loses exactly the "a person owns the fork" and "the next café finds it" moments.

Below the hero, the page is a three-column list of uneven length: 5, 4 and 9 rows. At 1440 that leaves a full screen whose left two-thirds is empty black (`shots/index-1440-s03.png`). This is the static document preview §K rejects.

It sits at the SEO benchmark's level in the hero, so it is "pass with fixes", not "send back". It is not a finished benchmark today.

### Back end

Strong, unchanged in substance. The first frame and the reduced-motion still are now the complete Retry act (`frames/sheet-first-a.png`). Phones from 375 to 430 fit every act. At 320 the Retry payoff, "Two sends, one order, one charge.", and the idempotency-keys row are still cut by the frame (`frames/act-backend-development-320-0.png`).

### Front end

The demo is still a convincing component explorer, budget check and WCAG audit, and the reduced-motion still is now complete. The 320 tabs are separated (`frames/fe320-tabs.png`). But the new ray-marched cabin "renders" read as an early-2000s game engine:
- untextured walls and cone trees;
- stripe banding;
- a tiled checker pattern in the snow and grass;
- grey haze (`cabins/all.png`).

Next to the hospitality hub's Blender renders (`cabins/cmp.png`: porch, lounge and dining, with real materials, light and depth of field) they are clearly cheaper. They now pretend to be photography and miss, which is worse than the honest flat art they replaced. They appear about 10 times on the page (`shots/frontend-development-1440-s02.png`).

### Web app

Every previous issue is fixed:
- "Merged into main" and the Ship tiles are visible from 320 to 430 (`frames/sheet-acts-320b.png`);
- the PR title is no longer an `<h3>`;
- the reduced-motion still is the merged state.

The remaining nit is at 320: the Preview browser window's right edge is clipped (URL "…/shipm"). Show it as it is.

### AI automation

Mostly fixed:
- the misplaced highlight box is gone;
- the Slack card and the QuickBooks bill both show in full at 390;
- the 320 tag rows truncate cleanly.

At 320 the Check act's verdict text ("…freight line the PO doesn't cover.") is cut at the frame bottom (`frames/sheet-aa-phone.png`). The whole-stage horizontal slide between acts remains (`shots/ai-automation-1440-s01.png` caught mid-slide, the left panel sheared off).

### Agent

The first frame is now the full eight-span trace with the reply, and the phone clipping is fixed (`frames/sheet-ad-wf-phone.png`). The tent is now "Brevlin 2P", which is clean (see §7). Two problems remain:
- On replay (clicking Trace), the pane rebuilds from "plan" alone with "Running…" and a void above a pinned detail card (`frames/ad/f038.png`).
- On phones the span rows are 28 px tap targets, which breaks the brief's 44 px rule.

### Workflow

Fixed:
- the node labels are complete at 1440 (`frames/first-workflow-automation-rm.png`);
- the picker is 2×2;
- the Executions end state at 1440 is full, with the failed-run detail card (`frames/sheet-wf-exec.png`).

Two problems remain on phones:
- "Run succeeded" is still cut by the frame at 320, 375, 390 and 430;
- the step rows and radios are 40 px tall.

### Custom AI

Every previous must is fixed:
- the H1 is 8 words on two lines;
- the frame ends at 880 px, above the fold;
- Ask opens with the answer and all four passages;
- Fine-tune shows 151, 188 and $0.40 at once;
- the phone shows all 4 passages (`frames/sheet-ca-phone.png`);
- "labeled" is now US spelling in the page and JSON-LD.

Leftovers (should):
- The Evaluate table leaves the lower half of the pane empty at 1440.
- The act slide leaves a sheared edge mid-transition (`frames/sheet-ca-1440.png`, f026).

## 2. The eight answers (§J.12)

| | Index | BE | FE | WA | AA | Agent | WF | Custom |
|---|---|---|---|---|---|---|---|---|
| 1 Art-directed | **No.** The hero is the SEO shell with real content; the lower page is a plain list. | Yes | Yes | Yes | Partly: SEO template below | Partly | Partly | Partly |
| 2 Real software | **Partly.** Recognizable marks, but every app is the same card shell, not its interface. | Yes | Yes, except the cabin imagery | Yes | Yes | Yes | Yes | Yes |
| 3 Proportionate | **No.** 5/4/9 columns leave an almost empty screen at 1440. | Yes | Yes | Yes | Yes | Yes when finished; void on replay | Yes | Mostly: Evaluate half empty |
| 4 Copy natural | **Yes.** Short, specific, one idea per line. | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| 5 Phone exceptional | **No.** The payoff windows are dropped on phones. | No at 320 (payoff cut) | Yes | Yes | No at 320 (verdict cut) | No (28 px rows) | No (footer cut, 40 px rows) | Yes |
| 6 Motion immediate | **No.** Complete first frame, but nothing moves for 4 s and Build only plays on loop two. | Yes | Yes | Yes | Yes | Yes on first load; slow on replay | Yes | Yes |
| 7 Expertise | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| 8 Globally respected site | **Not yet** | After the 320 fix | No, until the renders are replaced | **Yes** | After the fix | After the fix | After the fix | **Yes** |

## 3. The six extra lines (re-review addendum)

- **Dimensionality: No.** Every frame is a flat paper tray with flat cards and one soft shadow (`shots/index-1440-s01.png`). There is no perspective, staging or layered glass anywhere in the family. The homepage's dark glass and browser-framed windows are not carried over. The FE renders try to add depth and look cheap.
- **Product identity: Yes on the seven detail pages; partly on the index.** The trace viewer, n8n-style canvas, RAG with access rules, AP inbox to QuickBooks, Storybook-like explorer, PR to deploy, and idempotency, outage and migration acts are each distinct and recognizable. The index's nine windows share one card template.
- **Premium motion: Partly.** Beats land in under a second, with staggered rows and bars that animate to value. Two things fall short:
  - act changes are still a whole-stage horizontal slide that shears panels (`shots/ai-automation-1440-s01.png`, `frames/sheet-ca-1440.png` f026), not crossfades or shared-element moves;
  - the index opens with 4 s of stillness.
- **Art-directed lower sections: No.** The detail pages carry the founder-approved SEO lower template, plus one live second section each (capacity model, Drag the edge, handover repo, the AI calculators and limits), and that template is acceptable. The index's lower section is a static list with a two-thirds-empty screen (`shots/index-1440-s03.png`).
- **Compact, readable phone: Yes.** 6.0 to 6.6 screens at 390, all at or below SEO's 6.76. No text under 12 px, and no horizontal overflow from 320 to 430 on any page. The residual clips are listed under must 3.
- **Commercial commitments: Yes, none found in page content.**
  - "Weekly budget pacing built in" and "Each month builds on the last" are gone from the index.
  - The "weekly reviews of working software" string in `src/content/commercial/engineering/services.ts:704` is not rendered.
  - No %, no Nx, no banned phrases.
  - The only hit is the shared header's mega-menu line "Monitored, maintained, improved every month" (Managed services). It is outside this family; flag it to the coordinator.

## 4. Previous `must` items

### Round 7, build A (engineering and index)

| # | Item | Status | Evidence |
|---|---|---|---|
| A1 | Index hero becomes a demonstration; list services once; no phone pill grid; demo on the first phone screen; about 6.5 phone screens | **Fixed** (core). But not homepage-level; see the new musts. | `frames/sheet-idx1440-a/b.png`, `shots/index-390-s01.png`; 6.03 screens at 390 |
| A2 | Phone frame fits each act's end state (BE Retry, WA PR, FE audit, WA Ship) | **Partly.** WA and FE fixed at 320 to 430; BE fixed at 375 to 430, but at 320 "Two sends, one order, one charge." is still cut. | `frames/sheet-acts-320a.png`, `frames/sheet-acts-320b.png`, `vclip.log` |
| A3 | First frame and reduced-motion still are the completed act | **Fixed** (BE, FE, and the index too) | `frames/sheet-first-a.png` |
| A4 | Remove "weekly budget pacing built in"; soften "Each month builds…" | **Fixed** | `text/index.txt` (absent) |
| A5 | FE at 320: separate the demo tabs | **Fixed** (tight but clear) | `frames/fe320-tabs.png` |

### Round 7, build B (AI)

| # | Item | Status | Evidence |
|---|---|---|---|
| B1 | Agent and custom: complete first frame, no placeholders | **Fixed** on first load for both. **Partly** for the agent: replay still rebuilds from an empty pane. | `frames/sheet-first-b.png`, `frames/sheet-ad-1440.png` (f036 to f040), `frames/sheet-ca-1440.png` |
| B2 | Custom H1 ≤8 words, two lines, demo above the fold | **Fixed** (8 words, 2 lines, frame 332 to 880) | `fold.js` output in §8 |
| B3 | AA phone: highlight boxes, clipped Slack card, 320 tag rows | **Fixed**, except a new clip at 320 in Check (the verdict's last line) | `frames/sheet-aa-phone.png` |
| B4 | Agent phone: clipped detail and hand-off text | **Fixed** | `frames/sheet-ad-wf-phone.png` |
| B5 | Custom phone "4 passages" showing 3 | **Fixed** | `frames/sheet-ca-phone.png` |
| B6 | Workflow truncated node labels | **Fixed** | `frames/first-workflow-automation-rm.png` |
| B7 | Rename "Talus 2P tent" | **Fixed** ("Brevlin 2P tent", web-search clean) | §7 |
| B8 | "labelled" → "labeled" | **Fixed** in custom AI's content and JSON-LD. The shared header still says "labelled honestly" (Work menu), which is out of scope. | `text/*.txt` |

## 5. Failure patterns (§J.1 and §K)

| Pattern | Found? | Where |
|---|---|---|
| Bluish-grey interfaces | No | Warm paper throughout; the agent trace pane is now warm too. |
| Neon | No | Status colors carry labels; no glows observed. |
| Oversized elements | No | H1 is 58/37/32 px at 1440/390/320 on every page, matching SEO. |
| Three-dot chrome | No | |
| Repetitive dashboards | Mild | One film shell across 8 pages plus SEO. Each one's contents are distinct. |
| Technical jargon | No | It belongs to each page's audience. |
| Numeric identifiers | Mild | SM-2207, INV-3381, run 4417, account 1088 on the index. Plausible inside the product. |
| Section numbering / shimmer | No | |
| Repeated status pills | Mild | The index Grow pipeline: four pills (Applied, Samples sent, Tasting booked, Portal account). |
| Captions | No | |
| Process tiles | **Yes (index)** | The lower list is three stacks of tiles (`shots/index-1440-s02.png`). |
| Identical compositions | Partly | The detail pages share the SEO lower template, which is approved. |
| Inconsistent proportion | Mild | The hero frame starts at 276, 304 or 332 px depending on the lead's length. |
| Slow animations | Index | 4 s of stillness on first view. |
| Long phone pages | No | |
| **§K flat minimalism** | **Yes (index lower, family frames)** | Flat trays without depth. The index lower section is a plain list on black. |
| Low-contrast waiting text | **Yes** | Index Build: the queued log lines measure about 2.2:1 for about 2 s. The Slack message before approval measures about 3.0:1 (pixel-measured in `frames/idx1440/f038.png` and `f014.png`). The brief requires ≥4.5:1 for waiting and queued text. axe passes at the end states. |

## 6. Send-backs, ranked

### must

1. **Index: art-direct the lower section and fix its balance.**
   - The 5/4/9 columns leave a nearly empty 1440 screen (`shots/index-1440-s03.png`). Balance the groups, for example by splitting Grow into Search and Demand, or by a grid that flows.
   - Give the section one living detail tied to the hero. For example, hovering or tapping a service lights the window in the roaster's system that it built, or each group carries a small staged window from its act.
   - Today it is the static document preview §K names.
2. **Index hero: raise it toward the homepage's "Watch the work move".**
   - Draw at least the key apps as their interfaces, not one card template: Search Console's performance card and query table, Slack's message with author and avatar, HubSpot's deal record.
   - Let the Build act play its beats on the first pass, so something moves within 1 to 2 s instead of 4 s of stillness.
   - Give the frame some depth (layered windows, a light source, or a camera move between acts). Today everything sits flat in a paper tray.
3. **Phone fit, the last clips** (measured with `vclip.js`, `vclip.log`).
   - **Index:** keep each act's payoff on phones. Show the Slack approval in Automate and the HubSpot "Portal account 1088 opened" in Grow, even if the step list or the Analytics card is shortened (`frames/sheet-idx-acts-phone.png`).
   - **Back end, 320:** the Retry payoff "Two sends, one order, one charge." is cut.
   - **AI automation, 320:** the Check verdict's last line is cut.
   - **Workflow, 320 to 430:** "Run succeeded · 5 steps · 2.6 s" is cut.
4. **Front end: replace the cabin images.** The ray-marched SDF cabins (`cabins/all.png`) read as a low-poly game: untextured walls, cone trees, checker banding, haze. Use Blender renders at the hospitality standard (`cabins/cmp.png`), with real wood, glass, warm interior light, ground cover and depth of field. Use at most four, used consistently. This was a should in round 7; it is a must now that the images try to be photographic and miss.
5. **Tap targets and waiting-text contrast**, both hard rules in the brief.
   - Agent trace span rows are 342×28 on phones; workflow step rows and radios are 40 px. Make them 44 px.
   - Bring the index's queued log lines (about 2.2:1) and the pending Slack message (about 3.0:1) to ≥4.5:1. Show "not yet" with weight or an icon, not by fading the text.

### should

6. **Act transitions, family-wide:** replace the whole-stage horizontal slide with a crossfade or shared-element move. Today it shears panels mid-move (AA, custom).
7. **Agent:** on replay, keep the finished trace visible and highlight spans in sequence, rather than rebuilding from an empty pane with "Running…".
8. **Custom Evaluate (1440):** fill or shrink the empty lower half of the pane.
9. **WA, 320:** the Preview browser window is clipped on the right.
10. **Index Grow:** the Search Console chart and the pipeline card each carry 60 to 80 px of dead paper. The pipeline's four pastel pills read as status badges.
11. **"Tidecombe Coffee" (Portland, ME, wholesale roaster):** web-search finds no match, but Time & Tide Coffee is a real wholesale roaster in Biddeford, ME, about 20 miles away. Same sector, same state, shared "Tide". Low risk; consider a name without "Tide".
12. **Out of family, for the coordinator:** the shared header's "Monitored, maintained, improved every month" and "labelled honestly".
13. **Name reuse:** "Priya S." (workflow executions) and "Priya N." (WA, homepage).

## 7. Truthfulness

- **Invented names, web-searched today** (US search):
  - "Tidecombe Coffee": no match; nearest are Time & Tide Coffee (Biddeford, ME) and Tidal Coffee (Monterey). See should 11.
  - "Larch Street Café": no match; nearest are Larch Brunch (Leavenworth, WA) and Larchmont cafés.
  - "Brevlin 2P tent": no match.
- **Figures** are working data inside a fictional client's screens. None is presented as our result.
- **Banned phrases, %, Nx, guarantees, cadence or timeline promises:** none in the eight pages' content (full rendered HTML in `text/`).
- **Disclosures:** none beyond the BE capacity model's one line.

## 8. Measurements

| | Index | BE | FE | WA | AA | Agent | WF | Custom | SEO |
|---|---|---|---|---|---|---|---|---|---|
| Screens 1440 | 3.86 | 5.35 | 5.42 | 5.44 | 5.49 | 5.48 | 5.27 | 5.33 | 5.60 |
| Screens 390 | **6.03** | 6.39 | 6.53 | 6.50 | 6.63 | 6.56 | 6.50 | 6.60 | 6.76 |
| Screens 320 / 375 / 430 | 6.56 / 6.30 / 5.95 | 7.22 / 6.73 / 6.47 | 7.13 / 6.85 / 6.54 | 7.16 / 6.77 / 6.33 | 7.29 / 6.95 / 6.68 | 7.23 / 6.90 / 6.44 | 7.22 / 6.82 / 6.42 | 7.42 / 7.00 / 6.61 | |
| Words in main (1440 / 390) | 458 / 381 | 604 / 357 | 631 / 326 | 588 / 367 | 663 / 387 | 638 / 356 | 656 / 389 | 609 / 398 | |
| H1 words / lines at 1440 | 6 / 2 | 7 / 2 | 6 / 2 | 8 / 2 | 8 / 2 | 8 / 2 | 8 / 2 | 8 / 2 | 8 / 2 |
| H1 px at 1440 / 390 / 320 | 58 / 37.3 / 32 (all pages) | | | | | | | | 58 / 37.3 |
| Demo frame at 1440 (px) | 304 to 852 | 276 to 824 | 304 to 852 | 304 to 852 | 276 to 824 | 276 to 824 | 304 to 852 | 332 to 880 | 304 to 852 |
| Phone frame height (px) | 660 | 560 | 580 | 570 | 580 | 560 | 520 | 560 | |
| Clips at 320 to 430 | payoff windows dropped | 320 Retry | none | none | 320 Check | none | all widths: footer | none | |
| Horizontal overflow 320 to 430 | none on any page | | | | | | | | |
| Text under 12 px | none on any page | | | | | | | | |
| Controls under 44 px (390) | none | none | none | none | none | 8 span rows (28 px) | 5 rows and 2 radios (40 px) | none | |
| axe at 1440 and 390 (end state) | none | none | moderate: aside landmark (1440) | none | none | none | none | none | |
| Original page at 390 | 30.8 screens | | | | | | | | |

## 9. Best supporting files

1. `frames/sheet-idx1440-a.png`: the index film. Complete first frame, about 4 s still, then Automate.
2. `frames/idx1440/f020.png`: the Automate end state at 1440, the strongest index frame.
3. `shots/home-1440-watch-a.png`: the homepage standard the index falls short of.
4. `shots/index-1440-s03.png`: the lower list leaving a two-thirds-empty screen.
5. `frames/sheet-idx-acts-phone.png`: phone acts missing Slack approval and HubSpot payoff.
6. `cabins/cmp.png`: hospitality renders next to an FE cabin.
7. `cabins/all.png`: all four cabin renders at full size.
8. `frames/sheet-first-a.png` and `frames/sheet-first-b.png`: first frames and reduced-motion stills, all complete.
9. `frames/sheet-acts-320a.png`: BE Retry payoff cut at 320; FE tabs and audit fixed.
10. `frames/sheet-aa-phone.png`: AA phone fixed at 390; the Check line cut at 320.
11. `frames/sheet-ca-phone.png`: custom phone, 4 passages and fine-tune.
12. `frames/ad/f038.png`: agent replay rebuilding from an empty pane.

Scripts are in this folder: `capture.js`, `rec.js`, `vclip.js`, `first.js`, `fold.js`, `axe.js`, `contrast.js`, `bench.js`, `orig.js`, `wfexec.js`, `sheet.py`. Recordings are in `vid/`. Metrics are in `meta.jsonl`, `vclip.log` and `axe.log`.
