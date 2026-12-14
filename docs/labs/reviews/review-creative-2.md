# Ascervon Labs · creative re-review after the refinement round

Reviewer: independent creative director (did not build any of it). Date: 14 Dec 2026.
Method: Playwright and Chromium with SwiftShader WebGL, at 1440×900 and 390×844. I scrolled every
listed route at both sizes and used the main controls: hero lens drag, Random experiment, Labs header
menus, site search, Ctrl+K on the command-palette page, component toolbars (Phone width, Light, Full
screen, Replay), the approval gate, the wipe divider, mega-menu sections, every Composer preset, step
and device, the OKLCH "Try it on Halvarre" hand-off, Halvarre product and palette presets, favourites
and reduced motion. I also scanned the rendered text of 27 routes for banned copy.

Screenshots: `/tmp/claude-0/s/331450893377/scratchpad/rereview/`. File names below refer to that
folder. `<route>-d-N.png` and `<route>-m-N.png` are scroll segments; `i-*.png` are interaction
captures; `crop-*.png` are enlargements.

## 1. Verdict

Yes, mostly. Labs now opens on live work, the gallery lets you use the pieces without opening the
docs, component pages put the demo above the fold, and Tools explains itself through working
instruments that hand settings to the kits. It now reads as a place to come back to. What holds it
back from a public release is polish rather than direction: the signature glass renders with hard
colour bands on the homepage, the same gallery is hung three times, and a handful of previews and
scenarios still look like leftovers.

Copy is clean: no hits for the banned list. The only per-cent signs on screen are inside an encoded
share URL. Honesty labelling is thorough and consistent.

---

## 2. Status of the previous review's items

### Must-fix

| Item | Status | What I saw |
|---|---|---|
| M1 · Empty featured spreads | Resolved | The grey boxes are gone. The homepage now hangs live plates: glass, width-axis headline, Fenwright wipe, approval gate, mega-menu, OKLCH ramp (`home-d-1.png` to `home-d-3.png`). |
| M2 · Hero shows no work | Resolved, with a new rendering problem | The first viewport is a caustic field with a draggable glass lens over "Ascervon Labs", a pause control, a plain lede and four routes in (`home-d-0.png`, `i-home-lensdrag.png`). The slogan, duplicate search box and thin counts are gone. See N1 for how the lens itself renders. |
| M3 · Ctrl+K opens the wrong palette | Resolved | Ctrl+K on `/ui/command-palette` opens the demo palette; "inv" finds "Billing and invoices" (`i-cmd-ctrlk.png`). |
| M4 · Mega-menu opens closed and breaks on phones | Resolved | Desktop opens with Platform expanded and real Northline copy (`ui_mega-menu-d-0.png`). Phone has no overflow (scroll width 390) and shows the phone header (`m-ui-b.png`). |
| M5 · Kit licence labels | Resolved | Every kit surface says "proposed terms, pending legal review" with tokens under MIT. No "CC BY" and no "D3" anywhere in the rendered text. The wording varies slightly ("Proposed kit terms", "Kit terms proposed", "pending review by counsel"); see minor items. |
| M6 · No visual previews in menus and index | Partly resolved | The UI menu is now a clean grouped list with a preview pane (`i-labsnav-ui.png`). The index pane shows a picture (`explore_view_index-d-1.png`). But the pictures are screenshots of whole component pages, toolbar included, too small to read (N4). The Brand Studio menu is still two long paragraphs, repeated again in its preview pane (`i-labsnav-brand.png`, N8). |

### Should-fix

| Item | Status | What I saw |
|---|---|---|
| S1 · One shell for every division | Mostly resolved | Tools sit on graphite with Schibsted (`tools-d.png`, `i-home-random.png`). Brand Studio is on paper with Newsreader (`play-kits-d.png`). Playgrounds are black. The Composer and playground pages still end in the full site footer with the ghost "Ascervon Labs" wordmark (`playgrounds_composer-d-1.png`). |
| S2 · Title before the work | Resolved | Title and lede now share one row; the stage starts at about y 200 and fills the first viewport on every component page I opened (`ui-first-a.png`, `ui-first-b.png`). |
| S3 · Command palette empty and generic | Partly resolved | The resting stage now shows the ranking panel for "rev" with scores and marks, which is the right idea (`ui_command-palette-d-0.png`). Opened, the demo palette is still visually identical to the Labs site search (compare `i-cmd-ctrlk.png` and `i-search-glass.png`), and the input focus ring is still clipped at the dialog's top edge in both. |
| S4 · Straw-man wipe comparator | Partly resolved | The "First draft" is now a plausible plain product page, not a joke (`i-wipe-drag.png`). The default split at 46 still cuts both halves: "Halyard 4…" on the left and "rd 40" on the right (`ui_wipe-comparator-d-0.png`). On a phone the right half shows fragments ("rd 40", "reach and a") (`m-ui-b.png`). |
| S5 · Mega-menu preview not premium | Partly resolved | "Site survey" now draws a point cloud (`ui_mega-menu-d-0.png`). Every other link, including the whole Solutions panel, still shows three nested rectangles (`i-mega-solutions.png`), and so does the homepage plate (`home-d-3.png`). The description still opens with "Premium". |
| S6 · Homepage repeats itself | Resolved on the homepage, moved elsewhere | The ledger, index and link-list repetition is gone; tutorials are three cards with figures; Terms of Labs is one two-column band (`home-d-y7200.png`). But the same gallery wall now appears on the homepage, `/explore` and `/ui` in the same order (N2). |
| S7 · Versions disagree | Resolved | No v1.0.0 anywhere; kits are v0.1.1, the website v0.1.0. |
| S8 · Fenwright badge overlaps content | Resolved | The fictional marker is now a thin strip above the site header (`site-d.png`). |
| S9 · Fenwright drawing credibility | Resolved as far as I checked | The terrace elevation on the home page has brick coursing (`site-d.png`). The Weighhouse page has its own section and plan plates (`fw-weigh.png`). I did not re-check the essay figure. |
| S10 · Halvarre botanicals | Largely resolved | Three larger annotated plates (Lingonberry, Birch, Spruce) with keyed parts and section details (`khv-d-s07.png`). The open-items table in `README.md` still lists this as open; the screen says otherwise. |
| S11 · OKLCH default seeds | Resolved | The tool opens on an ultramarine seed, and "Try it on Fenwright" and "Try it on Halvarre" carry the palette across (`tools-d.png`, `i-flow-oklch-halvarre.png`). |
| S12 · Mobile defects | Resolved | No horizontal overflow on any route at 390 px. No "Compiling" pill over the caustic headline (`m-ui-a.png`). |
| S13 · Intelligence demos feel like one product | Not resolved, and now inconsistent | The approval gate page still runs the T-2093 refund that the agent run log also uses (`i-gate-armed.png`, `m-ui-b.png`). The gallery plate for the same component shows "Deploy build 4f2a to production" (`home-d-2.png`), and the homepage tutorial thumbnail shows the refund again (`home-d-6.png`). See N5. |

### Nice-to-have

- Width-axis headline still rests on the settled frame; the motion is only visible on Replay. Not resolved.
- Halvarre "Night balm" still sits in the oil bottle, and with Polar night selected the role label still reads "Snow surface" over a near-black swatch (`i-halv-polar-balm.png`). Not resolved.
- Index install command now uses the planned registry URL with the "planned" note. Resolved.
- Tools section labels: the directory uses sentence case; the easing editor still has tracked capitals ("SPRING", "LINEAR() OUTPUT") (`i-home-random.png`). Partly resolved.
- Terms of Labs is now a single two-column band. Resolved.

---

## 3. New findings

### Must-fix

**N1 · The signature glass renders as a dark disc with hard colour bands on the homepage and
gallery.** Routes: `/preview/labs` hero, and the U2 plate on `/`, `/explore`, `/ui` and
`/collections/light-and-glass`.
In the hero the lens interior is almost black; only its top edge shows refracted letters, fringed in
flat, stepped red, yellow and blue (`crop-hero-lens.png`, `home-d-0.png`). At rest it sits over
"rv" or "von", so the first thing the name does is break. On a phone the glass plate over "1.52"
shows stair-stepped teal and blue blocks and the number cannot be read (`crop-m-glass-tile.png`,
`home-m-1.png`). The playground in the same browser renders the same physics smoothly
(`playgrounds_optical-glass-d-0.png`), so this looks like a problem in the component path, not only
software rendering. This is the piece the previous review called the Labs signature; at the front
door it currently reads as a glitch.
*Fix:* check the hero and the U2 plate on real GPUs in Chromium, Firefox and Safari first. If it
reproduces, smooth the dispersion (blend the three channel samples rather than hard-switching, or
use the playground's WebGL path for the hero), raise the specular so the disc reads as glass on
obsidian, and start the lens where it magnifies part of the name legibly, for example over the
counter of the "o". On phones, size the glass plate so the number stays readable through it.

### Should-fix

**N2 · The same gallery is hung three times.** Routes: `/preview/labs` ("Working pieces, not
pictures of them"), `/explore` (Gallery) and `/ui` ("On the wall").
Same plates, same order, same captions (`home-d-1.png`, `explore-d-1.png`, `ui-d-rest.png`). A
returning visitor sees the identical wall at each door, which undercuts the discovery modes the
directive asks for (§02).
*Fix:* give each surface a job. Homepage: four or five plates chosen for this release, plus a link
into a collection. `/ui`: components only, grouped by family, with the family as the heading.
`/explore`: the full gallery with filters. Change the homepage selection with each release.

**N3 · Item codes advertise a catalogue nobody can see.** Routes: every gallery plate, the index,
release notes, search, component meta rows.
Codes such as U2, U3, U7, U12, U16, U17, U22, U24, U27, U35, T1, T3, T8, K3, K5 are set as large
grey display numerals beside each title (`home-d-2.png`, `explore_view_index-d-1.png`, `rel-d.png`).
With 18 items listed, "U35" and "T8" make a visitor ask where the other 30 are. Nothing on the page
explains it.
*Fix:* either say it once, plainly, on Explore and Releases ("Numbers come from the planned
catalogue; this collection ships 18 of them"), or demote the code to small metadata next to the
version. Do not keep it as the largest element in each caption.

**N4 · Captured previews show page chrome, not the component.** Routes: index preview pane, Labs
header menu previews, gallery plates for Agent run log, Citation answer, Trace waterfall, Share-ready
head and the Fenwright website, collection thumbnails, homepage tutorial cards.
Each is a scaled screenshot of the whole component page, including the "Phone width · Light ·
Controls · Full screen · Reset · Copy link" toolbar, at a size where none of it can be read
(`explore_view_index-d-1.png`, `i-labsnav-ui.png`, `explore-d-strip-3to6.png`, `coll-d.png`,
`home-d-6.png`). The live plates beside them make the difference obvious.
*Fix:* recapture each as a poster of the component alone, cropped to its most telling area (the
error span and drawer for the waterfall, one cited paragraph with its source card for the
citation answer, a tool call with a redaction chip for the run log). Same aspect ratio as the live
plates.

**N5 · Approval gate shows two different stories.** Routes: `/` and `/explore` plate,
`/ui/approval-gate`.
The plate says "Deploy build 4f2a to production"; the component page opens on "Send refund", the
same T-2093 ticket the agent run log uses (`home-d-2.png`, `i-gate-armed.png`). It looks as if one
of them was not updated.
*Fix:* make the deploy scenario the default on the component page (it also answers S13), keep the
refund as a second scenario next to the run log, and recapture the tutorial thumbnail.

**N6 · Gallery layout leaves large voids.** Routes: `/`, `/explore`, `/ui`,
`/collections/light-and-glass`, `/playgrounds`.
The staggered two-column hang leaves 200 to 400 px empty bands beside the width-axis plate, under
the OKLCH plate and beside the mega-menu (`home-d-2.png`, `home-d-3.png`, `explore-d-2.png`). On the
collection page the left half is empty for most of the scroll (`colllg-d.png`); on `/playgrounds`
the right half is empty (`play-kits-d.png`).
*Fix:* align plates to a row grid with matched heights, or let a wide plate span both columns where
the neighbour is short. On the collection page, run the sequence full width and put the note
beside each piece.

**N7 · Brand Studio menu is still a paragraph wall.** Route: Labs header, Brand Studio.
Two 70-word descriptions, then the same text again in the preview pane (`i-labsnav-brand.png`).
*Fix:* one line each ("Architecture practice, drawn from its own conventions"; "Skincare from the
north, one ink, one paper, one red"), and a crop of each kit's lockup in the pane.

**N8 · Component toolbar on phones is cut mid-word.** Routes: every `/ui/<slug>` at 390 px.
The toolbar scrolls sideways with no affordance, so the last visible button is cut ("Full scree",
"Reset", "Copy") (`m-ui-a.png`, `m-ui-b.png`). "Phone width" and "Full screen" are of little use
on a phone.
*Fix:* on narrow screens show Replay, Controls and Reset, and put the rest in a "More" menu, or
wrap the toolbar onto two lines.

**N9 · Composer: one preset reads unfinished and the glass does not look like glass.** Route:
`/playgrounds/composer`.
The Composer itself is a convincing proof of concept: three presets, six steps, device widths, slot
overlay, contrast checks, React export and install commands (`playgrounds_composer-d-0.png`,
`i-comp-slots.png`, `i-comp-export.png`). But "Night desk" shows only a headline on ruled stripes:
no visible navigation, panel or button (`i-comp-nightdesk.png`). In "Pool" the optical-glass panel
is a dark bordered box with no visible refraction (`i-comp-glass.png`). And the kits cannot feed it:
there is no "start from Fenwright or Halvarre tokens", although §06 asks for kits to flow onward.
*Fix:* give Night desk its navigation and a panel, or label it as the minimal preset. Let the glass
panel show the caustics bending through it. Add a "Tokens from a kit" option that reads the same
link format the OKLCH tool already sends to the kits.

### Minor

- **Search and palette dialogs** (`i-search-glass.png`, `i-cmd-ctrlk.png`): the input focus ring is
  clipped by the dialog's top edge. Match marks also underline stray letters ("Li**g**ht and
  g**lass**"); mark only contiguous runs.
- **Headline formula** (`home-d-1.png`): "Working pieces, not pictures of them" is the "X, not Y"
  shape the creative standards retire. Something like "Use them here, then take the source".
- **Terminology**: the header says "Templates", the release notes say "Example websites", the item
  says "Example website" and the route is `/sites`. Pick one name.
- **Licence wording varies**: "Proposed kit terms", "Kit terms proposed", "Proposed brand-asset
  terms, pending legal review", "pending review by counsel". Same meaning, four strings. Use one.
- **Halvarre launch frames** (`khv-a.png`, `i-flow-oklch-halvarre-2.png`): an empty dotted rectangle
  sits beside the mark in every frame and reads as a placeholder; the "PEAK · REFLECTION · PEAK"
  caption is clipped by the frame edge in frame 4. On phones two blocks of tracked metadata stack
  above the name (`m-kits.png`).
- **Real names**: Halvarre's colour-vision section cites "Machado, Oliveira and Fernandes, 2009".
  It is a legitimate citation, but the brief says no real people's names. Decide whether citations
  are an exception and write that down.
- **Ghost footer wordmark** still closes every page, including the Composer and playground, where
  the previous review asked for no footer.
- **Release notes** (`rel-d.png`) are a long text column. A small poster beside each item would make
  it a page people return to.
- **Index "Related" links** (`explore_view_index-d-1.png`) give no reason and some look arbitrary
  (Mega-menu: OKLCH palette, Share-ready head). The component pages explain each relation well;
  carry one line of that reason into the index.
- **Phone-width preview** (`i-wax-phone-light.png`) is a short card, not phone proportions. Use a
  390 × 844 frame scaled to fit.
- **Mobile Explore** (`m-disc.png`): the first plate appears after about 1.3 screens of intro, tabs
  and filters. Collapse the filters behind a button on phones.
- **Mobile mega-menu stage** (`m-ui-b.png`) rests as a closed header over a tall empty area. Open the
  sheet on first view, or shorten the stage.
- **Easing editor** keeps tracked capital labels ("SPRING", "LINEAR() OUTPUT").
- **"Premium"** still opens the mega-menu description in five places. Let the component show it.

### Coherence between divisions (what now works)

- Tools is the most improved division. Each tool is explained by a small working instrument, the
  "You get" and "Hands its settings to" columns are specific, and "Settings that travel" plus
  "Planned, not built" answer §06 directly (`tools-d.png`).
- The OKLCH to Halvarre hand-off works and is honest: the kit shows which colours mapped where,
  names the two pairs that fail contrast and offers "Correct the contrast" (`i-flow-oklch-halvarre.png`).
- Component pages now carry Related with a reason, a measured JS size, Download .tsx, Item .json,
  Copy link, Light and Phone width (`ui_width-axis-headline-d-0.png`). This covers most of §03.
- Local favourites work and are explained plainly ("no account, nothing sent, nothing counted")
  (`i-favourites.png`).
- Both brand launches are complete and individually art-directed: Fenwright's construction sheet
  inked revision by revision, guidelines, campaign and live website miniature (`kfw-a.png`,
  `kfw-b.png`); Halvarre's five-frame winter morning, identity book, label grid, dielines and
  campaign (`khv-a.png`, `khv-b.png`). Protect both.

### Fabricated, unclear or unfinished

- Nothing reads as fabricated. Counts on the page ("ten components, three tools, two playgrounds,
  two brand kits, one example website") match what is listed. Example data is labelled everywhere I
  looked.
- Unclear: the item-code gaps (N3) and the Templates naming (minor).
- Unfinished-looking: the approval gate mismatch (N5), the Night desk preset (N9), the nested
  rectangles in the mega-menu preview (S5), the Halvarre placeholder rectangle (minor).

---

## 4. The three changes that would most improve it before a first public release

1. **Make the glass render cleanly at the front door (N1).** Verify the hero and U2 plate on real
   GPUs in three browsers, remove the hard colour banding, make the disc read as glass on obsidian,
   and start the lens where it magnifies the name instead of breaking it. This is the first second
   of the visit.
2. **Give each discovery surface its own job, and replace chrome screenshots with real posters
   (N2, N4, N6).** A curated homepage selection, a family-grouped `/ui`, the full filterable wall on
   `/explore`, and cropped component posters in the index pane, menus, collections and tutorials,
   on a grid without voids.
3. **Close the loose ends that read as unfinished (N3, N5, N9, S4, S5, N7).** One approval-gate
   story, an explanation or demotion of the item codes, a default wipe split that shows two whole
   compositions, drawn previews for every mega-menu link, a complete Night desk preset, and a
   one-line Brand Studio menu.
