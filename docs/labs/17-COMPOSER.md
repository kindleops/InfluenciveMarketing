# 17 · Ascervon Composer

Status: **architecture, plus a small proof of concept** (directive F-14D-REFINE §04). The proof
of concept is playground **P2** at `/preview/labs/playgrounds/composer`, version 0.1.0,
composition format v1. It is incremental work under §10: it ships only if it costs the
Founding Collection nothing, and it can be held back without touching any other resource.

Composer is **not a website builder**. It combines a handful of compatible Ascervon parts
into one section, shows that section at real device widths, and hands over a React file
that installs and builds like any other Labs component. Everything a visitor can choose is
listed in a registry we wrote. No visitor code runs anywhere.

Sections 1 to 8 describe the architecture. Section 9 separates what the proof of concept
does today from what is proposed.

## 1. Moving parts

| File | Role |
|---|---|
| `src/labs/composer/registry.ts` | The controlled component registry: slots, parts, prop schemas, compatibility rules, source templates. Pure data and string assembly. |
| `src/labs/composer/schema.ts` | The composition document: type, defaults, presets, the strict parser for untrusted input, compatibility resolution, URL encoding. |
| `src/labs/composer/tokens.ts` | Colour pairs, accent, type width; derived tokens (secondary ink, text on accent, hairlines) and WCAG 2 contrast. |
| `src/labs/composer/emit.ts` | The only functions that may put a value into generated source: `lit`, `num`, `hex`. |
| `src/labs/composer/section-css.ts` | One static stylesheet shared verbatim by the preview and every export. |
| `src/labs/composer/export.ts` | Assembles the `.tsx` file and the install commands. |
| `src/labs/composer/Hero.tsx` | Renders a composition live with the shipped components (`@/labs/ui/*`, imported, never edited). |
| `src/app/preview/labs/playgrounds/composer/` | The playground page: stage, controls, export. |

Data flows one way: **URL or control → schema (validate, resolve) → composition → Hero
(preview) and export (source)**. The preview and the export read the same validated
composition, the same derived tokens and the same stylesheet, so they cannot drift apart on
values; their markup is written twice (JSX in `Hero.tsx`, a template in the registry) and is
kept in step by the shared class names (`ac-*`).

## 2. The controlled registry

A **slot** is a position in a section. The proof of concept has five:

| Slot | Optional | Parts |
|---|---|---|
| `background` | no | `caustic` (Caustic field, U3, WebGL), `obsidian` (solid dark ground), `paper` (solid light ground) |
| `navigation` | yes | `mega-menu` (Mega-menu, U12, fixed example data), `none` |
| `headline` | no | `width-axis` (Width-axis headline, U7) |
| `glass` | yes | `optical` (Optical glass, U2, with a line and an optional primary button), `none` |
| `layout` | no | `left`, `centre`, `split` |

Tokens (colour pair, accent, type width) sit beside the slots, not in one.

Each **part** declares:

- `type` and `slots`: its identifier and the slots it may occupy. In the proof of concept
  each part has one slot; the field exists so a later part (for example a glass bar) can
  sit in both `navigation` and `glass`.
- `props`: a schema per prop, one of
  - `number` with `min`, `max`, `step`, `default` (values are clamped, then snapped to the
    step);
  - `enum` with an allowlist of options;
  - `text` with `maxLength`, an optional allowlist `pattern` and `required` (empty
    required text falls back to its default in the output);
  - `boolean`.
- `component`: the shipped component it uses (`slug`, file, exports), which also gives the
  install command and import path.
- `ground` (backgrounds only): whether the dark or the light colour of the pair is the
  ground, so text and glass tint follow without a separate setting.
- `gpu`: true for parts that run on the GPU.
- `requires`: compatibility rules, each "this part needs one of these parts in that slot",
  with a reason written for people.
- `source(props, context)`: the source template. It returns imports, module-level
  declarations (`hoist`) and JSX, assembled from validated values through `emit.ts`.

### Compatibility

Rules are data, and resolution is generic (`resolve` in `schema.ts`). When a visitor
changes a slot, that slot wins:

1. anything the new part requires is switched on in its slot (choosing **Split** turns on
   the glass panel, because a split needs a second column);
2. any other part whose requirement is now broken is replaced by the first compatible part
   of its slot (turning the glass off while the layout is Split changes the layout to
   Left).

Every change is announced in the status line in words ("Layout changed from Split to Left:
a split needs the glass panel for its second column."), and the control shows the side
effect before it is chosen. Parsed URLs go through the same resolution, so a shared link can
never describe an impossible section.

The pair-and-ground model removes a whole class of conflicts by design: there is no way to
put dark ink on a dark ground, because ink is always the other colour of the pair.

## 3. The composition document

```json
{
  "v": 1,
  "tokens": { "pair": "obsidian-bone", "accent": "#f2d25c", "width": 100 },
  "parts": {
    "background": { "type": "caustic", "props": { "intensity": 0.55, "seed": 7 } },
    "navigation": { "type": "mega-menu", "props": { "brand": "Northfold" } },
    "headline": { "type": "width-axis", "props": { "text": "Light, held in place" } },
    "glass": { "type": "optical" },
    "layout": { "type": "split" }
  }
}
```

- `v` is the format version. A parser accepts only versions it knows; anything else shows
  the default composition with a note. A future v2 gets a migration function from v1, never
  a silent reinterpretation.
- Only props that differ from the part's defaults are written, so links stay short (the
  three presets encode to 312, 756 and 452 characters).
- **In the URL:** `?c=<base64url of the JSON>`, plus `&view=tablet|phone` for the preview
  width, which is view state and not part of the document.

### Parsing untrusted input (`decodeComposition`)

A shared link is untrusted. The parser:

1. caps the parameter at 3,000 characters and allows only the base64url alphabet;
2. decodes with a fatal UTF-8 decoder and parses once with `JSON.parse` (no reviver, no
   evaluation);
3. reads only known keys, through own-property checks, so `__proto__`, `constructor` and
   extra slots are ignored;
4. rebuilds every value from the registry: unknown parts become the slot default, enums are
   allowlisted, numbers are clamped and snapped (non-finite values take the default),
   booleans must be booleans, colours must match `#rrggbb`, text is NFC-normalised, stripped
   of C0 and C1 controls, zero-width characters, line and paragraph separators and
   bidirectional overrides, and cut to its maximum length by code point, and patterned text
   (the button link) must match its allowlist (`#fragment` or a same-site `/path`, never a
   scheme or `//host`);
5. resolves compatibility.

The result is always a complete, valid composition. Notes explain when a link could not be
used. These rules were exercised with hostile input (script tags, `javascript:` links,
`__proto__`, infinities, bidirectional overrides, truncated JSON, unknown versions); see
§10.

## 4. Tokens

| Token | Chosen as | Derived |
|---|---|---|
| Ink and paper | one of four curated pairs (dark and light) | The background decides the ground; ink is the other colour. |
| Accent | any `#rrggbb` (six suggestions, none a purple or blue glow) | Text on the accent is whichever colour of the pair contrasts more. |
| Type width | Archivo `wdth`, 75 to 125 | Applies to the navigation, the line and the button. The headline has its own axis settings. |
| Secondary ink | derived | The furthest mix towards the ground that still reaches 4.6:1. |
| Line, glow, veil | derived | Ink or ground as `rgb()` with alpha. |
| Spacing | fixed scale in the stylesheet | Gutters and padding use `clamp()` with container units, so they follow the section's own width. |

Tokens reach the section as CSS custom properties on its `style` (`--ac-ground`, `--ac-ink`,
`--ac-ink-2`, `--ac-line`, `--ac-accent`, `--ac-on-accent`, `--ac-glow`, `--ac-veil`,
`--ac-wdth`). The section maps them onto each component's documented theming properties
(`--a-ink`, `--a-field`, `--a-accent`, `--a-display-font`, `--a-glass-pad`, and so on), so
no component is forked. Contrast ratios are shown live in the Checks list and written into
the exported file's token comment, including when a chosen accent falls below 4.5:1 for its
label (it is reported, not hidden).

## 5. Responsive preview

The stage holds a device frame at a logical width (desktop 1280 by 800, tablet 834 by 1112,
phone 390 by 844), scaled down to fit with a transform. The section's layout uses
**container queries** on itself (`container-type: inline-size`), not media queries, so the
frame shows exactly what a real page of that width would. The Mega-menu already collapses
by container width at 900 px; the split layout stacks below 880 px, so a tablet in portrait gets the stacked composition. The frame's transform
also makes it the containing block for anything fixed inside it, so the Mega-menu's phone
sheet opens inside the device, not over the page.

## 6. React export

`exportSource(doc)` assembles one file, `ComposedHero.tsx`:

- `"use client"` (the Mega-menu takes a render function);
- a header comment with the parts, the `npx shadcn@latest add` commands for exactly the
  components used, the local-file alternative while the registry address is unpublished, and
  the licence note;
- imports from the paths the shadcn CLI creates, `@/components/ascervon/<slug>/<File>`;
- Archivo from `next/font/google` with `axes: ["wdth"]`, exposed as `--ac-archivo`;
- `TOKENS` (literal values) and, when the Mega-menu is used, `SECTIONS` (the example data,
  labelled fictional);
- `CSS`, the shared stylesheet, rendered in a `<style>` element (React text, not
  `dangerouslySetInnerHTML`);
- `export default function ComposedHero()`, a `<section>` with `data-*` attributes for
  layout, ground and texture, and the parts' JSX.

**Rules for templates**, enforced by `emit.ts`:

- every visitor string becomes a JSON string literal inside a JSX expression container
  (`{"..."}`, never a bare JSX attribute string, which would not process escapes), with
  `<`, `>`, U+2028 and U+2029 escaped as well;
- numbers must be finite (anything else throws, so a bug cannot emit `NaN` or an
  expression);
- colours must match `#rrggbb`;
- no visitor value is ever placed in a comment, an identifier, a class name or the
  stylesheet.

The generated file is a string. It is copied, downloaded as a `Blob`, or shown in a `<pre>`;
it is never evaluated, imported or rendered as markup in the browser.

## 7. Security

- **No visitor code execution.** Visitors choose from the registry; there is no field for
  code, CSS, class names or URLs with schemes. Nothing uses `eval`, `new Function`, dynamic
  `import()` of visitor input or `dangerouslySetInnerHTML`.
- **Strict parsing** of every URL value (§3).
- **Escaping** of every string in generated source (§6).
- **Links in the preview do not navigate:** clicks on links inside the frame are held, and
  the status line says where the link would go in the exported page.
- **Nothing leaves the device.** No server storage, no upload, no analytics; the share link
  is the only persistence.

## 8. Performance and accessibility

**Performance**

- Only mounted parts run: an unused background is not rendered, so its WebGL context never
  exists.
- The Caustic field uses `@/labs/lib/ascervon-gpu`: CSS poster first, paused off screen and
  in hidden tabs, one still frame under reduced motion, frame rate capped.
- URL writes are debounced (400 ms) because Safari limits `history.replaceState`.
- The export is computed with `useMemo` from the composition, not on every keystroke of
  unrelated state.

**Accessibility**

- Native controls throughout: radio groups with roving focus and arrow keys, labelled range
  inputs with their values in `<output>`, text inputs with counts and error messages tied by
  `aria-describedby`, ARIA tabs for the slots.
- Every component keeps its own keyboard model inside the preview (the Mega-menu's
  disclosure pattern, Escape, the phone sheet's focus loop).
- Status messages (compatibility changes, copies, downloads, held links) go to one polite
  `role="status"` region.
- **Reduced motion:** the system setting is honoured by every part. A "Still" toggle shows
  the designed still state on demand (caustic still frame, final headline setting, fixed
  glass light), and discrete changes skip their view transition.
- The preview headline is an `h2` (the page has its own `h1`) and the preview navigation has
  its own landmark name; the export uses `h1` and "Main".
- Contrast is computed, shown and exported (§4). Over the caustic field a scrim of the
  ground rises behind the copy (an ellipse behind it in the centre layout) and a veil sits
  behind the navigation. Contrast over a moving WebGL field cannot be measured by axe, so
  this is a mitigation, not a measurement.
- On screens up to 900 px wide the preview stays pinned under the Labs header while the
  controls scroll beneath it, and focused controls keep a scroll margin so they are never
  hidden behind it.

## 9. What exists and what is proposed

### The proof of concept (implemented, 0.1.0)

- One hero section: 3 backgrounds, Mega-menu or none, width-axis headline, optical glass
  panel with line and optional button or none, 3 layouts, 4 colour pairs, any accent, type
  width.
- Three presets (Pool, Gallery, Night desk), each an ordinary composition.
- Live preview at desktop, tablet and phone widths, a "Show slots" overlay naming each
  part, a "Still" toggle, replay of the headline's entry.
- Copy React source, download `ComposedHero.tsx`, copy share link, reset.
- Install commands for exactly the components used.
- Checks: contrast of ink, secondary ink and the button label; GPU parts mounted; long-word
  warning for phones.

### Proposed (not built)

These need a founder decision and should wait until the Founding Collection is released:

1. **More section types:** feature rows, pricing, footer, editorial, using C5 parts as they
   ship. Each type is a set of slots with its own layouts.
2. **More parts per slot:** spectral edge or silk field backgrounds (C1), a glass navigation
   bar, a motion slot driven by the easing tool's `linear()` output (the R5 contract).
3. **Multi-section pages:** a vertical list of sections sharing one token set; export as a
   page plus one file per section.
4. **Token import:** accept the OKLCH palette tool's `?import=` format (the R5 to R4
   contract) as a pair and accent.
5. **Export targets:** a shadcn registry item for the composed section itself, so
   `npx shadcn add` installs the section and its dependencies in one step; a CSS-module
   variant of the stylesheet.
6. **Format v2** with a migration from v1, if parts gain props that change meaning.
7. **Automated parity test:** render the export in a headless clean app and compare it with
   the preview by screenshot, in CI.

Out of scope permanently: free-form canvas editing, arbitrary CSS or code input, accounts,
server-side storage of compositions.

## 10. Verification (14 Dec 2026)

- **Parser and export, in Node** (the composer modules bundled with esbuild into the
  scratchpad): all three presets round-trip through the URL encoding unchanged; a hostile
  document (markup in the brand name, `javascript:` button link, `__proto__` as a part type,
  infinities and strings for numbers, bidirectional overrides, an extra slot) parses to a
  valid composition with every value clamped, allowlisted or defaulted, and its exported
  source contains the hostile text only as escaped string literals; broken base64, broken
  JSON, unknown versions and arrays all fall back to the default with a note.
- **Clean-app build:** exports of three compositions (Pool: caustic, Mega-menu, split;
  Gallery: paper with grid, Mega-menu, centre; Night desk: obsidian with rules, no
  navigation, no glass, left) were placed in a copy of the clean verification app after
  installing the four items from their local registry files with
  `npx shadcn@latest add <file> -y`. `tsc --noEmit`, `eslint` and `next build` passed, all
  three routes prerendered as static, and the built pages rendered with Archivo's width
  axis and no console errors at 1440 and 390.
- **Parity:** the file the playground downloads is byte-identical to the file `exportSource`
  produces in Node for the same composition, and identical across Chromium, Firefox and
  WebKit.
- **A hostile export compiles and renders as text:** the hostile document above was exported,
  built and rendered in the clean app; the brand reads literally `"}</a><img src=x onerror`,
  no image element exists and the button keeps `#start`.
- **The playground** (Playwright: Chromium with SwiftShader WebGL, Firefox, WebKit; 1440 and
  390 wide): no console errors, no horizontal overflow, axe-core reports no violations for
  each preset at both widths in all three engines; keyboard traversal reaches every control,
  the slot tabs and radio groups move with the arrow keys, and the composed Mega-menu opens
  with Down and closes with Escape inside the preview; shared links reopen the same
  composition and preview width; reset clears the URL; reduced motion shows the still state.
