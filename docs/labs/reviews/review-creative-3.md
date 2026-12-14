# Ascervon Labs: third independent creative review

Reviewer: independent creative director. I built none of it and changed no repository file except this
one. Date: 14 Dec 2026.

Method: Playwright and Chromium with SwiftShader WebGL against the shared local dev server, at
1440 x 900 and at 390 x 844 (device scale 2). Every route below was scrolled top to bottom at both
sizes in viewport steps. Interactions used: hero pointer steering, Morning, Noon and Dusk; all six
header menus; site search on desktop (Ctrl K, "glass") and phone ("fen"); the phone menu; favourites
added from Explore and read back on the favourites page; Experience and Developer modes on all ten
components; optical glass Editorial, Interface, Object and full screen; caustic field Pool hall,
Product and Wayfinding; wipe divider drag and all three wipe subjects; approval gate "Review the
deploy" (armed state); mega-menu Solutions; command palette Ctrl K inside the demo; Composer
compositions Launch, Elevation, Night desk and Pool, plus Export; OKLCH "Open in Halvarre"; the
Fenwright film chapter buttons. Rendered text of every route was scanned for em dashes, per-cent
signs and banned words. Not exercised: the citation preview popover and the trace row drawer by
click (both are visible open in the resting captures), Composer "All three" devices.

Caveat that matters for the hero: WebGL here is software rendered. Where a judgement depends on the
GPU path I say so, and I checked the shipped poster image as well as the live canvas.

Screenshots: `/tmp/claude-0/s/331450893377/scratchpad/review3-creative/`. `<route>-d-NN.jpg` and
`<route>-m-NN.jpg` are desktop and phone scroll segments (`ui-*` is Experience mode, `dev-*` is
Developer mode); `i-*.jpg` are interaction captures; `sheet-*.jpg` are contact sheets; `crop-*.jpg`
are enlargements. Before-state captures are in
`/tmp/claude-0/s/331450893377/scratchpad/final/screenshots/`, summarised in `sheet-before.jpg`.

## 1. Verdict

Yes, for most of it: the ten components now live inside believable, distinct products, the two brand
launches have become campaign presentations with dimensional product and material studies, and
Explore, UI and Collections now read as a curated exhibition rather than a component catalogue, so
Labs reads as the work of a credible studio. It is not yet exceptional as a whole, because the
front door, the new ray-traced Light room, renders its glass columns as chrome tubes with coloured
hairlines and floating caps, which undercuts the one piece every visitor sees first. Below that
line the remaining problems are polish: text cropped by previews, one plate hung in ten places, a
muddy scroll transition in the Fenwright film and a few formulaic division pages.

Copy scan: zero em dashes and zero banned words on any route; "Premium" is gone. The only per-cent
signs are inside an encoded share URL in the OKLCH export comment.

---

## 2. Open items from the second review, plus S4 and S13

| Item | Status | What I saw | Recommended final disposition |
|---|---|---|---|
| N2 · Same gallery hung three times | Resolved | The homepage is now a four-stop route ("Where the light goes next": glass playground, Halvarre, approval gate, Fenwright) ending in "Enter the exhibition" (`sheet-home-d.jpg`). Explore is five rooms with a sticky room bar (`sheet-explore-d.jpg`). `/ui` is grouped by family, each family heading set in its own type (`sheet-ui-d.jpg`). Three surfaces, three jobs. | Close. |
| N3 · Item codes imply an unseen catalogue | Resolved | Codes are now small metadata after the version ("v0.2.0 · U2"). The index and release notes say it once: "Each piece keeps its number from the planned catalogue, so the numbers have gaps: this collection is the first part of it" (`sheet-explore-index-d.jpg`, `sheet-releases-d.jpg`). | Close. |
| N4 · Previews show page chrome | Mostly resolved | The index pane, header menus, Related cards, release notes and collection covers now show the component in its application, with no toolbar (`crop-index-pane.jpg`, `sheet-nav.jpg`). Two leftovers: the Brand Studio menu pane is a scaled capture of the kit page top, and several posters crop their own text (see R3). | Close N4; track the cropping under R3. |
| N5 · Approval gate tells two stories | Resolved | Gallery plate, homepage stop, Experience and Developer all run "Deploy build 4f2a to production" for Datumvale release 2026.12.3 (`ui-gate-d-00.jpg`, `i-gate-review.jpg`, `dev-gate-d-00.jpg`). The refund ticket is gone. | Close. |
| N6 · Voids in the gallery hang | Mostly resolved | The collection page now runs full width with the note beside each piece, alternating sides (`sheet-coll-lg-d.jpg`); `/playgrounds` alternates plate and text (`sheet-divs-d.jpg`). Remaining gaps are small: an empty band between the last homepage section and the footer (`home-d-04.jpg`) and about 250 px of nothing under "Next collection" on Light and glass. | Close; the residual gaps are listed as minor m14. |
| N7 · Brand Studio menu is a paragraph wall | Resolved | One line each: "An architecture practice, drawn from its own conventions"; "Skincare from the north, set in cold light" (`i-nav-brandstudio.jpg`). | Close. |
| N8 · Component toolbar cut on phones | Resolved | Experience mode on a phone shows only Experience, Developer and a full-screen icon; Developer mode shows Replay, Controls, full screen and a "More" menu. Nothing is cut (`sheet-ui-first-m.jpg`, `sheet-dev-m.jpg`). | Close. |
| N9 · Composer Night desk and glass | Largely resolved | Composer now has five compositions that differ in ground, type and mood: Broadsheet, Launch, Elevation, Night desk, Pool (`sheet-inter-2.jpg`). Night desk now has navigation, a panel and a button (`i-comp-nightdesk.jpg`). Pool shows the caustic field with a small glass card. Export opens a clear ComposedHero.tsx dialog with component versions, licences and files (`i-comp-export.jpg`). Not done: no "tokens from a kit" input. New problem: in Launch the glass card covers the lower half of "in focus" (`crop-comp-launch.jpg`). | Keep as experimental beta. Fix the Launch crop before release. Defer kit tokens to the next Composer version and say so in its "What it is not" note. |
| S4 · Straw-man wipe comparator | Resolved | Three real subjects: Brinehall Baths noon against after dark, Harbour Street Library point cloud against measured elevation, contours against shaded relief (`i-wipe-drag.jpg`, `i-wipe-survey.jpg`, `i-wipe-ground.jpg`). Pictures, not paragraphs, so no split cuts a word. Phone version is its own composition (`ui-wipe-m-00.jpg`). | Close. |
| S13 · Intelligence demos feel like one product | Resolved | Four businesses, four jobs, four visual systems: Datumvale release console (gate), Larkspur & Vane operations investigation (run log, `ui-runlog-d-00.jpg`), Fenwright library reading view (citation), Halden Press archive search traces (waterfall, `ui-trace-d-00.jpg`). | Close. |

The second review's N1 (glass banding on the lens hero) no longer applies: that hero was replaced.
The small "1.52" glass tile on Explore and Light and glass no longer bands, but the "Crown glass · n
1.52" label sits on top of the number and the panel reads as a dark box (`explore-d-01.jpg`).

---

## 3. Per resource

| Resource | Grade | Creative quality | Single most important improvement |
|---|---|---|---|
| Home `/preview/labs` | Strong | An architectural installation with a working sun control, a plaque instead of a slogan, four plain routes in, then a numbered four-stop route. The direction is right and the page is calm (`sheet-home-d.jpg`, `sheet-home-m.jpg`). | Make the columns read as glass (see R1). |
| Explore, exhibition | Strong | Five rooms with their own colour and type ("Light", "Type in motion", "Agents at work", "Two fictional brands", "A product's first week"), live plates, a sticky room bar (`sheet-explore-d.jpg`). Phone version uses swipe rows, not a squeezed grid (`sheet-explore-m.jpg`). | Make the header and room bar opaque; content currently shows through them (R8). |
| Explore, index | Strong | Fast, dense, honest: facets, "Pairs with" plus a reason, a component poster in the side pane (`sheet-explore-index-d.jpg`). | On phones the two filter rows push the first row below the fold (`explore-index-m-00.jpg`); fold them behind one "Filter" button. |
| Collections | Strong | Editorial covers with numbered reading orders, each in its own type (`sheet-collections-d.jpg`). | Covers on phones crop the cover words ("arrow to wide", "nwright") (`sheet-coll-mobile.jpg`); recrop for the phone ratio. |
| Collection: Light and glass | Strong | A real sequence: numbered pieces, note beside each, alternating sides (`sheet-coll-lg-d.jpg`). | The cover and piece 01 are the same "Light bends here" plate; give the cover its own image (R5). |
| Favourites | Adequate | Clear, honest empty state; the filled state reuses the gallery plates (`i-favourites-filled.jpg`). | Give the empty state a picture, for example a ghosted plate with the Favourite button marked. |
| Releases | Adequate | Now has a poster beside every item and a clear "0.1" header (`sheet-releases-d.jpg`). Still a long documentation column. | Group items under small family headings and shorten each paragraph to one sentence. |
| `/ui` | Strong | Grouped by family, each family name set in its own voice (italic serif for Cinematic, condensed for Motion, mono for Engineering) (`sheet-ui-d.jpg`). | Posters crop text ("The towers keep their ligh", "hree pools") (`crop-ui-cinematic.jpg`); crop to whole words. |
| `/kits` | Adequate | On paper with Newsreader, live lockups with palette presets. Then the same plate, paragraph, key-value table and black button as `/sites` and `/playgrounds` (`sheet-divs-d.jpg`). | Give it a composition of its own, for example the two launch films side by side (R6). |
| `/sites` | Adequate | A single example site presented with the shared template. | Show the website at three device widths instead of one plate and a table (R6). |
| `/playgrounds` | Adequate | Two pieces with the shared template; "Composer (experimental beta)" breaks badly across lines in the heading. | Same as above (R6); shorten the heading to "Composer" with the beta tag beside it. |
| Width-axis headline | Strong | A design-space study: an x and y pad walks width and weight live, then hands it to you (`ui-wax-d-00.jpg`). Phone composition is its own (`ui-wax-m-00.jpg`). | At 1440 the headline is small in the lower left of a large empty sheet, and the "weight" label sits under the handle; scale the headline up and move the pad label. |
| Optical glass | Strong | Three applications: an editorial city at dusk, a frames gallery interface and a contact sheet under a paperweight (`ui-glass-d-00.jpg`, `i-glass-interface.jpg`, `i-glass-object.jpg`). | The Interface mode shows the "Frames" heading twice, the second cut by the bottom edge; remove the repeat (m1). |
| Caustic field | Exceptional | One fictional spa in three uses: pool-hall poster, a salt jar on a lit floor and wall signage (`ui-caustic-d-00.jpg`, `i-caustic-product.jpg`, `i-caustic-wayfinding.jpg`). Not just a background any more. | Reduce the caustic brightness behind the "Three pools" headline on phones so the serif stays crisp. |
| Command palette | Strong | Lives in a drawing app; the light palette now differs from the dark site search; results carry a floor-plan preview (`ui-cmd-d-00.jpg`, `i-cmd-door.jpg`). | Clear the previous query when the palette reopens ("readdoor" in `i-cmd-door.jpg`). |
| Mega-menu | Strong | Datumvale site with a point-cloud preview for Site survey; phone opens as a sheet (`ui-mega-d-00.jpg`, `ui-mega-m-00.jpg`). | The Solutions preview is still nested rectangles (`i-mega-solutions.jpg`); draw a real preview per link (m2). |
| Wipe comparator | Exceptional | Three compelling subjects, each a real before and after (`i-wipe-*.jpg`). | Add "the valley is fictional" to the footnote (m9). |
| Approval gate | Strong | A believable release console: pipeline, sign-off, diff, migrations, checks, audit trail; the armed state explains consequence (`i-gate-review.jpg`). | On the homepage plate the queue column and check column are cut at the frame edge (`home-d-02.jpg`); crop the plate inside the console. |
| Agent run log | Strong | An operations workspace with investigations, read-only records and "What the run has established" (`ui-runlog-d-00.jpg`). | On phone plates elsewhere it is a shrunk desktop; give it a phone poster (R4). |
| Citation answer | Exceptional | A reading view with drop cap, numbered marks, a paragraph-by-source matrix and a dated source list (`ui-cite-d-00.jpg`). Research design at a high level. | None blocking; keep the phone version as is (`ui-cite-m-00.jpg`). |
| Trace waterfall | Strong | A real observability screen: latency heatmap, exemplar traces, service bar, waterfall with error and retry, span drawer (`ui-trace-d-00.jpg`). | Very dense at the top; give the heatmap more height and fewer tick labels so the waterfall arrives as the main event. |
| Developer mode (all ten) | Strong | Live config, source, install, props, limits and downloads, consistently (`sheet-dev-d.jpg`, `sheet-dev-m.jpg`). The black frame with a sidebar is now confined to where it belongs. | Nothing blocking. |
| `/tools` | Strong | Each tool shown by a working instrument; "Settings that travel" and "Planned, not built" (`sheet-tools-d.jpg`). | Nothing blocking. |
| OKLCH palette | Strong | Professional density: scale grid, inspector, gamut plot, interface preview in light and dark, full contrast matrix, export (`sheet-tool-oklch-d.jpg`); compact sticky inspector on phones (`sheet-tool-oklch-m.jpg`). | The contrast matrix on phones is a sideways scroll with no affordance; add an edge fade. |
| Easing editor | Strong | Curve, real interface preview, reduced-motion alternative, presets; tracked capitals are gone (`sheet-tool-easing-d.jpg`). | Nothing blocking. |
| Share-ready head | Strong | Form on the left, search result and link card on the right, on paper (`sheet-tool-head-d.jpg`). | Long form; collapse the JSON-LD sections by default. |
| Optical glass playground | Exceptional | The benchmark holds: plate, lens, honest index values, compact control column (`sheet-pg-glass-d.jpg`); a proper phone composition (`sheet-pg-m.jpg`). | Replace the full site footer with the compact one the Composer uses (m10). |
| Composer | Strong | A real workspace: compositions, device widths, Select and Interact, Undo, checks, export dialog, phone preview with sticky Export (`sheet-pg-comp-d.jpg`, `sheet-inter-2.jpg`). | Fix the Launch glass card covering the headline (R3). |
| Fenwright brand kit | Exceptional | The inked construction sheet, guidelines, "Issued for use" campaign film, stock and finish material studies, packaging, signage (`sheet-kitfw-d-a.jpg`, `sheet-kitfw-d-b.jpg`). | The film's scroll crossfades leave double exposures between chapters (R2). |
| Halvarre brand kit | Exceptional | The winter morning frames, then a table film with bottle, carton, jar and tube in north light, botanical plates, dielines, signage, product page (`sheet-kithv-d-a.jpg`, `sheet-kithv-d-b.jpg`). Night balm is now in a jar. | On phones the film caption sits over the product label (R7). |
| Fenwright website | Exceptional | A pinned "From the drawing to the street" sequence, a section slider, three projects drawn from one model (`sheet-site-fw-d.jpg`). | "Move the cut" opens with a large empty band; tighten it. |
| Header mega-menu (Labs) | Strong | Statement, grouped links, a poster per section (`sheet-nav.jpg`). | The Explore menu has no preview, leaving its right third empty (m11). |
| Site search | Strong | Grouped results with a poster pane and kind labels (`i-search-glass.jpg`, `i-m-search.jpg`). | Mark only contiguous runs: "f" in "for" and "en" in "agents" are marked for "fen" (m5). |
| Footer | Adequate | Clear and plain, the ghost wordmark is gone. Very tall on phones (two full screens, `home-m-04.jpg`, `home-m-05.jpg`). | On phones collapse Divisions and Discover into two short lists. |

---

## 4. New findings

### Must-fix

**R1 · The front-door installation renders its glass as chrome, with coloured hairlines and
floating caps.** Route: `/preview/labs` hero, desktop and phone.
The seven "solid glass columns" read as polished metal tubes: the window mullions and the horizon do
not bend through them, so nothing says glass. Their faces carry single-pixel vertical lines in red,
green and violet. The upper part of each column is black against the black wall, so the lit tops
look like discs floating in the air (`crop-home-hero-columns.jpg`, `crop-hero-noon.jpg`,
`sheet-hero-states.jpg`). The same hairlines are in the shipped poster image, so this is not only
software rendering (`crop-poster-wide.jpg`). While the sun is being steered the governor drops to a
coarse scale and the columns show stair-stepped edges and torn slices (`crop-hero-move.jpg`); on
software WebGL this is expected, but it should be checked on real GPUs. Morning, Noon and Dusk
change the tint but not the drama (`sheet-hero-states.jpg`).
*Suggestion:* raise the share of refraction against reflection so the window and sea visibly bend
through each column; filter the dispersion (average the channel samples) to remove the hairlines;
give the wall and ceiling some bounce light so the full height of each column reads; frame the room
larger in the viewport so the installation, not black space, fills the first screen. Re-render the
poster after the change, and check interaction on two real GPUs before release.

### Should-fix

**R2 · Fenwright film: scroll-scrubbed crossfades show double exposures.** Route:
`/kits/fenwright`, "Issued for use".
At ordinary resting scroll positions between chapters three scenes are superimposed at partial
opacity: the hoardings, the door, the caption "On site" and the brass plate together
(`kit-fw-d-07.jpg`, `kit-fw-d-06.jpg`). The chapters themselves are good when you land on them
(`i-fw-film-onsite.jpg`, `i-fw-film-atthedoor.jpg`). This is the one piece of motion that feels
cheap. *Suggestion:* hold each scene for most of its scroll range and make the change short, as a
masked wipe along a drawing line or a hard cut, not a long linear opacity blend.

**R3 · Text cropped by live previews and posters.** Routes and captures:
Composer Launch, glass card over "in focus" (`crop-comp-launch.jpg`); `/ui` Cinematic posters
("The towers keep their ligh", "hree pools nder north light", `crop-ui-cinematic.jpg`); homepage
approval gate plate cutting the queue and check columns (`home-d-02.jpg`); Halvarre plate cutting the
wordmark and "FRAME 1 (" (`home-d-02.jpg`); phone Explore plates ("lease 2026.12.3", "c Bézier",
`sheet-explore-m.jpg`); phone collection covers (`sheet-coll-mobile.jpg`); `/kits` on phones, where
the palette dock clips the top of "Fenwright brand kit" (`crop-m-kits-overlap.jpg`).
*Suggestion:* for each poster choose a crop that ends on whole words or whole panels; in Composer
move the Launch card below the headline or shorten the line; on `/kits` add space between the dock
and the heading and give the heading a line height of at least 1.05.

**R4 · Phone gallery plates are shrunk desktop screens.** Routes: `/preview/labs`, `/explore`,
`/ui` at 390 px.
The approval gate and agent run log plates show the full desktop console at about a third of its
size, so every label is unreadable (`home-m-02.jpg`, `sheet-explore-m.jpg`). The component pages
themselves have good phone compositions; the plates do not use them. *Suggestion:* on phones, show
the phone composition of each component as its plate.

**R5 · One plate is hung almost everywhere.** The "Light bends here" glass plate appears on the
homepage, Explore, the Collections index, Light and glass (twice, as cover and as piece 01),
`/playgrounds`, the Playgrounds menu, Related cards, release notes and favourites
(`sheet-home-d.jpg`, `sheet-coll-lg-d.jpg`, `sheet-divs-d.jpg`, `sheet-nav.jpg`,
`sheet-releases-d.jpg`). It is the new repetition. *Suggestion:* keep it on the homepage and the
playground; elsewhere use the playground's other presets (water drop, flint bar, quartz pill) or the
optical glass city and contact sheet.

**R6 · Division pages share one formula.** Routes: `/kits`, `/sites`, `/playgrounds`.
Each is a large title, a plate, a long paragraph, a key-value table (Status, Version, Licence, Read
in, Pairs with) and a black button, repeated per item (`sheet-divs-d.jpg`, `sheet-divs-m.jpg`). This
is the "identical structures" pattern F-15D §9 asks to remove. *Suggestion:* Brand Studio as two
film stills side by side with one line each; Websites as one site at three widths; Playgrounds as
two working stages. Move the table to a single line of metadata.

**R7 · Halvarre film on phones: caption over product, crowded bands.** Route: `/kits/halvarre` at
390 px. The "First light" caption sits on the bottle's label, then a tracked "EXAMPLE DATA ·
FICTIONAL BRAND · EXAMPLE BY ASCERVON LABS" strip runs to the screen edge, then the chapter chips,
then the Customise bar (`kit-hv-m-06.jpg`). *Suggestion:* place the product in the upper half and
the caption below it on phones, shorten the strip to "Fictional brand · example data" and let the
chapter chips replace it while the film is pinned. The Fenwright film on phones has the same
stacked strip (`sheet-pg-m.jpg`).

**R8 · The sticky header and room bar are translucent.** Routes: every page, most visible on
`/explore`, `/preview/labs` and the kits. Headings scroll visibly behind the header and the Explore
room bar ("Stop before it acts" behind the search box, `crop-header-bleed.jpg`; "Motion with
purpose" behind the header, `home-d-04.jpg`). *Suggestion:* make both bars opaque, or blur strongly
enough that no glyph shape survives.

### Minor

- **m1 · Duplicate heading in optical glass Interface mode:** "Frames" appears twice, the second cut
  by the frame (`i-glass-interface.jpg`).
- **m2 · Mega-menu Solutions preview** is still three nested rectangles with a dotted shape
  (`i-mega-solutions.jpg`). The Platform panel's point cloud shows what it should be.
- **m3 · Over-labelling:** "fictional" appears 54 times on the Fenwright kit and 62 times on
  Halvarre, plus 34 "example data" on Halvarre. It turns into noise. One clear statement at the top,
  then a small tag per figure, is enough.
- **m4 · Licence wording still varies:** "Proposed kit terms · tokens MIT", "proposed brand-asset
  terms, pending legal review", "Proposed terms, pending review by counsel". Use one string.
- **m5 · Search marks stray letters** for "fen": "f" in "for", "en" in "agents" (`i-m-search.jpg`).
- **m6 · Phone search button shows "Ctrl K"** (`i-m-menu.jpg`). Hide the hint on touch.
- **m7 · Identical component page tail:** overview, six-cell spec grid, four chevron rows, Related,
  and the same "Ascervon builds production interfaces like this for real products" line on all ten
  pages. Acceptable as documentation; vary the services line by family.
- **m8 · Width-axis stage at 1440:** headline small in the lower left, pad label "weight" under the
  red handle (`ui-wax-d-00.jpg`).
- **m9 · Unlabelled place:** the wipe subject "Sheet 14, the Imbery valley" reads like a real survey
  sheet and is not covered by the page's fictional note, which names only the baths and the library.
- **m10 · Footer on the optical glass playground** is still the full site footer, while the Composer
  now has a compact one.
- **m11 · Explore header menu** has no preview pane, leaving its right third empty
  (`i-nav-explore.jpg`), unlike the other five menus.
- **m12 · "X, not Y" headings** remain in the kits: "Drawings, not pictures", "Count, don't claim".
  They are in each brand's voice, so this is a judgement call; keep at most one per kit.
- **m13 · Real-name citation:** Halvarre's colour-vision section still cites "Machado, Oliveira and
  Fernandes, 2009". Record the decision on citations as an exception.
- **m14 · Residual voids:** an empty band above the homepage footer (`home-d-04.jpg`) and under
  "Next collection" on Light and glass.
- **m15 · Composer cannot take kit tokens** (N9 remainder). Defer with an honest note.

### Fabricated or unlabelled

Nothing reads as fabricated. Every business is labelled fictional and every dataset as example data,
generously (see m3). The only unlabelled invented place is the Imbery valley (m9). The hero plaque
says the room is "ray traced live in your browser"; the code does trace it in a shader, so the claim
is fair.

---

## 5. Before and after

Compare `sheet-before.jpg` (before this round) with the captures named here.

### The five biggest improvements

1. **Component pages are now applications, not a black frame with a sidebar.** Before: the same dark
   stage and settings column for every component. After: a release console, an operations
   investigation, a library reading view, an archive trace screen, a drawing app, a spa poster, a
   city editorial, a design-space study, a bath-house before and after (`sheet-ui-first-d.jpg`),
   with Developer mode keeping all the engineering detail (`sheet-dev-d.jpg`).
2. **The brand launches became campaigns.** Fenwright gained "Issued for use" and "Stock and finish"
   (letterpress, frosted film, engraved brass, painted ply); Halvarre gained the table film with
   bottle, jar, tube and carton in north light (`kit-hv-d-07.jpg`, `sheet-kitfw-d-b.jpg`). Both kept
   their identities.
3. **Discovery has structure.** A curated four-stop homepage route, Explore as five rooms, `/ui` by
   family, collections with editorial covers, and the numbering explained (`sheet-home-d.jpg`,
   `sheet-explore-d.jpg`, `sheet-ui-d.jpg`, `sheet-collections-d.jpg`).
4. **Phones get their own compositions.** Before: metadata and a cut toolbar first, the demo below
   (`final/screenshots/ui-agent-run-log/390-first.jpg`). After: the work first and a three-control
   bar (`sheet-ui-first-m.jpg`), a compact sticky inspector in OKLCH, a phone preview with sticky
   Export in the Composer (`sheet-pg-m.jpg`).
5. **The Composer is a workspace.** Before: one caustic hero with three presets. After: five
   compositions that differ in ground, type and mood, device widths, Select and Interact, checks and
   a clear export dialog (`sheet-inter-2.jpg`).

### Regressions and new risks

- **The new hero is a new risk at the front door (R1).** The old caustic and wordmark was too plain;
  the new room is the right idea but currently reads as chrome tubes with hairlines.
- **New repetition (R5).** The old problem was one gallery hung three times; the new one is one plate
  hung ten times.
- **New cheap motion (R2).** The Fenwright film's crossfades are new and are the weakest transition
  on the site.
- **Translucent bars (R8).** I cannot tell from the before captures whether this is new, but it is
  more visible now that pages scroll past large type.

---

## 6. The top five changes before a first public release

1. **Make the Light room read as glass (R1).** Visible refraction of the window and sea, no colour
   hairlines, full-height columns, a larger framing, a re-rendered poster, and a check on two real
   GPUs.
2. **Stop previews cropping words, and give phones their own plates (R3, R4).** Recrop every poster
   to whole words, fix the Composer Launch card and the `/kits` heading, and use each component's
   phone composition as its phone plate.
3. **Fix the two films' transitions and phone frames (R2, R7).** Hold each Fenwright scene and make
   the change short; on phones put Halvarre's product above its caption and shorten the fictional
   strip.
4. **Remove the last formula and repetition (R5, R6).** Retire "Light bends here" from most of its
   ten placements and give Brand Studio, Websites and Playgrounds compositions of their own.
5. **Tidy the chrome and the labels (R8, m3, m4, m2).** Opaque header and room bar, one statement of
   fiction per page plus small tags, one licence string, and a drawn preview for every mega-menu link.
