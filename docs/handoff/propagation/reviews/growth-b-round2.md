# Independent creative re-review: growth-b family (round 8)

Pages: `/services/web-design`, `/services/social-media`, `/services/branding`,
`/services/content-marketing`, `/services/marketing-automation`, served at http://localhost:3705.

- **Build under review:** worktree `.claude/worktrees/agent-aacd178700c533c5b`, HEAD `07729eb`. That is 10 commits after round 7's `4e8a7bc`; `.next/COMMIT` matches HEAD.
- **Compared with:** the benchmarks at :3000 (`/`, `/services/seo`, `/industries/hospitality-luxury`, captured again, `sheets/bench.png`). The originals at :4000 and Labs were captured in round 7, are unchanged, and I did not capture them again; that comparison still holds (round-7 §7).
- **Source:** I read it only to find the cause of something I had already seen on screen, and to read the FAQ answers, which are collapsed on the page.
- **Files:** everything is in `/tmp/claude-0/s/818727980211/scratchpad/review8/growth-b/`:
  - `shots/`: screens, full pages, reduced motion, no-JS, zooms, and phone acts at 320, 375, 390 and 430
  - `frames/`: per-act and per-interaction frames
  - `vid/`: webm recordings
  - `sheets/`: contact sheets
  - `acts.txt`: the clipping probe
  - `px-1440.txt` and `px-390.txt`: the pixel contrast results
- **Load:** the machine was heavily loaded (load average 33 to 42), so frame times are only an order. The film's timing code (`kit/Workspace.tsx`) has not changed since round 7, apart from a `chrome` prop.

---

## 1. Verdict per page

| Page | Verdict | In one line |
|---|---|---|
| web-design | **pass** | Every round-7 point is fixed. It has its own light design-tool chrome. Only small `should`s remain. |
| social-media | **pass with fixes** | The phone Compose act is now properly composed and the faded states are gone. It still uses the SEO page's dark app bar, and the feed is still illustration. |
| branding | **send back** | The mark is now crafted, and the H1 and phone palette are fixed. But the Quernwood wordmark and colour bands overrun the bags in the hero's Applications act at every width. The scope sheet also uses decorative 01–06 numerals. |
| content-marketing | **pass with fixes** | The H1 is two lines and the phone clipping is fixed. One `must`: drop the decorative 01–06 numerals in the scope sheet. |
| marketing-automation | **pass with fixes** | The H1 is two lines and the branch not taken is shown by an outline. It still reads as the shared SEO template at frame level: same dark bar, same paper scope table. |

**Why, overall:**

- **What is fixed.** The fixes landed: two-line H1s, a re-composed phone composer, the no-fading rule, softened FAQs, the renamed businesses and a redrawn mark. Pages run 5.4 to 5.7 screens on desktop and 6.6 to 6.8 at 390, which matches the SEO benchmark. Nothing overflows horizontally at 320 to 430. Dimmed and waiting states now pass 4.5:1 at rest, by pixel measurement.
- **Branding.** The rename to a nine-letter name (Halvorn became Quernwood) broke the packaging. "QUERNWOOD" is wider than each kraft bag, the colour bands run past the bags and into each other, and at 320 and 375 the third bag's name and band are cut. It is in the first screen at 1440 whenever the film ends on Applications.
- **Content and branding scope sheets.** These were "art-directed" by adding large serif 01–06 numerals. That is a pattern founder §J.1 names explicitly.
- **Automation and social.** These two are now the only pages in the family still wearing SEO's dark "Ascervon | client | tabs" bar. Beside three pages that have their own chrome, they read as the template.

## 2. The eight questions (§J.12)

Each line gives the answer to questions 1–8 in order, with the evidence.

- **web-design.** All eight are **yes**.
  - The Figma-style canvas, the Responsive ruler and the CMS publish with Core Web Vitals are real software (`sheets/web-1440-timeline.png`).
  - Theo's cursor now stays inside the panel, and the Live act's toast is gone (`sheets/acts-web-320.png`, `sheets/acts-web-390.png`).
- **social-media.** **yes / yes / yes / yes / yes / yes / yes / yes, with fixes.**
  - Phone Compose shows the chips, the caption with its count, a cropped TikTok preview and the schedule bar at 320 and 430 (`sheets/acts-social-320.png`, `sheets/acts-social-430.png`).
  - The feed is still illustrated.
- **branding.** **yes / yes / yes / yes / no / yes / yes / no.**
  - Q3 is now yes: the H1 is two lines.
  - Q5 is no: the third bag is cut at 320 and 375, and token labels wrap as "color. / flour" at 320.
  - Q8 is no: the bag overflow on the first screen at 1440 (`sheets/zoom-brand-bags-x3.png`).
- **content-marketing.** **yes / yes / yes / yes / yes / yes / yes / yes, once the numerals go.**
  - The H1 is two lines and the product sits whole in 1440×900 (`shots/content-1440-s00.png`).
  - The Draft checklist fits at 320 (`sheets/acts-content-320.png`).
- **marketing-automation.** **yes / yes / yes / yes / yes / yes / yes / yes, with fixes.**
  - The workflow is whole on the first screen.
  - The branch not taken is shown with a dashed outline, a "Not taken" pill and full-contrast text (`frames/auto-1440-tab0-c.png`).
  - Q1 is weakened by the frame it shares with SEO.

### The six extra lines (re-review addendum)

- **Dimensionality: yes, at benchmark level, no more.**
  - Light product windows on the dark ground, with paper gradients and layered shadows. The scope "sheet" is lit from top left with a lifted shadow.
  - Real camera moves: web-design zooms from overview to a component.
  - Cursors and the drag-and-drop on the social calendar.
  - No perspective or staging, the same as the approved SEO benchmark (`sheets/bench.png`).
- **Product identity: yes.** Five recognisable tools:
  - Figma plus a CMS (web-design)
  - a Sprout/Later-style suite (social)
  - a brand-guidelines site (branding)
  - an editorial board, a sourced draft and HubSpot attribution (content)
  - a HubSpot workflow, scoring and a sequence (automation)

  Each has its own palette. Three pages now also have their own chrome: a light design-tool bar, a light studio bar, and a printed serif-tab guidelines header. Social and automation do not.
- **Premium motion: yes.**
  - The film starts in view and plays once, with eased slides between acts and a replay at the end.
  - No typing effects and no endless loop. Reduced motion shows a complete still (`sheets/rm-390.png`).
  - All controls respond: 8 token radios, 5 series chips, 3 audience tabs, 4 interview pieces and the alert/fix toggle.
- **Art-directed lower sections: partly.** On every page the second section is a staged, interactive artefact. Below it, the stack is the same on all five pages: the scope sheet, the "Not the right fit" list, the FAQ, Keep reading and the CTA. It is document layout, as on SEO.
  - Content and branding re-dressed their scope sheets as editorial contents pages, but they did it with decorative numerals (see §4, item 2).
- **Compact readable phone: yes.**
  - Height is 6.6 to 6.8 screens at 390 (SEO: 6.8).
  - Nothing a reader needs is under 12px outside `role=img`.
  - No horizontal overflow from 320 to 430.
  - Phone acts are composed for the phone, not stacked.
- **Commercial commitments: yes, none.**
  - The three FAQs are softened, and they read naturally: "It depends on scope… The timeline is agreed with you before work starts."
  - No prices, terms, guarantees, "%", "Nx" or banned phrases in the rendered text at 1440 or 390.
  - One small nit, a process time: content's lede "Your experts talk for forty minutes" (see §4, item 7).

## 3. Previous `must` items (round 7), with status

| # | Round-7 `must` | Status | Evidence |
|---|---|---|---|
| 1 | Social phone Compose act broken (320–430) | **Fixed.** Chips, then the caption with "77 / 2,200", then a cropped native TikTok preview, then "Approved · Scheduled Thu 11:30 AM". Rows have the panel's inset; Pinterest and Facebook are dashed outline chips. | `sheets/acts-social-320.png`, `sheets/acts-social-430.png` |
| 2 | Content and automation H1 four lines at 1440, product below the fold | **Fixed.** "Say something / worth reading." and "Let the system / handle the routine." are two lines; both products end at y≈880 in 1440×900. | `shots/content-1440-s00.png`, `shots/auto-1440-s00.png` |
| 3 | Branding and content clipping at 320 | **Content fixed; branding partly fixed.** Branding's tab no longer wraps and the contrast rows fit. Palette labels now wrap ("color. / rye") instead of clipping. But the Applications act cuts "QUERNWOOD" and "Dark rye" on the third bag at 320 and 375 (probe in `acts.txt`), and the wordmark overruns the bags at every width (new, §4 item 1). | `sheets/acts-brand-320.png`, `sheets/brand-430-bags.png` |
| 4 | Contrast of waiting/dimmed states | **Fixed.** I sampled the background from a screenshot with all text made transparent, at the end state of every act and every lower screen, at 1440 and 390. Every dimmed, waiting and unselected state passes. What remains: automation's avatar initial "T" (white on orange, 3.2:1, 13px) and branding's deliberate Kiln-on-Rye sample (2.4:1), labelled "Not for text" on desktop but shown without the label on the phone. The FAQ hits in the logs are collapsed answers, a false positive. | `px-1440.txt`, `px-390.txt` |

Round-7 `should`s:

- **5. Mark: fixed.** It is redrawn as eight harps of parallel furrows that never cross, with a rim and an eye, and the large size is crafted (`shots/zoom-brand-identity-x3.png`). A dedicated simplified 16px version reads as a ring with an eight-stroke swirl (`sheets/mark16.png`). It is legible on light. On the dark footer band it is thin and muddy, and at that size it reads closer to a camera aperture than to a millstone. The construction note now matches the drawing.
- **6. Rename: fixed** (Quernwood Mill).
- **7. Social lower: partly fixed.**
  - Fixed: the profile row (412 posts / 18.6K / 304), the bar's network marks with "4 accounts", and tiles with light shafts, grain, surfaces and varied crops.
  - Not fixed: the tiles are still illustrations, not photographs (`shots/feed-all-1440.png`).
- **8. Web tokens: partly fixed.** The accent now recolours buttons and prices visibly (`sheets/web-1440-radios.png`). Square, Soft and Round are still hard to see.
- **9. Web phone polish: fixed.**
- **10. Family composition: partly fixed.** Three pages have their own chrome; social and automation still match SEO, and the lower stack is still shared.
- **11. FAQ timelines: fixed,** and the answers read naturally.
- **13. Phone Live act text: fixed.** Nothing under 12px outside `role=img`.

## 4. Send-backs, ranked

### `must`
1. **branding: the packaging overruns its bags, at every width.**
   - **1440:** the hero's Applications act shows "QUERNWOOD" wider than each bag, so the letters run onto the neighbouring bag. The Bread flour, Whole wheat and Dark rye bands are wider than the bags; they butt together and run past the third bag (`sheets/zoom-brand-bags-x3.png`).
   - **430:** the same (`sheets/brand-430-bags.png`).
   - **320 and 375:** the third bag's name and band are cut by the panel (`sheets/acts-brand-320.png`).
   - **Cause:** this came with the rename from a 7-letter to a 9-letter name.
   - **Fix:** set the wordmark to fit the bag. Size it to the bag's width with container units, or reduce the tracking. Make each band exactly the bag's width, and leave a gap between bags. On the phone, show two whole bags, or scale the whole shelf, rather than cropping the third. Move the "Packaging" pill so it does not sit on bag 1.
2. **branding and content: remove the decorative 01–06 numerals from the scope sheets.**
   - Branding uses large rust serif numerals; content uses italic ones in a "Contents" page.
   - Founder §J.1 lists "decorative section numbering" by name. The numbers carry no information: these are six parts, not steps.
   - **Fix:** keep the editorial sheet, the type and the chips, and drop the numerals. Let the part names carry the hierarchy, or use a meaningful marker, such as the deliverable count.
   - **Evidence:** `sheets/brand-1440-lower.png` (top right), `sheets/content-1440-lower.png` (top right).

### `should`
3. **Automation, then social: give each its own chrome, as the other three pages now have.**
   - These two are now the only pages with SEO's dark bar. Seen in sequence with the rest of the family, automation reads as the SEO template with a HubSpot interior.
   - **Fix, automation:** a HubSpot-style light top bar (the portal switcher, then "Workflows › Route site-assessment requests").
   - **Fix, social:** a light suite header with the publishing calendar's own navigation.
   - **Also:** give automation's and social's scope sheets their own composition. Today they are identical to web-design's and SEO's.
4. **Social feed imagery.** It is better illustration, with grain, window light and surfaces, but no plant shop's Instagram is illustrated. Use Blender or canvas renders of real plants in pots, as hospitality does with webp renders, or at least photographic shading.
5. **Branding on the phone.**
   - Show "Not for text" beside the Kiln-on-Rye 2.4:1 pair, as desktop does.
   - At 320, let the token names fit (`color.rye`) rather than break at the dot.
   - At 320, give "MILL · MINNEAPOLIS" room above the swatch row.
6. **Web-design.**
   - Make Square, Soft and Round visible on cards and images in the token thumbnails.
   - Phone Live act: the hero image crops to a blank beige box with a lamp cord. Crop to the table.
   - At 390, the Design act's end state hides the card's name and price behind the inspector.
7. **Content.**
   - "Your experts talk for forty minutes" states a process time. "Your experts talk; we do the writing" keeps the point.
   - On desktop, the lede beginning "Then make sure it gets read." in the right column reads as a fragment cut off from the H1. Consider moving it back under the H1 as a smaller second line.
8. **Automation.**
   - The Sequence act at 1440 leaves a 140px empty gap in the email column above Alicia's reply.
   - The avatar initial "T" on orange is 3.2:1; use dark ink on the orange.
9. **Family lower stack.** The table, "Not the right fit", FAQ, Keep reading and CTA are identical on all five pages and on SEO. That is accepted because SEO is approved, but it is the remaining "identical compositions" risk if the founder reviews the five pages in a row.

## 5. §J.1 failure patterns

| Pattern | Found? | Where |
|---|---|---|
| Bluish-grey app interfaces | No | Each product has its own palette. |
| Neon blue, green, yellow / glows | No | Computed-style scan: no saturated glow shadows, blurs or text glows. The one radial gradient is the shading on branding's sign disc, which is material. |
| Oversized headings or panels | No | All H1s are two lines at 1440. |
| Fake three-dot windows | No | |
| Repetitive dashboards / command centres | **Partly, family level** | Social and automation share SEO's dark bar. |
| Excessive terminology / numerical IDs | No | |
| **Decorative section numbering** | **Yes** | Branding's and content's scope sheets, 01–06. |
| Shimmer | No | |
| Repeated status indicators | Mild | The automation register's five "Healthy" pills; this is a real register, so acceptable. |
| Explanatory captions | No | No "example" or "illustrative" captions. |
| Process tiles | No | |
| Identical compositions | **Partly** | The hero frame and lower stack are shared, as on SEO. |
| Inconsistent type, radii, spacing | No | |
| Slow animations | No | |
| Long mobile layouts | No | |

## 6. Truthfulness

- **Banned phrases, "%", "Nx", guarantees:** none in the rendered text at 1440 or 390 on any page.
- **Commercial commitments:** none; time references sit inside the fictional products. FAQ answers checked in `src/content/commercial/services.ts`:
  - The softened answers read naturally.
  - "Training and documentation for your team can be part of the handover, agreed before work starts" is a little formal, but it is not a commitment.
  - Social's "within agreed hours and guidelines… a regular summary" is not a cadence promise.
- **Figures and prices:** all belong to the fictional businesses (Tenonbury prices and lead times, Marrowline's pipeline, Tovarra's scores). No testimonials.
- **Domains:** `.example` only (`tenonbury.example`, `quernwoodmill.example`, `marrowline.example`).
- **New names, web-searched:**

| Name | Use | Search result |
|---|---|---|
| Tenonbury | furniture maker, web-design | No business found; results are "Tenon" products and mortise-and-tenon joinery. Clear. |
| Quernwood Mill | flour mill, branding | No business found; nearest are UK heritage mills (Castle Mill, Quernmore; The Quern, Bucknell). Clear. |
| Tovarra Solar | solar installer, automation | No business found. Tovarra is a town in Spain; no US solar company. Clear. |
| Ostrel | sideboard, inside Tenonbury's catalogue | No brand found. A UK retailer sells an "Ostra Sideboard"; this is a product name inside a fictional catalogue, so acceptable. |

## 7. What is strong (keep)

- **Branding's guidelines chrome:** serif tabs and a printed header. It is the best example of "services must not share one interface".
- **The redrawn millstone mark,** at large size.
- **Automation's "Not taken" treatment:** dashed outline and a pill, with no fading. It is the right pattern for any "inactive" state.
- **Social's phone composer:** a cropped native preview beneath a real caption field.
- **Content's sourced draft:** an expert's correction ("weeks, not days") resolved in the margin.
- **Phone acts composed for the phone,** keeping every page at the benchmark's length.

## 8. Measurements

| | web | social | brand | content | auto | SEO bench (r7) |
|---|---|---|---|---|---|---|
| Height, screens @1440 | 5.7 | 5.5 | 5.5 | 5.4 | 5.5 | 5.6 |
| Height, screens @390 | 6.7 | 6.8 | 6.7 | 6.7 | 6.6 | 6.8 |
| Height, screens @320 / 375 / 430 | 7.1 / 6.8 / 6.5 | 7.2 / 7.0 / 6.5 | 7.3 / 6.9 / 6.5 | 7.4 / 6.8 / 6.4 | 7.1 / 6.7 / 6.3 | n/a |
| Words in main @1440 / 390 | 743 / 671 | 560 / 459 | 551 / 412 | 744 / 500 | 700 / 391 | 661 / 524 |
| H1 px @1440 / 390 / 320 | 58 / 37.3 / 30.4 | same | same | same | same | 58 / 37.3 |
| H1 lines @1440 | 2 | 2 | 2 | 2 | 2 | 2 |
| Horizontal overflow 320–430 | none | none | none | none | none | none |
| Tap targets <44 (phone, outside header/footer) | 1 inline link | 1 inline link (fine at 430) | 0 | 1 inline link | 0 | n/a |
| Text <12px outside `role=img` | footer © only (shared) | same | same | same | same | same |
| Hero contrast at rest (pixel) | pass | pass | pass (Kiln/Rye is a labelled sample) | pass | pass, except initial "T" at 3.2:1 | |
| Clipped text in acts (320–430) | none (canvas crop by design) | none (chat scrolls under composer) | **3rd bag cut at 320/375; wordmark overruns bags at all widths** | none | none | |

## 9. Best supporting files

1. `sheets/zoom-brand-bags-x3.png`: the wordmark and bands overrunning the bags at 1440
2. `sheets/brand-430-bags.png` and `sheets/acts-brand-320.png`: the same on phones; third bag cut at 320
3. `sheets/brand-1440-lower.png` and `sheets/content-1440-lower.png`: decorative 01–06 numerals
4. `shots/zoom-brand-identity-x3.png` and `sheets/mark16.png`: the redrawn mark, large and at 16px
5. `sheets/acts-social-320.png` and `sheets/acts-social-430.png`: the fixed phone composer
6. `shots/content-1440-s00.png` and `shots/auto-1440-s00.png`: two-line H1s with the product above the fold
7. `frames/auto-1440-tab0-c.png`: the branch not taken, as an outline
8. `shots/feed-all-1440.png`: the social feed, still illustration
9. `sheets/bench.png` beside `shots/auto-1440-s00.png`: automation matching SEO's frame
10. `sheets/web-1440-timeline.png`: the web film
11. `sheets/rm-390.png`: reduced-motion phone first screens for all five pages
12. `px-390.txt` and `px-1440.txt`: the pixel contrast results
