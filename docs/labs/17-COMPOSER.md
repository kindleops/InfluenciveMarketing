# 17 · Ascervon Composer

Status: **experimental beta, 0.2.0** (F-15D §6, F-16D §4), composition format v1. Playground
**P2** at `/preview/labs/playgrounds/composer`. It was a proof of concept (0.1.0, directive
F-14D-REFINE §04); this round turns it into a design workspace inside the same fixed-parts
scope and prepares it as a beta for the Founding Collection. It ships only if it passes
independent usability and engineering review, and it can be held back without touching any
other resource.

Composer is **not a website builder**. It arranges four Labs components into one hero
section, shows that section at real device widths, and hands over one React file that
installs and builds in a fresh Next.js app like any other Labs component. Every choice a
visitor can make is listed in a registry we wrote. No visitor code runs anywhere.

Sections 1 to 8 describe the architecture. Section 9 is the beta readiness review, section 10
the verification table, section 11 what exists and what is proposed.

## 1. Moving parts

| File | Role |
|---|---|
| `src/labs/composer/registry.ts` | The controlled component registry: slots, parts, prop schemas, compatibility rules, glass materials, texture notes, source templates. Pure data and string assembly. |
| `src/labs/composer/schema.ts` | The composition document: type, presets, the strict parser for untrusted input, compatibility resolution, URL encoding. |
| `src/labs/composer/tokens.ts` | Colour pairs, accents, text faces; derived tokens (secondary ink, text on accent, hairlines) and WCAG 2 contrast. |
| `src/labs/composer/emit.ts` | The only functions that may put a value into generated source: `lit`, `num`, `hex`. |
| `src/labs/composer/section-css.ts` | One static stylesheet shared verbatim by the preview and every export. |
| `src/labs/composer/export.ts` | Assembles the `.tsx` file, the install commands and the requirement list, for either font source. |
| `src/labs/composer/Hero.tsx` | Renders a composition live with the shipped components (`@/labs/ui/*`, imported, never edited). |
| `src/app/preview/labs/playgrounds/composer/` | The workspace: `Composer.tsx` (state, history, canvas), `Inspector.tsx` (panels), `ExportSheet.tsx`, `Miniature.tsx` (drawn thumbnails), `controls.tsx`, `page.labs.tsx` (reads versions and file lists from the generated registry items on the server). |

Data flows one way: **URL or control → schema (validate, resolve) → composition → Hero
(preview) and export (source)**. The preview and the export read the same validated
composition, the same derived tokens and the same stylesheet; their markup is written twice
(JSX in `Hero.tsx`, a template in the registry) and kept in step by the shared `ac-*` class
names. A Node test renders both from the same document (§10).

## 2. The controlled registry

A **slot** is a position in the section. There are five:

| Slot | Optional | Parts |
|---|---|---|
| `background` | no | `caustic` (Caustic field, WebGL), `obsidian` (dark ground), `paper` (light ground). Solid grounds take a **texture**: none, rules, grid, columns (a twelve-column page with a baseline), elevation (a facade drawn in hairlines on a hatched ground line), halo (one ring of the accent with a bloom). Textures are CSS in the shared stylesheet. |
| `navigation` | yes | `mega-menu` (fixed example data), `none` |
| `headline` | no | `width-axis` (Width-axis headline): text, size, case, leading, tracking, motion, start and final axis settings |
| `glass` | yes | `optical` (Optical glass): line, button, label, link; refraction, dispersion, thickness, frost, bezel, sheen, profile, corner, tone; four material starting points (clear, crown, flint, etched). `sheen` (Optical glass 0.2.0) lights the bevel itself and is written into the export only when it is above 0, so files without it also build against 0.1.x |
| `layout` | no | `left`, `centre`, `split`, `editorial` (headline across the measure between a double rule and a hairline, the panel on the last five of twelve columns), `overlap` (the glass rises over the foot of the headline so the letters bend through its edge) |

Tokens (colour pair, accent, type width, running-text face) sit beside the slots.

Each **part** declares `type`, `slots`, `props` (number with range and step, enumeration with
an allowlist, text with a maximum length, optional pattern and `required`, boolean), the
shipped `component` it uses, `ground` for backgrounds, `gpu`, `requires` (compatibility rules
with a reason written for people) and `source(props, context)`, its template.

### Compatibility

Rules are data and resolution is generic (`resolve` in `schema.ts`). When a visitor changes a
slot, that slot wins: anything the new part requires is switched on (choosing Split or Overlap
turns on the glass); any other part whose requirement is now broken is replaced by the first
compatible part of its slot (turning the glass off while the layout is Overlap changes the
layout to Left). Every change is announced in words, and each choice shows its side effect
before it is made. Parsed URLs go through the same resolution, so a shared link can never
describe an impossible section. Ink is always the other colour of the pair, so dark ink on a
dark ground cannot be chosen.

## 3. The composition document

```json
{
  "v": 1,
  "tokens": { "pair": "graphite-paper", "accent": "#c23a1c", "width": 84, "face": "newsreader" },
  "parts": {
    "background": { "type": "paper", "props": { "texture": "columns" } },
    "navigation": { "type": "mega-menu", "props": { "brand": "Halden Press" } },
    "headline": { "type": "width-axis", "props": { "text": "Printed matter, set in daylight", "size": "xl", "case": "upper" } },
    "glass": { "type": "optical", "props": { "blur": 6, "radius": 0 } },
    "layout": { "type": "editorial" }
  }
}
```

- `v` is the format version. A parser accepts only versions it knows; anything else shows the
  starting composition with a note.
- **0.2.0 stays on format v1.** Every new prop and token has a default equal to what 0.1.0
  rendered (case as typed, leading 0.9, tracking -0.035em, dispersion 0.3, thickness 22,
  corner 2, convex profile, ground tone, sheen 0, Archivo running text), so a 0.1.0 link decodes to the
  same section. Field-level fallbacks in the parser are pinned to the 0.1.0 defaults (the Pool
  composition), so changing the starting composition reinterprets no link. One deliberate
  exception: the default brand of the navigation changed from "Northfold" to "Harrowfield" (first "Fallowmere", then "Harrowfield", renamed after name research and a clash with the main site)
  (lane D2: a registered company uses the old name), so a 0.1.0 link that kept the default
  brand now shows Harrowfield.
- Only props that differ from the part's defaults are written. The five presets encode to
  987 (Broadsheet), 916 (Launch), 886 (Elevation), 854 (Night desk) and 335 (Pool) characters.
- **In the URL:** `?c=<base64url of the JSON>`, plus `&view=tablet|phone|all`, which is view
  state and not part of the document.

### Parsing untrusted input (`decodeComposition`)

A shared link is untrusted. The parser caps the parameter at 3,000 characters and allows only
the base64url alphabet; decodes with a fatal UTF-8 decoder and parses once with `JSON.parse`;
reads only known keys through own-property checks (`__proto__`, `constructor` and extra
slots are ignored); rebuilds every value from the registry (unknown parts become the slot
fallback, enumerations are allowlisted, numbers are clamped and snapped, non-finite values
take the default, booleans must be booleans, colours must match `#rrggbb`, text is NFC
normalised and stripped of C0 and C1 controls, zero-width characters, separators and
bidirectional overrides, then cut by code point; the button link must be `#fragment` or a
same-site `/path`); and resolves compatibility. The result is always a complete, valid
composition. When a link cannot be used, the workspace shows a dismissible notice on the
canvas and announces it.

## 4. Tokens

| Token | Chosen as | Derived |
|---|---|---|
| Ink and paper | one of five curated pairs (obsidian and bone, graphite and paper, ink and titanium, umber and linen, basalt and limestone) | The background decides the ground; ink is the other colour. |
| Accent | any `#rrggbb` (seven suggestions, none a purple or blue glow) | Text on the accent is whichever colour of the pair contrasts more. |
| Type width | Archivo `wdth`, 75 to 125 | Navigation, line and button. The headline has its own axes. |
| Running text | Archivo or Newsreader (both SIL OFL 1.1) | The glass line. Display type is always Archivo, for its width axis. |
| Secondary ink, line, glow, veil | derived | As before. |

Tokens reach the section as custom properties on its `style`; the headline's leading and
tracking as `--ac-lead` and `--ac-track` on the headline wrapper. The stylesheet maps them onto
each component's documented theming properties, so no component is forked. Contrast ratios
(ink, secondary ink, text on accent) are shown with their WCAG grade in the Colour and type
panel, checked in the Checks list and written into the exported file.

## 5. The workspace

- **Layout.** Desktop: the title and the choices (five compositions, then the structure) on
  the left, the drafting table in the middle, the inspector on the right. The table is warm
  graphite with a dot grid rather than black, so light and dark compositions both read true.
  Phones and tablets: the title, then the preview pinned under the Labs header, its tools, the
  compositions as a sideways row, the structure as a tab row, the inspector; Full screen and
  Export are docked at the bottom in thumb reach. The DOM order is the phone order, so focus
  order matches what is seen on a phone.
- **Component selection.** The structure list names each slot and its current part. On the
  canvas, the Select pointer outlines the part under the pointer and a click selects its slot;
  the selected slot keeps an outline. Interact lets the parts respond (menus open, links are
  held and reported). Keyboard activation always reaches the part, so the composed menu stays
  keyboard-operable in either mode.
- **Device previews.** Desktop 1280 by 800, tablet 834 by 1112, phone 390 by 844, or all three
  side by side at one scale (the two copies are `inert`). Fit or 1:1. Each frame is labelled
  with its size and scale. The section lays itself out with container queries on its own
  width, so the frame shows what a page of that width would. Full screen opens the section at
  the window's own width in a modal dialog.
- **Controls.** Inspector panels group settings by purpose: content, typography (size, case,
  leading, tracking), motion (with a plot of the start and final settings on the width and
  weight axes, and Replay), material (four starting points drawn as chips), optics, tone,
  light; colour (pairs, accents, any colour), contrast, type. Textures and layouts are drawn
  tiles. Every control is native.
- **History.** Every change is one undo step (slider drags and typing coalesce). Undo, Redo
  and Reset are buttons; Control or Command with Z, Shift and Z, or Y work outside text fields.
  Reset returns to the starting composition, the desktop view (phone on phones), fit zoom,
  Google fonts and no guides, clears the URL, and is itself undoable.
- **Layout transitions.** Part, layout, preset, device, size and case changes move through a
  view transition where the browser has one: the navigation, headline and glass morph to
  their new places. The parts carry `view-transition-name` only while a transition runs, so
  at rest nothing in the section is isolated and the glass always sees what is behind it.
  Colour and texture changes apply at once. Reduced motion skips transitions.
- **Export.** A modal sheet in four steps: install (a table of components with version,
  licence, files the CLI writes and a link to each item file; the commands; the npm
  dependencies, which are none), fonts (Google Fonts at build or system fonts; the preview
  follows the choice), requirements, the file (download, copy, a line-numbered view, the
  MIT-0 note), and the share link as selectable text.
- **Checks.** Contrast, a warning when the glass sits on a plain ground with nothing to bend,
  the glass tier this browser draws (refract, frost or solid), GPU parts, long words on phones.

## 6. React export

`exportSource(doc, { fonts })` assembles `ComposedHero.tsx`:

- `"use client"`;
- a header comment: the composer version and the beta label, the parts, the
  `npx shadcn@latest add` commands for exactly the components used (and the local-file
  alternative while the registry address is unpublished), the font note, and the licence:
  "This generated file is provided under the MIT No Attribution licence (MIT-0). The Ascervon
  components it imports are MIT licensed." (lane D2);
- imports from the paths the shadcn CLI creates, `@/components/ascervon/<slug>/<File>`;
- with Google fonts, Archivo from `next/font/google` with `axes: ["wdth"]` as `--ac-archivo`,
  and Newsreader as `--ac-serif` when chosen; with system fonts, no font import at all;
- `TOKENS` (literal values), `SECTIONS` when the menu is used (example data, labelled), `CSS`
  (the shared stylesheet, rendered as React text in a `<style>` element);
- `export default function ComposedHero()`: a `<section>` with `data-*` attributes for layout,
  ground, texture and face, an `aria-hidden` texture layer when a texture is chosen, and the
  parts' JSX.

**Template rules** (enforced by `emit.ts`): every visitor string becomes a JSON string literal
inside a JSX expression container, with `<`, `>`, U+2028 and U+2029 escaped; numbers must be
finite; colours must match `#rrggbb`; no visitor value is placed in a comment, identifier,
class name or the stylesheet. The file is a string: copied, downloaded as a `Blob` or shown as
text, never evaluated, imported or rendered as markup in the browser.

### Fonts and independence (decision)

`next/font/google` downloads the font files during `next build` and then serves them from the
app; the browser never contacts Google. But the build needs network access to Google Fonts,
and it fails without it ("Failed to fetch Archivo from Google Fonts", verified in §10).

Two fallbacks were considered:

- **Local font files** (`next/font/local`): fully independent at build time, but the export is
  one text file and a shadcn registry item carries text files, so the woff2 files would have to
  be downloaded and placed by hand. A missing file fails the build, which makes "installs and
  builds unattended" worse, not better.
- **System fonts**: nothing to download, nothing to place, builds offline. The cost is
  typographic: the width axis only moves where the system face has one, so the headline
  animates weight but not width on most systems.

**Decision:** the export offers both, as an explicit choice in the export sheet. Google Fonts
at build is the default, because the width axis is the point of the headline and `npm
install` already needs the network. **System fonts** is the independent option: verified to
build with the network blocked. The section's stylesheet always falls back to the system stack,
so a font that fails to load at runtime degrades instead of breaking. The Google variant's
header explains how to self-host with `next/font/local` using the same variable names, for
teams that need both offline builds and Archivo.

## 7. Security

- **No visitor code execution.** Visitors choose from the registry; there is no field for
  code, CSS, class names or URLs with schemes. Nothing uses `eval`, `new Function`, dynamic
  `import()` of visitor input or `dangerouslySetInnerHTML`.
- **Strict parsing** of every URL value (§3), unchanged in 0.2.0 apart from new allowlists.
- **Escaping** of every string in generated source (§6).
- **Links in the preview do not navigate**, on the canvas and in full screen.
- **Nothing leaves the device.** No server storage, upload or analytics; the share link is
  the only persistence. The page reads component versions from the generated registry on the
  server and sends the client a few lines, not the sources.

## 8. Performance and accessibility

**Performance.** Only mounted parts run; an unused WebGL background never exists. The caustic
field uses `@/labs/lib/ascervon-gpu` (poster first, paused off screen, one still frame under
reduced motion, frame-rate cap). "All three" mounts three sections, so a caustic composition
runs three WebGL contexts there; single-device views run one. URL writes are debounced. The
export is memoised from the composition and the font choice.

**Accessibility.** Native controls (radio groups with roving focus, labelled ranges with
`<output>`, text inputs with counts and errors tied by `aria-describedby`, ARIA tabs for the
structure). Export and full screen are native modal dialogs (focus kept inside, Escape
closes, focus returns). Status messages go to one polite `role="status"` region; link notices
are a visible note. The preview headline is an `h2` (the page has its `h1`); preview frames are
named regions; the copies in "All three" are inert. Reduced motion: every part's still state,
no transitions, the Still box locked on. Contrast is computed and enforced in the glass;
contrast over a moving WebGL field cannot be measured by axe, so the veil behind the headline
there is a mitigation, not a measurement. On phones and tablets every control keeps a scroll
margin below the pinned preview.

## 9. Beta readiness (F-16D §4)

**Review N9** (second creative review: Night desk unfinished; the glass shows no refraction
on solid grounds). Problem: Night desk had no navigation, panel or button; the glass panel sat
over a scrim of the ground colour or a plain ground, so there was nothing behind it to bend.
Correction: Night desk now has its navigation, a serif line and a button over ruled umber; the
caustic scrim was moved behind the headline only, so the glass sits over open light; solid
grounds gained textures that run under the glass, and the Overlap layout puts the headline's
foot inside it; the four solid-ground presets light the bevel with Optical glass 0.2.0's `sheen`; the Checks list warns when the glass is placed on a plain ground and says which
tier the browser draws. Honest limit: on panels that hold text, the contrast floor keeps the
tint at roughly the opacity at which text stays at 4.5:1, so fine structure behind the glass is
dimmed; refraction is most visible at the bezel, over the caustic field and in Overlap.
Disposition: largely resolved in the third creative review, which recommends keeping the
Composer as an experimental beta.

**Review 3, R3** (text cropped by live previews). Problem: in Launch the glass card covered the
lower half of "in focus" (Overlap layout). Correction: Launch now uses the Centre layout, so the
card sits under the headline and the lit ring still passes behind the glass. Overlap stays
available as a deliberate choice; its description says it covers part of the words, and no
starting composition uses it. Rule: no starting composition places the glass over a headline
letter at desktop, tablet or phone width, checked automatically (§10). Disposition: corrected.

**Technical review 3** (passes the Composer as an experimental beta once M1 and M2 are fixed).

| Finding | Problem | Correction | Disposition |
|---|---|---|---|
| M1 · long headline words cut off | The headline sized from the container width alone and the section clips, so a long word ("Transformational") lost 147 px each side at desktop, in the preview and the export; the only guard was a letter count that spoke of phones. | The registry writes `--ac-word`, the longest word in em at its final width and weight (calibrated on Archivo with long real words), and the shared stylesheet caps the headline size so that word fits its column (`min()` with `cqi`, a column factor for Split), in the preview and every export. The check is now a measurement: hidden copies of the headline at 1280, 834 and 390 report any word past the section's edges, per device, with a "Fit the headline" fix, repeated in the export sheet. | Fixed |
| M2 · messages lost behind dialogs | Confirmations went to a status region that is inert while the export sheet or full screen is open. | Each dialog carries its own polite status region with the same message (download, copies, clipboard advice, held links). | Fixed |
| M3 · failing custom accent | A custom accent could export a 3.7:1 button with only a sidebar warning. | "Use the nearest accessible accent" (the accent mixed towards black or white by the smallest step that clears 4.6:1) in the Checks list, under the contrast table and at the top of the export sheet; the file header says "fails WCAG AA" when it does. Undoable. | Fixed |
| L9 · unpublished registry commands | The commands shown and copied used the planned registry address. | The local-file commands come first and are what Copy copies; the registry address sits under "Planned", marked as not working today. The file header follows the same order. | Fixed |
| L10 · phone selection off screen | Tapping a part selected a panel 900 px below. | On phones and tablets the chosen panel scrolls up under the pinned preview. | Fixed |
| L11 · Reset message | "Undo brings yours back" promised the view too. | "Undo brings your composition back." | Fixed |
| L12 · "Custom" material on first load | Broadsheet's glass matched no material. | Broadsheet's glass is now exactly Etched. | Fixed |
| L16 · arrows applied compositions | Browsing the five compositions with arrows replaced the work four times. | Manual activation: arrows move, Enter or Space applies. | Fixed |
| L13 · silent repair of bad fields; L14 · links encoded against the starting defaults; L15 · fixed `id="top"` and global class names in the export | Not changed in 0.2.0. L14 matters before any further default changes: encode against a frozen table of format-v1 defaults. | Deferred to the next Composer version, recorded here |

**Deferred: starting the Composer from a kit's colours.** Review N9 and review 3 asked for a
way to start from Fenwright or Halvarre colours. It is not in 0.2.0; it is deferred to the next
Composer version (§11) and the workspace's "What it is not" note says so.

**Compositions** (all made from the same four components):

| Preset | Ground and texture | Type | Glass | Layout |
|---|---|---|---|---|
| Broadsheet (the starting composition) | graphite on paper, twelve columns and a baseline | condensed capitals at XL, Newsreader line | etched, square | editorial |
| Launch | ink and titanium, a ring of sodium accent | wide Archivo at XL | flint, squircle, 28 px corner, under the headline | centre |
| Elevation | basalt on limestone, a drawn facade | wide and light at M, no motion | clear, chamfered, no button | left |
| Night desk | linen on umber, rules | pointer motion, Newsreader line | clear dark glass, high dispersion | split |
| Pool | bone on obsidian, caustic field | the 0.1.0 setting | crown | split |

Fictional names used: Halden Press (existing, citation answer), Datumvale (the mega-menu's
fictional brand, lane L5), Harrowfield (replaces Northfold, Fallowmere and Harrowfield), Larkspur & Vane (existing,
share-ready head). The Launch line names "the Datumvale model 4 survey scanner", a fictional product.

**Limitations, stated in the workspace** ("What it is not"): one section type with five slots,
no pages, no free placement; no custom code, CSS or markup; refraction only in Chromium-based
browsers (Firefox and Safari draw frosted glass); fixed example navigation data; no start from a brand kit's colours yet; nothing saved
except the link; export verified with Next.js 16.5 and React 19.3 only.

**Untested:** real devices (all checks ran in Playwright builds on Linux; Firefox and WebKit
builds there do not paint backdrop filters, so frost pixels were not inspected); Safari on iOS;
screen readers (structure was checked with axe and by keyboard only); React 18 and Next.js
releases other than 16.5; Windows high-contrast mode beyond the forced-colours rules.

**Recommendation:** ready for independent usability and engineering review as an experimental
beta. Do not list it outside Playgrounds until that review passes.

## 10. Verification (14 Dec 2026)

Final run against the shared dev server after its restart with a clean cache (earlier runs
used an isolated `next dev` on a copy of the branch, because the shared server's SSR bundle
for this route had stopped rebuilding), Playwright Chromium with SwiftShader WebGL, Firefox
and WebKit, with the components at their current versions (Optical glass, Caustic field,
Width-axis headline and Mega-menu all 0.2.0). Scripts and captures: `scratchpad/r2-L7/`.

| Area | What was checked | Result |
|---|---|---|
| Component selection | Clicking the headline and the glass on the canvas selects their slots; structure tabs move with arrow keys from the focused tab; part choices apply and announce | Pass in all three engines |
| Long headlines (M1) | "Transformational partnerships" and "Rechtsanwaltskanzlei Müller" in Launch, Broadsheet and Night desk: no letter outside the section at desktop, tablet or phone; no warning. A word that cannot fit (39 capital W) is reported as "cut off at desktop, tablet and phone width" with the fix offered | Pass |
| Messages in dialogs (M2) | With the export sheet open, "Saved ComposedHero.tsx." and "React source copied." are in a status region inside the dialog and in the accessibility tree; in full screen the held-link note is announced from the dialog | Pass |
| Accent correction (M3) | Launch with accent #2a6f5e: the fix is offered in Checks and in the export sheet; applying it gives #245f51 with the label at 4.5:1 or better, and the warning clears | Pass |
| Headline never covered | For each of the five presets at desktop, tablet and phone widths, the glass panel's box intersects none of the headline's letter boxes (15 of 15 clear); the same check finds 6 covered letters when Overlap is chosen, so it does detect overlap | Pass |
| Layout construction | Five presets apply with their layouts; removing the glass under Overlap moves the layout to Left and says why; undo restores both | Pass in all three |
| Typography | Case and leading controls reach the section (`data-case`, `--ac-lead`); headline text reaches the preview; running-text face switches | Pass in all three |
| Colour | Pair changes the ground token; contrast checks show no warnings on any preset (Broadsheet's accent was darkened to #c23a1c to clear 4.5:1) | Pass in all three |
| Responsive behaviour | No horizontal overflow at 1440 and 390; the phone opens on the phone device with the composition in the first screen; the export sheet fills a phone screen; "All three" shows three frames, two inert | Pass in all three |
| Preview accuracy | Full screen renders the section at the window width; the system-font choice changes the preview's font; the same composition built in a fresh app matches the preview (captures `present-1280-*` against `export-1280-*`) | Pass |
| Code export | The downloaded file is byte-identical to `exportSource` in Node for the same composition, for both font sources, in Chromium, Firefox and WebKit; MIT-0 header present | Pass |
| Dependency declarations | `npx shadcn@latest add` of the four local item files into a fresh app wrote nine component files and two runtime files (`ascervon-gpu`, `ascervon-motion`) and left `package.json` unchanged: no npm dependencies, as the export sheet states | Pass |
| Fresh-project compatibility | A new copy of the clean app (create-next-app plus `shadcn init`, Next 16.5.1, React 19.3.1, reset to its committed baseline): installed the four items at their current versions, added 13 routes (5 presets and a hostile document, each with both font sources, plus the file downloaded during the recorded session): `next typegen` then `tsc --noEmit` pass, `eslint` pass, `next build` pass with every route prerendered static; rendered at 1280 and 390 in all three engines with no console errors, no overflow and no injected elements; Archivo loaded in all 12 Google-font renders per engine | Pass (72 renders) |
| Independence | With the network blocked: the system-font exports build; adding one Google-font export fails with "Failed to fetch Archivo from Google Fonts". (The template's own Geist font was removed from that copy's layout for this test, since it also needs the network.) | As designed (§6) |
| Reset | Returns to Broadsheet on desktop and clears the URL; is undoable | Pass in all three |
| Share links | A link with composition and device reopens both | Pass in all three |
| Hostile and broken links | Broken base64, truncated JSON, unknown version, oversized parameter: starting composition with a visible note; hostile values (markup in the brand, `javascript:` link, `__proto__` layout, a script in `view`): no element injected, link kept at `#start`, view kept at desktop, no console errors. In Node, 68 assertions over presets, a 0.1.0 link, hostile input and eight broken links pass; the hostile export compiles, builds and renders its text literally | Pass |
| Accessibility | axe (wcag2a, wcag2aa, wcag21aa, wcag22aa) with no violations: default, each preset, the export dialog and "All three" at 1440; default, Launch and the export dialog at 390; keyboard reaches the composed menu in Select mode; Escape closes export and returns focus | Pass in all three |
| Reduced motion | Still is on and locked; changes apply without a view transition | Pass in all three |
| Console | No errors from the Composer in any engine. Firefox reports a hydration attribute mismatch from the Labs header's search input (`autoCapitalize="off"` normalised to "none"), present on every Labs page; relayed to its owner | Composer pass |
| Typecheck and lint | `npm run typecheck`, `npx eslint` on the Composer paths | Pass |

Suite totals: 57 of 57 checks in each of Chromium, Firefox and WebKit.

## 11. What exists and what is proposed

### The beta (implemented, 0.2.0)

One hero section from four components; three grounds with six textures; five layouts; full
typography, material and colour controls; five presets; a workspace with selection on the
canvas, three device frames and a side-by-side view, full screen, undo and redo, guides and a
still mode; an export sheet with install, fonts, requirements, the file and the share link.

### Proposed (not built)

These need a founder decision and should wait until the Founding Collection is released:

1. **Start the Composer from a kit's colours** (deferred to the next Composer version, as
   review 3 recommends): accept the OKLCH palette tool's `?import=` format, which the kits
   already read, as a pair and accent, so Fenwright or Halvarre palettes can start a
   composition. Raised in review N9; stated as not yet possible in the workspace.
2. **More section types and parts** (feature rows, footer, editorial; spectral edge or silk
   field backgrounds; a glass navigation bar; a motion slot fed by the easing tool).
3. **Multi-section pages** sharing one token set.
4. **Export targets:** a registry item for the composed section itself; a CSS-module variant.
5. **Format v2** with a migration from v1, if a prop changes meaning.
6. **Automated parity test** in CI (the manual version is in §10).

Out of scope permanently: free-form canvas editing, arbitrary CSS or code input, accounts,
server-side storage of compositions.
