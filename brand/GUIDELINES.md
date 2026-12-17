# Ascervon brand guidelines

**Status: approved by the founder, 16 December 2026. Final.** This replaces the Round I guidelines (the "Aperture" document). The creative exploration is closed: do not redesign, reinterpret or add alternative marks.

Identity: **Lumen Ray** symbol · **Axis** wordmark · **Axis Text** small-size cut.
Tagline: BUILD. AUTOMATE. GROW.

---

## 1. Two layers of one identity

| Layer | What it is | Where it is used |
|---|---|---|
| **Corporate (functional)** | The flat, one-colour vector symbol and lockups in this folder. | Website, product and portal UI, documents, proposals, signage, social avatars, favicons, app icons, legal and financial material. **This is the logo.** |
| **Cinematic (expressive)** | The same symbol rendered as black metal, titanium and cobalt light; the brand reveal film. | Campaigns, launch, hero imagery, presentations, events, motion. Never as a substitute for the logo, never at small sizes, never inside UI chrome. |

Every cinematic image must be built from the exact master geometry. Its last frame or its sign-off is always the flat lockup.

## 2. The symbol: Lumen Ray

A solid, flat-crowned A. A single ray of light enters as a hairline inside the form, widens as it climbs and exits through the right edge. The open portal beneath forms the A.

- Geometry: `brand/source/symbol.json` (240-unit design box). Proportion: width = 1.0315 × height.
- One closed outline, no holes, one colour. Never add strokes, gradients, outlines or a second colour to the corporate symbol.
- The only change from the Round III drawing: the 0.5-unit stub where the ray begins was closed to a single point (vector cleanliness; invisible at every size).

## 3. The wordmark: Axis and Axis Text

ASCERVON in extended capitals with broad-nib contrast: the left diagonal of the A is thin and the right thick; the V reverses it. Every letter is constructed geometry. **No font is used, and the name must never be retyped in a typeface to stand in for the wordmark.**

| Cut | Use | Minimum |
|---|---|---|
| **Axis** (primary) | Lockups where the symbol is 40 px tall or more; print where the cap height is 4 mm or more. | Cap height 14 px / 4 mm |
| **Axis Text** (small-size cut) | Navigation, footers, app chrome, small print. Same skeleton with heavier thin strokes (14.5 / 9.0 against 16.0 / 5.6). | Cap height 6 px / 2 mm |

Switch to Axis Text whenever Axis would fall below its minimum. The site does this automatically (`Wordmark` in `src/components/brand/BrandMark.tsx` switches under a 40 px symbol).

Round letters (C, O, S) overshoot cap height and baseline by about 1%. This is intentional; never trim it.

## 4. Configurations

All proportions are in units of **symbol height = 1**. They are encoded in `brand/source/build_identity.py` and `brand/source/identity.json`.

| Configuration | Construction | Files |
|---|---|---|
| **Horizontal** (primary) | Wordmark cap height 0.36; gap 0.30; caps centred on the symbol, then lowered 0.02 for optical centre. | `logo/*/ascervon-horizontal-*` |
| **Horizontal, small** | As above with Axis Text. | `logo/*/ascervon-horizontal-small-*` |
| **Stacked** | Symbol over wordmark; cap height 0.227; gap 0.394; centred. | `logo/*/ascervon-stacked-*` |
| **Symbol only** | Avatars, favicons, app icons, watermarks, when the name is present elsewhere. | `logo/*/ascervon-symbol-*` |
| **Wordmark only** | When the symbol is already prominent nearby, or space is very wide and shallow. | `logo/*/ascervon-wordmark-*` (Axis), `ascervon-wordmark-small-*` (Axis Text) |

Never rebuild a lockup by hand: use the files, or regenerate them.

## 5. Clear space and minimum sizes

**X = the wordmark's cap height in the lockup** (0.36 × symbol height in the horizontal lockup).

- Lockups: keep at least **1X** clear on every side.
- Symbol alone: keep at least **0.25 × symbol height** clear on every side.

| Configuration | Digital minimum | Print minimum |
|---|---|---|
| Symbol | 16 px tall | 5 mm tall |
| Horizontal (Axis) | symbol 40 px tall | symbol 12 mm tall |
| Horizontal, small (Axis Text) | symbol 18 px tall | symbol 6 mm tall |
| Stacked | symbol 64 px tall | symbol 18 mm tall |

Verified at real sizes: favicon 16/32/48 px, navigation (symbol 26 px, Axis Text), iOS icons 29–1024 px. At 16 px the ray reads as a notch; the A and portal stay clear.

## 6. Colour

| Name | Hex | RGB | Role |
|---|---|---|---|
| **Obsidian** | `#08090A` | 8 9 10 | Primary ground. Logo colour on light grounds. |
| **Ivory** | `#F4F5F7` | 244 245 247 | Logo colour on dark grounds. Primary text on dark. |
| Void | `#040506` | 4 5 6 | Deepest ground (site, cinematic). |
| Graphite | `#1B1C20` | 27 28 32 | Surfaces, cards. |
| Silver | `#C7CEDB` | 199 206 219 | Secondary text, metal highlights. |
| **Cobalt** | `#5B7CFF` | 91 124 255 | Accent and light. The colour of the ray in cinematic work. |
| Cyan | `#7FE0FF` | 127 224 255 | Secondary accent, sparingly. |
| Violet | `#9B8CFF` | 155 140 255 | Secondary accent, sparingly. |

**Logo colour variants** (each in SVG, PDF and PNG):

- `ivory` and `obsidian`: the standard pair for screens.
- `white` and `black`: pure #FFFFFF / #000000 for single-colour production (foil, engraving, embroidery, one-colour print, fax/stamp). For offset print ask for 100K black, not rich black.
- `reversed`: ivory on an obsidian field, clear space included.
- `positive`: obsidian on a white field, clear space included.

The corporate logo is always one solid colour: ivory, obsidian, white or black. Cobalt is never a logo colour; it is light, used in cinematic and accent roles only.

Contrast: ivory on obsidian ≈ 18:1; obsidian on white ≈ 20:1.

## 7. Typography (interface and documents)

The wordmark is drawn, not typeset. Around it:

- **Inter** (variable, with optical sizes): headings at weight 520 with tight tracking; body at 400. OFL 1.1.
- **Geist Mono**: labels, eyebrows, data, the tagline. Uppercase, tracking +0.14 em. OFL 1.1.
- **Instrument Serif / Newsreader**: editorial accents only, as already used on the site. OFL 1.1.

Do not set "ASCERVON" in any of these to imitate the logo. In running text write **Ascervon** (capital A, the rest lowercase).

## 8. Ascervon Labs and division architecture

Ascervon uses a **branded-house** model: one symbol and one wordmark for every division.

- Division lockup = the parent lockup, then a vertical rule, then the division name in the same wordmark cut at the same cap height.
- Rule: weight 0.056X; it runs 0.32X past the cap height and the baseline so it can never read as a letter; space 0.95X on each side.
- Files: `labs/*/ascervon-labs-horizontal-*`, `ascervon-labs-horizontal-small-*` (Axis Text), `ascervon-labs-stacked-*`.
- Social avatar for Labs: the same symbol (`social/ascervon-labs-profile-1080.png`). Divisions never get their own symbol, colour or typeface.
- New divisions: add the name to `wordmark_axis.py` and to the generator, using only the existing letter construction. The letters L and B were added for LABS on the same rules; any new letters need the same care and a review against A, R and V.

## 9. Acceptable treatments

- The flat logo in ivory, obsidian, white or black on a plain ground with enough contrast.
- On photography or cinematic imagery: ivory on dark, quiet areas only; never over busy detail.
- Blind emboss, deboss, foil, laser engraving, machined relief and signage in metal: from the vector masters.
- Cinematic expression: black metal, machined titanium, polished platinum, optical glass, with cobalt light held in the ray and the portal. Studio-lit, architectural settings. No particles, lens flares or gaming effects.

## 10. Prohibited

1. Redrawing, simplifying, "modernising" or tracing the symbol or the wordmark.
2. Retyping ASCERVON in a font.
3. Changing the ray: its angle, taper, length, or where it enters or exits.
4. Closing, filling or recolouring the portal or the ray, or putting light in them in the corporate logo.
5. Stretching, condensing, skewing, rotating or mirroring.
6. Rearranging the lockups, changing their proportions, or adding a tagline inside the lockup.
7. Outlines, strokes, drop shadows, glows, bevels or gradients on the corporate logo.
8. Two-colour logos, or cobalt as a logo colour.
9. Placing the logo on low-contrast or busy grounds.
10. Using Axis below its minimum instead of Axis Text.
11. Giving a division its own symbol, colour or typeface.
12. Using a cinematic render where the logo is required (favicons, navigation, documents, legal).

## 11. Files

```
brand/
  GUIDELINES.md            this document
  source/                  master geometry and generators (rebuild everything from here)
    symbol.json            Lumen Ray outline
    wordmark_axis.py       constructs Axis, Axis Text, LABS  -> wordmarks.json
    build_identity.py      builds every export               -> identity.json (paths for code)
    tagline.json           outlined tagline (Inter, OFL), social images only
  logo/{svg,pdf,png}/      symbol, wordmark, wordmark-small, horizontal, horizontal-small, stacked
                           x black, white, obsidian, ivory (+ reversed, positive for symbol/horizontal/stacked)
  labs/{svg,pdf,png}/      Ascervon Labs lockups, same variants
  web/                     favicon.svg/.ico/16/32/48, apple-touch-icon, PWA icons, manifest,
                           nav-logo and footer-logo (ivory/obsidian), og-image 1200x630
  app-icons/               iOS 1024 (dark, light), macOS 1024, Android Play 512, adaptive foreground 432
  social/                  profile 1080/400 (Ascervon, Labs), LinkedIn cover, X header, OG images
  cinematic/renders/       approved Lumen Ray renders (2048 px hero, 800 px materials, sample signage and card)
  cinematic/motion/        brand reveal MP4 (6.5 s), poster and storyboard
  cinematic/source/        Blender Cycles scene script and compositing script used for the above
```

SVGs are true vector outlines (no embedded images). PDFs are vector, RGB. PNGs are transparent unless named reversed/positive or used as icons and social images.

To regenerate: `cd brand/source && python3 wordmark_axis.py wordmarks.json && python3 build_identity.py ..` (needs Python 3 with shapely and Pillow, and `rsvg-convert`). Then copy `identity.json` paths into `src/components/brand/mark.ts` (see HANDOFF.md).

## 12. Open items

- **Type finishing.** Axis was constructed in code. Before large-format or permanent use (signage, engraving), a type designer should review the S curve, round-letter overshoot and spacing. No change to the design: refinement only.
- **Trademark.** Preliminary desk research only. No clearance has been done. See HANDOFF.md.
- **Print colour.** CMYK and Pantone references are not yet specified; match by printer proof against Obsidian and Ivory, and use 100K for black.
