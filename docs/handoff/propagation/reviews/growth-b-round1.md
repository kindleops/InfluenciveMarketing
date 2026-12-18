# Independent creative review: growth-b family (round 7)

Pages: `/services/web-design`, `/services/social-media`, `/services/branding`,
`/services/content-marketing`, `/services/marketing-automation`, served at http://localhost:3705.
These were compared with the originals at :4000, the approved benchmarks at :3000 (`/services/seo`,
`/`, `/industries/hospitality-luxury`) and Labs at :4100. Builder worktree:
`.claude/worktrees/agent-aacd178700c533c5b` (HEAD 4e8a7bc). I read source only to find the cause of
things I had already seen on screen.

All files are in `/tmp/claude-0/s/818727980211/scratchpad/review7/growth-b/`:
- `shots/`: screenshots by screen, full page, no-JS, reduced motion and zooms
- `frames/`: frames for each act and each interaction
- `vid/`: webm recordings
- `sheets/`: contact sheets
- `contrast.txt`

Timing note: the machine was heavily loaded. Each Playwright screenshot took about 3 s, so the
"t…" frame names are only an order, not true times. For the act timing I used a clean recording
(`vid/web-1440c.webm`) and checked it against the timing constants in `kit/Workspace.tsx`.

---

## 1. Verdict per page

| Page | Verdict |
|---|---|
| web-design | **pass with fixes** |
| social-media | **send back** (one `must`: the phone Compose act is broken) |
| branding | **pass with fixes** (one `must`: clipping at 320) |
| content-marketing | **send back** (two `must`s: the H1 pushes the product below the fold at 1440; clipping on the phone) |
| marketing-automation | **pass with fixes** (one `must`: the H1 pushes the product below the fold at 1440) |

**Why, overall:** this family does what the founder asked in L/M far better than the originals.

- **Real products.** Each page has a light, believable product for its discipline:
  - web-design: a Figma-style canvas, with layers, Design/Prototype/Code, multiplayer cursors and a component selection; then breakpoints; then a CMS publish with Core Web Vitals.
  - social-media: a Later/Sprout-style calendar where a draft is dragged into the best-time slot; a composer with a native TikTok/Instagram preview; then a unified inbox with a Zendesk hand-off and a customer side panel.
  - branding: a brand-guidelines site (mark, type specimen, palette with contrast ratios) and its applications.
  - content-marketing: an editorial board, a sourced draft with an expert's suggested edit, then distribution with HubSpot attribution.
  - marketing-automation: a HubSpot workflow with branching and enrollment history, lead scoring with lifecycle stages, then a sequence with an AI draft a person approved and a booked meeting.
- **Several things at once, and no slop.** Several things happen at once (two cursors, history logging beside the canvas, a score climbing while the stage advances). There is no neon, glow, blur or fake three-dot chrome; I checked computed styles, see §6.
- **The lower half has substance.** Every page has its own interactive second section (tokens, series grid, audience messaging, interview to pieces, automation register with alert and fix).
- **Compact.** Pages are 5.4 to 5.7 screens on desktop and 6.6 to 6.9 on a 390 phone, the same as the SEO benchmark. The originals were 12 to 14 and 18 to 21.

**What keeps three pages from passing:**

- **Content and automation:** a four-line H1 at 1440 pushes the product into the lower half of the first screen.
- **Social:** the phone Compose act renders broken.
- **Branding and content:** visible clipping at 320.

**For the whole family:** all five pages, like the SEO benchmark, share one page frame and the same workspace chrome. The interiors are distinct; the composition around them is not.

---

## 2. The eight questions (§J.12)

Each answer is yes or no with the short evidence.

### web-design
1. Art-directed: **yes**. Quarrow, a walnut furniture maker, is a coherent invented business with drawn furniture, and the Figma canvas zooms to a component selection like a real working session.
2. Real software: **yes**. The layers panel, purple component diamonds, Price/Lead time toggles, spacing badge, ruler breakpoints and CMS publish with LCP/INP/CLS are what a practitioner sees daily (`frames/web-1440-t400.png`, `sheets/web-1440-tabs.png`).
3. Proportionate: **yes**. The H1 is 2 lines and the whole workspace fits in 1440x900 (`shots/web-1440-s00.png`).
4. Copy natural: **yes**. It is short and specific, and the "Not the right fit" lines are honest.
5. Phone exceptional: **no, barely**. It is compact (6.7 screens) and the acts are re-composed for the phone. But Theo's cursor is clipped at the panel edge in the Design act, and in the Live act the toast sits over body text cut mid-line (`sheets/demo390-web.png`).
6. Motion immediate: **yes**. The film starts in view and plays once with no loop. Beats are 0.7 to 1.1 s with a 1.5 s rest between acts, and the zoom is a real camera move.
7. Expertise without trying: **yes**.
8. Belongs on a respected company's site: **yes**.

### social-media
1. Art-directed: **yes**. Verdelle Plant Co. (Portland) runs through calendar, composer and inbox consistently.
2. Real software: **yes on desktop**. The calendar, composer with a native preview, and inbox with a customer side panel read as a real social suite (`frames/social-1440-t0.png`, `frames/social-1440-tab2-c.png`). The Instagram grid of flat vector plants in the lower section reads as clip art, not a shop's feed.
3. Proportionate: **yes**. The H1 is 2 lines and the workspace fits the first screen.
4. Copy natural: **yes**.
5. Phone exceptional: **no**. The Compose act is broken at 320 to 430: the rows have no left padding, a large pane is empty, the preview is reduced to a black sliver and the caption is missing (`sheets/demo390-social.png` middle, `frames/social-390-tab1-c.png`).
6. Motion immediate: **yes**. The drag into "11:30 AM · best time" lands within the first act.
7. Expertise without trying: **yes**.
8. Belongs on a respected company's site: **no**, until the phone Compose is fixed.

### branding
1. Art-directed: **yes**. Halvorn Mill has a warm, editorial material scheme: kraft bags, a hanging sign, a wholesale sack label and a web page.
2. Real software: **yes**. It reads as a real brand-guidelines site, with a construction note, clear space, versions, a type specimen and a palette with AA/AAA contrast pairs.
3. Proportionate: **mostly**. The H1 breaks to 3 lines at 1440 ("Then look like / it everywhere.") and the workspace just reaches the fold (`shots/brand-1440-s00.png`).
4. Copy natural: **yes**. "Positioning before pixels" with the Say/Avoid word lists is good.
5. Phone exceptional: **no**. At 320 the palette token labels are clipped ("color.flo", "color.lak"), the selected tab "Type & color" wraps to two lines, and the first contrast row is cut (`shots/brand-320-type-end.png`).
6. Motion immediate: **yes**.
7. Expertise without trying: **yes**.
8. Belongs on a respected company's site: **yes, with reservations about the mark** (see §4).

### content-marketing
1. Art-directed: **yes**. Marrowline, a freight-audit company, has a specific and credible editorial story: the interview, the sourced draft, the expert's correction "weeks, not days", then distribution.
2. Real software: **yes**. The Draft act with numbered sources and a resolved suggestion is especially good (`sheets/content-1440-tabs.png`).
3. Proportionate: **no**. The H1 is 4 lines at 1440 (58px) and the lede and CTA float with a gap. Only the top half of the product is in the first screen (`shots/content-1440-s00.png`).
4. Copy natural: **yes**.
5. Phone exceptional: **no**. At 320 the Draft act's "Ready to publish" checklist is cut mid-line by the panel's fixed height (`shots/content-320-draft-end.png`).
6. Motion immediate: **yes**.
7. Expertise without trying: **yes**.
8. Belongs on a respected company's site: **no**, until the hero is re-proportioned.

### marketing-automation
1. Art-directed: **yes**. Kestrova Solar (Phoenix, commercial roofs) is followed lead by lead.
2. Real software: **yes**. The HubSpot workflow nodes in orange, blue and purple, the enrollment history logging in step, the fit and engagement scoring, the lifecycle stages and the sequence that stops on reply would be recognized by a HubSpot admin (`sheets/auto-1440-tabs.png`).
3. Proportionate: **no**. The H1 is 4 lines at 1440, so the workflow is cut at the fold. The secondary link drops under the button and wastes a row (`shots/auto-1440-s00.png`).
4. Copy natural: **yes**.
5. Phone exceptional: **yes, marginally**. Acts are re-composed well (`sheets/demo390-auto.png`). The dimmed "No" branch text is about 2.4:1.
6. Motion immediate: **yes**.
7. Expertise without trying: **yes**.
8. Belongs on a respected company's site: **no**, until the hero is re-proportioned.

---

## 3. §J.1 failure patterns, one by one

| Pattern | Found? | Evidence |
|---|---|---|
| Repetitive bluish-gray app interfaces | No | Each product has its own palette: walnut and limestone; sage and magenta; rye and kiln; forest; HubSpot teal and orange. |
| Neon blue, green, yellow | No | The computed-style scan found no saturated glow shadows, blurs or text glows. The only radial is the shading on branding's signage disc, which is material. |
| Oversized headings or panels | **Yes** on content and automation (4-line H1 at 1440), **partly** on branding (3 lines) | `shots/content-1440-s00.png`, `shots/auto-1440-s00.png`, `shots/brand-1440-s00.png` |
| Fake three-dot browser windows | No | The browser chrome is back/forward plus an address pill. |
| Repetitive dashboards, flow diagrams, command centers | **Family level** | All five use the same dark workspace bar: "Ascervon \| client \| three tabs \| pause". It is the same as SEO. The interiors differ. |
| Excessive technical terminology | No | |
| Unnecessary numerical identifiers | No | |
| Decorative section numbering | No | |
| Artificial shimmer | No | |
| Repeated status indicators | Mild | Five green "Healthy" pills in a row in the automation register; it is a real register, so this is acceptable. |
| Excessive explanatory captions | No | There are no example or illustrative captions. The tab captions ("Components, not one-off pages") are short. |
| Repetitive process tiles | No | |
| Identical compositions across unrelated services | **Yes, family level** | Two-tone H1 left with the lede right; the same workspace chrome; the same lower stack of table, "Not the right fit", FAQ, Keep reading and CTA on all five. This is inherited from the approved SEO benchmark. |
| Inconsistent type, radii, spacing | No | Consistent within and across the pages. |
| Animations too slow | No | See §5. |
| Long mobile layouts | No | 6.6 to 6.9 screens at 390; SEO is 6.8. |

---

## 4. Send-backs, ranked

### `must`
1. **social-media, phone Compose act (320 to 430).**
   - **What renders:** the end state shows the Cover/Sound/Comments rows flush to the panel's left edge with no padding, and a tall empty pane. The TikTok/Instagram preview is reduced to a black bar at the bottom, and the caption and media row are missing. At 320, the "Scheduled · Thu 11:30 AM" button is rendered faded and unreadable.
   - **Fix:** re-compose the phone Compose act. Show the chips, the caption and a cropped native preview, then the schedule bar. Give the rows the panel's inset.
   - **Evidence:** `sheets/demo390-social.png`, `frames/social-390-tab1-c.png`, `sheets/320-tops.png` (column 2).
2. **content-marketing and marketing-automation, hero proportion at 1440.**
   - **What renders:** the H1 runs to 4 lines at 58px, so only the top half of the product shows at 1440x900. The SEO benchmark is 2 lines.
   - **Fix:** cut each headline to two lines at 1440. For example, move "Then make sure it gets read." and "Keep people on the judgment calls." into the lede, or widen the H1 column. Keep the CTA row aligned with the lede, as on web-design and SEO.
   - **Evidence:** `shots/content-1440-s00.png`, `shots/auto-1440-s00.png`.
3. **branding and content-marketing, clipping at 320.**
   - **Branding:** the palette token labels are clipped, the selected tab "Type & color" wraps, and the first contrast row ("Rye on Flour") is cut by the panel height.
   - **Content:** the Draft act's checklist is cut mid-line at the panel bottom.
   - **Fix:** size the panels to their content at 320, or drop items at that width, rather than clip them.
   - **Evidence:** `sheets/320-checks.png`, `sheets/320-tops.png`.
4. **Contrast in waiting and dimmed states (a hard rule in the builder brief).**
   - **Social Compose:** the unselected network chips "Pinterest" and "Facebook" are about 3.6:1.
   - **Automation:** the not-taken branch "Small business list / Monthly savings email" is about 3.75:1 and 2.4:1.
   - **Social Calendar:** the ghost of the dragged draft card is about 2:1 while it moves.
   - **Fix:** show "not selected" or "not taken" through the border, fill or icon, not by fading the text below 4.5:1.
   - **Evidence:** `contrast.txt`. My bg-detection gave some false positives; these figures are from elements sitting on white.

### `should`
5. **branding, the invented mark.** The idea is right and not clip art: a millstone's dress of lands and furrows. The execution is not yet crafted.
   - **What renders:** the procedurally drawn strokes cross into neighboring lands and stop at uneven lengths. Up close they read as a hatched starburst, and at 16px a blur.
   - **Mismatch:** the construction note says "Three circles", but the mark draws one ring and an eye.
   - **Fix:** draw it as eight clean harps (quarters) with parallel furrows that never cross, an inner ring, and a weight tuned for 16px.
   - **Company logo:** untouched. No changes to `src/components/brand` or `public` (checked the git diff); the header renders the approved identity.
   - **Evidence:** `shots/zoom-brand-identity.png`, `shots/zoom-brand-sign.png`.
6. **branding, rename Halvorn.** It nearly matches Labs' fictional identity kit "Halvarre", which is also named in `docs/phase-ii/SERVICE-ARCHITECTURE.md`. Both are Nordic-sounding brand-identity showcases, so one company would show two near-identical invented brands.
7. **social-media lower section.**
   - The Instagram grid is flat vector plant clip art, which no real plant shop's feed looks like. Give the tiles photographic lighting, or at least varied crops and settings.
   - Add the profile's posts/followers/following row so it reads as Instagram.
   - At 1440 the workspace header truncates "Instagram · TikTok · Pintere…"; shorten it to the network marks.
8. **web-design tokens section.**
   - **What renders:** changing the accent recolors only one tiny button per thumbnail, and Square/Soft/Round is barely visible.
   - **Fix:** apply the accent to prices, links and the hero button, and apply the radius to cards and images, so "every page follows" can be seen.
   - **Evidence:** `sheets/web-1440-radios.png`.
9. **web-design phone polish.** Keep Theo's cursor inside the panel. In the Live act, place the "Live on quarrow.example" toast where it does not cover body text cut mid-line.
10. **Family composition.** Founder §J.4 and §J.9 say services must not share one generic dark interface. These five pages and SEO share an identical hero frame, workspace chrome and lower stack.
    - Consider varying the chrome per product (for example, a light canvas bar for web-design and a guidelines-site header for branding) or the hero composition on at least some pages.
    - The lower stack (table, "Not the right fit", FAQ, Keep reading) is plain document layout, the same as the benchmark.
11. **FAQ timelines.** These are carried from the originals, but they present timelines as the company's process, which §K and the builder brief exclude without founder approval:
    - "Most marketing sites take one to two quarters" (web-design)
    - "A focused routing rebuild usually takes a few weeks" (automation)
    - "Training and documentation are part of every handover" (web-design)

    Confirm them with the founder or soften them.
12. **No-JS heroes.** These show the first beat of act one (for example, the Figma overview and the empty logo board). Every one is a complete, meaningful frame, so this is acceptable. Reduced motion shows the end of act one, which is good.
13. **Scaled site mockups under 12px.** In the web-design Responsive act and the token thumbnails, mockup text renders at 6 to 11px, marked `role="img"`. Nobody needs to read it and it is clearly a picture of a website, so this is acceptable. On the phone, the Live act's site body is 10 to 11px; lift it to 12px where it is meant to be read.

### Truthfulness
No banned terms, "%", "Nx", guarantees, prices offered by the company or cadence promises were found in the page text at 1440 or 390.

All figures sit inside invented businesses' product screens:
- Quarrow prices.
- Marrowline's "$212,000 in open deals touched".
- Kestrova's scores.

None is presented as the company's results. No fictional client is quoted as a testimonial. All invented names use `.example` domains.

Platform marks are inline SVG paths: the shared `BrandLogo` for HubSpot, Zendesk and Mailchimp, and growth-b's own `Marks.tsx` for Instagram, TikTok, Pinterest and Facebook. No copied logo images (`<img>`) are used anywhere in growth-b. The Figma-like canvas uses no Figma mark.

---

## 5. Motion

- **Start.** The film starts on IntersectionObserver at 0.4 visibility. It starts on load at 1440 and 390 because the workspace is in the first screen. The first frame is a complete product, not a loader.
- **Beat timing.** Beats are 700 to 1700 ms. There is a 520 ms eased slide between acts and a 1.5 s rest at each act's end. The whole film runs 11 to 14 s, plays once and ends on a replay control. There are no typing effects and no endless loop.
- **"Too quick to read?"** No. Each act makes its point in 1 to 2 s, and the tabs let a visitor stay. Only web-design's first beat (the Figma overview, 700 ms) passes quickly. That is fine, because the zoom to the selected component is the point.
- **Dimensionality** comes from real camera moves (the web-design zoom), cursors, a drag-and-drop (social) and live logs beside the canvas (automation). There is no perspective or layered depth beyond the panel, the same as the SEO benchmark.
- **Controls.** All controls responded: every tab, pause and replay, the 8 token radios, the 5 series chips, the 3 audience tabs, the 4 interview pieces and the alert/fix toggle.

## 6. What is strong (keep as the pattern)

- One invented business carried through three acts of a real tool, each act a different screen of that tool, with people (cursors, approvers, owners) visibly doing the work.
- The second section is an interactive, discipline-specific artefact, not stacked text: web-design's token switcher, social's series grid, branding's audience messaging with Say/Avoid lists, content's interview lines feeding the pieces, and automation's alert and fix register.
- Platform-true detail that a practitioner would trust. Examples are content's sources with a resolved expert correction, automation's lifecycle stages and "Unenrolled: contact replied", branding's contrast-pair table, and the social inbox handing an order complaint to Zendesk.
- The phone re-compositions (three-day calendar, tabs without captions, stacked panels) keep page length at the benchmark's.

## 7. Against the originals and Labs

- **Better than the originals:**
  - Realism.
  - Length: from 12 to 14 screens on desktop down to about 5.5, and from 18 to 21 on the phone down to about 6.7.
  - No breadcrumbs, mono labels, illustrative tags, sticky section pills or the neon "orbit" on automation.
  - US settings throughout.
- **Lost:** the originals had more distinct per-page compositions and editorial typography: content's serif "field notes" spread, branding's specimen sheet, and social's angled phone trio. That individuality is what point 10 in §4 asks to recover inside the new system.
- **Against Labs:** the product craft is close to Labs' "Approval gate" panel. Labs still wins on cinematic staging, with light, material and big-type editorial moments. Nothing in this family has that atmosphere; it is clean product-on-dark throughout.

## 8. Measurements

| | web | social | brand | content | auto | SEO bench |
|---|---|---|---|---|---|---|
| Height, screens @1440 | 5.7 | 5.4 | 5.5 | 5.5 | 5.5 | 5.6 |
| Height, screens @390 | 6.7 | 6.9 | 6.7 | 6.6 | 6.7 | 6.8 |
| Height, screens @320 / 375 / 430 | 7.1 / 6.9 / 6.5 | 7.2 / 7.0 / 6.6 | 7.3 / 6.8 / 6.6 | 7.3 / 6.8 / 6.4 | 7.2 / 6.8 / 6.5 | n/a |
| Words in main @1440 / 390 | 888 / 567 | 683 / 391 | 591 / 403 | 871 / 516 | 627 / 406 | 661 / 524 |
| H1 size @1440 / 390 | 58 / 37.3 | 58 / 37.3 | 58 / 37.3 | 58 / 37.3 | 58 / 37.3 | 58 / 37.3 |
| H1 lines @1440 | 2 | 2 | **3** | **4** | **4** | 2 |
| Largest H2 | 40px | 40 | 40 | 40 | 40 | 40 |
| Horizontal overflow 320 to 430 | none | none | none | none | none | none |
| Tap targets under 44 (phone, outside header and footer) | 1 inline text link (19px) | 1 inline link | 0 | 1 inline link | 0 | n/a |
| Text under 12px outside `role=img` | footer © only (shared) | same | same | same | same | same |

## 9. Best supporting files (12)

1. `frames/web-1440-t400.png`: the Figma-style canvas zoomed to a component, with a multiplayer cursor
2. `sheets/web-1440-tabs.png`: the three web acts
3. `frames/social-1440-tab2-c.png`: the unified inbox with the Zendesk hand-off
4. `sheets/demo390-social.png`: the broken phone Compose act (middle)
5. `shots/content-1440-s00.png`: the 4-line H1 pushing the product below the fold
6. `shots/auto-1440-s00.png`: the same issue on automation
7. `sheets/auto-1440-tabs.png`: the HubSpot workflow, scoring and sequence
8. `sheets/content-1440-tabs.png`: plan, sourced draft, distribution
9. `shots/zoom-brand-identity.png`: the Halvorn mark close up
10. `sheets/320-checks.png`: clipping at 320 (content checklist, brand palette)
11. `sheets/lower-interactions.png`: the lower-section interactions on four pages
12. `sheets/originals.png`: the originals, for comparison
