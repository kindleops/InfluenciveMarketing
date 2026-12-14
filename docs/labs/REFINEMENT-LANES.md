# Refinement lanes (F-14D-REFINE): file ownership

Each lane may edit **only** the paths it owns. If a lane needs a change in another lane's
paths, it says so in its report; it does not make the change. Every lane follows
`docs/labs/BUILDER-BRIEF.md` (hard rules, banned copy, design, accessibility, checks) and
`docs/labs/DIRECTIVE-REFINEMENT.md`.

A dev server runs at `http://localhost:3000`, launched with `STAGE3_PREVIEW=on next dev`.
Do not start or stop it. Do not commit, push, deploy or publish.

| Lane | Owns |
|---|---|
| **R1 Home and discovery** | `src/app/preview/labs/page.tsx`<br>`src/app/preview/labs/_site/` files: `Home*`, `Featured.tsx`, `home.module.css`, `ResourceIndex.tsx`, `index.module.css`, `division.module.css`<br>new `src/app/preview/labs/_site/discovery/**`<br>division index pages `src/app/preview/labs/{ui,kits,sites,playgrounds}/page.tsx` (**not** `tools/page.tsx`)<br>new `src/app/preview/labs/collections/**`, `src/app/preview/labs/releases/**`<br>new `src/content/labs/collections.ts`<br>new `src/app/preview/labs/_site/favorites.ts` |
| **R2 Component pages** | `src/app/preview/labs/_site/ComponentPage.tsx`, `component-page.module.css`<br>new `src/app/preview/labs/_site/stage/**`<br>every `src/app/preview/labs/ui/*/` (Demo, Tutorial, page and their CSS)<br>shipped component files in `src/labs/ui/*/` only when a page feature needs it (patch-version bump, registry regenerated)<br>new `scripts/labs-measure.mjs` and `src/content/labs/measurements.generated.json` |
| **R3 Composer** | new `src/labs/composer/**`<br>new `src/labs/playgrounds/composer/item.json`<br>new `src/app/preview/labs/playgrounds/composer/**`<br>new `docs/labs/17-COMPOSER.md` |
| **R4 Brand launches** | `src/labs/kits/**`, `src/app/preview/labs/kits/fenwright/**`, `src/app/preview/labs/kits/halvarre/**`, `public/labs/kits/**`<br>The Fenwright site in `src/labs/sites/fenwright/**` only for launch-related previews |
| **R5 Tools and playground links** | `src/app/preview/labs/tools/**` (including the tools division page)<br>`src/labs/tools/**`<br>`src/app/preview/labs/playgrounds/optical-glass/**`, `src/labs/playgrounds/optical-glass/**`<br>`src/app/preview/labs/_site/tool-bench/**` |
| **R6 Infrastructure** | new `docs/labs/16-INFRASTRUCTURE.md`; scripts in the scratchpad only. **No changes to site code.** |
| **Lead** | Everything else:<br>• `LabsChrome`, `LabsHeader`, `labs.css`, `layout.tsx`, `url-state.ts`<br>• `src/labs/lib/**` (lanes may add new lib files, not edit existing ones)<br>• `scripts/labs-registry.mjs`, `labs-verify*`, `labs-package-site.mjs`, `labs-previews.mjs`, `labs-capture.mjs`<br>• the remaining docs |

## Cross-lane contracts (fixed now, so lanes can build against them)

- **Palette → Brand Studio (R5 emits, R4 accepts):** both kit pages accept
  `?import=<role>:<hex>,<role>:<hex>,…`. Roles: `primary`, `accent`, `ink`, `paper`, `neutral`.
  Each kit maps the roles onto its own palette, checks contrast as its customiser already
  does, and shows a dismissible notice: "Palette imported from the OKLCH tool".
- **Easing → motion components (R5 emits, R2 accepts):** the width-axis headline page
  accepts `?ease=<css easing>` (`cubic-bezier(…)` or `linear(…)`, validated and length-capped)
  and applies it. The shipped component gains an optional `easing` prop to support this.
- **Glass playground → optical glass component (R5):** already emits component JSX. Add a
  link to `/preview/labs/ui/optical-glass?…` using that page's existing URL keys (read its
  Demo).
- **Composer (R3) reads components through `src/labs/composer/registry.ts`,** which R3
  owns. R3 imports shipped components from `@/labs/ui/*` and never edits them.
- **Favourites (R1) are per device:** `localStorage` key `ascervon-labs:favorites`, a JSON
  array of catalogue `href`s, with every read and write in try/catch. R2 may show a
  favourite toggle on component pages by importing R1's `_site/favorites.ts` once it exists.
  If it doesn't exist yet, R2 leaves a TODO for the lead.
- **Preview images:** `/labs/previews/<kind>-<slug>.webp`, produced by the lead's script.
  Any lane may use them.
