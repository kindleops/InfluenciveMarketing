# Appendix C: Component library landscape (sources)

Compiled 13 Dec 2026 by a research pass for this plan; summarised in doc 01. Proprietary sources were read to understand licences and patterns only. Nothing from them is in this repository.

Research date: 2026-12-13. Every claim links to its source. "Not verified" means I could not confirm it from a primary source during this session.

Method notes:
- Licences were read directly from each repo's LICENSE file on `raw.githubusercontent.com`.
- The GitHub REST API was blocked in this environment. Star counts therefore come from the GitHub repo web page, as GitHub displays them (rounded, e.g. "54.2k"), read on 2026-12-13.
- Accessibility spot checks used the published shadcn-registry JSON of each library (the `content` field holds the component source). "reduce" means the source mentions `prefers-reduced-motion`, `motion-reduce:` or similar. I counted matches. I did not run the components or test them with a screen reader.
- Shadertoy's own terms page returned HTTP 403, so its default licence is only confirmed by secondary sources (see section 1.16).

---

## 1. Platform profiles

### 1.1 shadcn/ui
- **What it is:** The site calls itself "a set of beautifully-designed, accessible components and a code distribution platform" and says "This is not a component library. It is how you build your component library." ([docs](https://ui.shadcn.com/docs))
- **Distribution:** Copy into your project through the `shadcn` CLI. The `add` argument takes a "name, url or local path to component" ([CLI docs](https://ui.shadcn.com/docs/cli)). Namespaced items install as `shadcn add @acme/button` ([namespaces](https://ui.shadcn.com/docs/registry/namespace)).
- **Stack:** Tailwind CSS (Tailwind v4 changelog entry, Feb 2025). Primitives are Radix or Base UI. The changelog has "Base UI Documentation" (Jan 2026), "Blocks for Radix and Base UI" (Feb 2026) and "Base UI as the Default" (Jul 2026) ([changelog](https://ui.shadcn.com/docs/changelog)).
- **Licence:** MIT ([LICENSE.md](https://github.com/shadcn-ui/ui/blob/main/LICENSE.md)).
- **Tiers:** Free. No paid tier found.
- **Stars:** 131k on the Star button (130.5k in About), as read on 2026-12-13 ([repo](https://github.com/shadcn-ui/ui)).
- **AI integration:** An MCP server that can browse, search and install from any configured registry. Set it up with `pnpm dlx shadcn@latest mcp init --client claude`. The docs list Claude Code, Cursor, VS Code/Copilot and Codex as clients ([MCP docs](https://ui.shadcn.com/docs/mcp)). Changelog: "MCP" (Apr 2025), "shadcn CLI 3.0 and MCP Server" (Aug 2025) ([changelog](https://ui.shadcn.com/docs/changelog)).
- **Accessibility:** Inherits the behaviour of its Radix or Base UI primitives (see 1.13 and 1.15). I did not audit it separately.
- **Visual signature:** Neutral greys, `new-york` style, rounded-md borders, Geist-style sans type. It is now the default look of AI-generated React apps. This is an observation, not a sourced claim.
- Registry format details are in section 6.

### 1.2 React Bits
- **What it is:** Animated React components and backgrounds. The README says "215+ free animated components and backgrounds for React". Each component "comes in four flavors": JS or TS, styled with CSS or Tailwind ([repo](https://github.com/DavidHDev/react-bits)).
- **Distribution:** shadcn CLI (`npx shadcn@latest add @react-bits/SplitText-TS-TW`), jsrepo, or manual copy ([repo](https://github.com/DavidHDev/react-bits)). It is listed in the shadcn directory as `@react-bits` → `https://reactbits.dev/r/{name}.json` ([registries.json](https://ui.shadcn.com/r/registries.json)).
- **Stack:** The repo `package.json` lists gsap, @gsap/react, motion, three, @react-three/fiber, @react-three/drei, ogl, matter-js, tailwindcss, among others ([package.json](https://github.com/DavidHDev/react-bits/blob/main/package.json)). Per item: `SplitText` depends on `gsap` and `@gsap/react` ([item JSON](https://reactbits.dev/r/SplitText-TS-TW.json)). `Aurora` lists no dependencies and imports only React ([item JSON](https://reactbits.dev/r/Aurora-TS-TW.json)).
- **Licence:** **MIT + Commons Clause License Condition v1.0**. Commercial use inside an app, website or product is allowed. You may not "sell, sublicense, or redistribute the components themselves – whether alone, in a bundle, or as a ported version". The same applies to its tools and exports ([LICENSE.md](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md)). This is **not** an OSI open-source licence. A rival library that ports its components would breach it.
- **Paid:** The repo page advertises a separate Pro product. I did not verify its price.
- **Stars:** 54.2k, as read on 2026-12-13 ([repo](https://github.com/DavidHDev/react-bits)).
- **Accessibility spot check:** `Aurora` reads `matchMedia('(prefers-reduced-motion: reduce)')`, skips the intro and freezes motion, and marks its canvas `aria-hidden="true"`. `SplitText` checks the same media query ([Aurora JSON](https://reactbits.dev/r/Aurora-TS-TW.json), [SplitText JSON](https://reactbits.dev/r/SplitText-TS-TW.json)). This is better than many peers. Older versions may have behaved differently; not verified.
- **Signature:** WebGL backgrounds (aurora, silk, particles), split or scrambled text, click sparks.

### 1.3 Magic UI and Magic UI Pro
- **What it is:** The docs say "Magic UI is a collection of re-usable components that you can copy and paste into your web apps", aimed at landing pages ([docs](https://magicui.design/docs)).
- **Distribution:** shadcn CLI, e.g. `pnpm dlx shadcn@latest add @magicui/marquee` ([marquee docs](https://magicui.design/docs/components/marquee)). Directory URL `https://magicui.design/r/{name}` ([registries.json](https://ui.shadcn.com/r/registries.json)). The sidebar links to MCP docs, which I did not read.
- **Stack:** The site's `package.json` includes `motion`, `tailwindcss`, Radix packages and `cobe` (globe) ([package.json](https://github.com/magicuidesign/magicui/blob/main/apps/www/package.json)).
- **Licence (free):** MIT ([LICENSE.md](https://github.com/magicuidesign/magicui/blob/main/LICENSE.md)).
- **Pro:** "Individual License - Lifetime Access: $199", one-time. "Re-selling of code is NOT allowed". The hero says "9+ templates and 50+ landing page sections" ([pro.magicui.design](https://pro.magicui.design/)). I did not read the full Pro licence at `/license`.
- **Stars:** 24.2k, as read on 2026-12-13 ([repo](https://github.com/magicuidesign/magicui)).
- **Accessibility spot check:**
  - `marquee.tsx` applies `motion-reduce:animate-none`, so the source honours reduced motion, but the docs page does not mention it. `pauseOnHover` defaults to `false` ([source](https://github.com/magicuidesign/magicui/blob/main/apps/www/registry/magicui/marquee.tsx), [docs](https://magicui.design/docs/components/marquee)).
  - `shimmer-button.tsx` hides only the spark layer under `motion-reduce:hidden`. Its other animations are not gated. It has no ARIA attributes and no focus-visible style ([source](https://github.com/magicuidesign/magicui/blob/main/apps/www/registry/magicui/shimmer-button.tsx)).
- **Signature:** Marquee, shimmer button, border beam, animated beam, globe, bento grid, dot/grid patterns, number ticker.

### 1.4 Aceternity UI and Aceternity Pro
- **Distribution:** shadcn registry `@aceternity` → `https://ui.aceternity.com/registry/{name}.json` ([registries.json](https://ui.shadcn.com/r/registries.json)). The free tier includes "MCP access" ([pricing](https://ui.aceternity.com/pricing)).
- **Stack:** `background-beams` depends on `motion`. `3d-globe` depends on `three`, `@react-three/fiber` and `@react-three/drei` ([beams JSON](https://ui.aceternity.com/registry/background-beams.json), [globe JSON](https://ui.aceternity.com/registry/3d-globe.json)). Some items return HTTP 401 (e.g. `github-globe.json`), which suggests they are gated. Not verified.
- **Licence:** "Aceternity License", a proprietary licence. It allows unlimited end products. It forbids redistributing source "regardless of modifications" and forbids creating "themes, templates, or derivative products to sell on any marketplace". The page does not separate free items from Pro items ([licence](https://ui.aceternity.com/licence)). There is no public code repo with an OSI licence. Not verified that none exists.
- **Tiers:** The site states "100+ free components". Paid plans are one-time: 1-Year $169, Lifetime $199, Team $1,590. Paid plans include "200+ premium Blocks", "15+" templates, "5" landing pages and "19" interactions ([pricing](https://ui.aceternity.com/pricing)).
- **Stars:** Not applicable; no public repo found.
- **Accessibility spot check:** `spotlight-new`, `aurora-background` and `background-beams` contain no reduced-motion handling and no `aria-` attributes in their registry source ([spotlight](https://ui.aceternity.com/registry/spotlight-new.json), [aurora](https://ui.aceternity.com/registry/aurora-background.json), [beams](https://ui.aceternity.com/registry/background-beams.json)).
- **Signature:** Spotlight, aurora background, background beams, 3D card tilt, lamp effect, sparkles, globe. These are the effects most copied across the ecosystem.

### 1.5 21st.dev
- **What it is:** A community catalogue and registry. The site states "12,000+ hand-crafted React and Tailwind CSS components, templates, and shadcn themes" ([21st.dev](https://21st.dev/)).
- **Distribution:** A per-component shadcn install command, a "Copy prompt" option for AI agents, and `npx @21st-dev/cli@latest init --client <...>` for MCP/CLI setup ([21st.dev](https://21st.dev/)).
- **Tiers:** Browsing is free. Free users get 2 copies per day. Membership and the "21st AI" add-on are paid; prices are not shown on the home page ([21st.dev](https://21st.dev/)).
- **Licence:** The terms say marketplace code is "the sole and exclusive property of their respective authors and 21st Labs Inc.". They prohibit redistribution without a link back, and they treat demos and previews as 21st Labs works ([terms](https://21st.dev/terms)). The licence therefore varies by author and is ambiguous. The `serafimcloud/21st` repo is MIT, but that covers the platform code, not the marketplace items ([LICENSE](https://github.com/serafimcloud/21st/blob/main/LICENSE)).
- **Stars:** Not read.
- **Accessibility:** Varies by author. Not verified.

### 1.6 Origin UI, now coss ui
- **Status:** The Origin UI repo README describes itself as "coss.com/ui (formerly Origin UI)" and links to coss.com/ui/particles. The repo is not archived ([repo](https://github.com/origin-space/originui)).
- **What it is:** "A modern React UI component library", "powered by Base UI and styled with Tailwind CSS", used to build Cal.com. The site states "Browse 531 particles" ([coss.com/ui](https://coss.com/ui)).
- **Distribution:** shadcn registry `@coss` → `https://coss.com/ui/r/{name}.json` ([registries.json](https://ui.shadcn.com/r/registries.json)).
- **Licence:** MIT, "Copyright (c) 2025 coss.com and Origin UI" ([LICENSE](https://github.com/origin-space/originui/blob/main/LICENSE)). The coss ui page says it is "free and open source" ([coss.com/ui](https://coss.com/ui)).
- **Stars:** 11.3k on `origin-space/originui`, as read on 2026-12-13 ([repo](https://github.com/origin-space/originui)).
- **Accessibility:** Inherits Base UI behaviour. I did not spot-check it.
- **Signature:** Dense, utilitarian form "particles" (inputs, selects, steppers, tables). It is not effect-driven.

### 1.7 Motion Primitives
- **What it is:** "Beautifully designed, easy-to-integrate motion components for engineers and designers, built with motion and Tailwind CSS." The README says "This project is in beta" ([README](https://github.com/ibelick/motion-primitives)).
- **Distribution:** shadcn registry `@motion-primitives` → `https://motion-primitives.com/c/{name}.json` ([registries.json](https://ui.shadcn.com/r/registries.json)).
- **Licence:** MIT, in a file named `LICENCE.md` ([LICENCE.md](https://github.com/ibelick/motion-primitives/blob/main/LICENCE.md)).
- **Pro:** A Pro product exists ([listing](https://www.builtatlightspeed.com/theme/ibelick-pro-motion-primitives)). Price not verified; the site returned HTTP 403.
- **Stars:** 7.2k, as read on 2026-12-13 ([repo](https://github.com/ibelick/motion-primitives)).
- **Accessibility spot check:**
  - `morphing-dialog.tsx` sets `aria-modal`, `aria-expanded`, `aria-haspopup`, `aria-labelledby` and `aria-describedby`.
  - `text-effect.tsx` uses `aria-hidden` on split segments.
  - None of the three files I checked (`text-effect`, `morphing-dialog`, `infinite-slider`) mention reduced motion.
  ([text-effect](https://github.com/ibelick/motion-primitives/blob/main/components/core/text-effect.tsx), [morphing-dialog](https://github.com/ibelick/motion-primitives/blob/main/components/core/morphing-dialog.tsx), [infinite-slider](https://github.com/ibelick/motion-primitives/blob/main/components/core/infinite-slider.tsx))
- **Signature:** Morphing dialog and popover, text effects, progressive blur, magnetic, infinite slider.

### 1.8 Animata
- **What it is:** Free, open-source "hand-crafted animations, effects, and interactions", copied by hand. It needs React and Tailwind ([docs](https://animata.design/docs)). The sidebar shows per-category counts (e.g. "Text animations 42", "Widgets 30"). The site does not state a total.
- **Licence:** MIT ([LICENSE.md](https://github.com/codse/animata/blob/main/LICENSE.md)).
- **Stars:** 3.1k, as read on 2026-12-13 ([repo](https://github.com/codse/animata)).
- **Accessibility:** The docs page does not mention accessibility or reduced motion ([docs](https://animata.design/docs)). I did not check the source.

### 1.9 Cult UI
- **What it is:** The site states "154 animated components, all free" for shadcn/ui, and "MIT licensed". Cult Pro downloads are at pro.cult-ui.com, and the library is funded by a separate product, AI SDK Agents ([cult-ui.com](https://www.cult-ui.com/)).
- **Distribution:** shadcn registry `@cult-ui` → `https://cult-ui.com/r/{name}.json` ([registries.json](https://ui.shadcn.com/r/registries.json)).
- **Licence:** MIT ([LICENSE.md](https://github.com/nolly-studio/cult-ui/blob/main/LICENSE.md)).
- **Stars:** 8.0k, as read on 2026-12-13 ([repo](https://github.com/nolly-studio/cult-ui)).
- **Accessibility spot check:**
  - `dynamic-island` depends on `motion`, has reduced-motion handling (4 matches) and no `aria-` attributes ([JSON](https://www.cult-ui.com/r/dynamic-island.json)).
  - `texture-button` has neither ([JSON](https://www.cult-ui.com/r/texture-button.json)).
- **Signature:** Skeuomorphic texture buttons, dynamic island, macOS-like docks, device mockups.

### 1.10 Hover.dev
- **What it is:** Animated React and Tailwind components and templates, "often built with Motion". You copy and paste them ([hover.dev](https://www.hover.dev/)).
- **Tiers:** Free components plus Hover Pro, shown as "$49/forever" next to "$149", one-time ([pricing](https://www.hover.dev/pricing)).
- **Licence:** Proprietary. Commercial use, modification and use without attribution are allowed. Selling or redistributing components "as standalone products, including to build a competing service" is prohibited ([license](https://www.hover.dev/license)).
- **Stars:** No public repo found. Not verified.
- **Accessibility:** Not verified.
- **Signature:** Encrypt or scramble buttons, shuffle grids, hover-reveal cards.

### 1.11 Skiper UI
- **What it is:** "Un-common Components for shadcn/ui". The site shows "106+" components and says "No extra packages — just one file for each component" ([skiper-ui.com](https://skiper-ui.com/)).
- **Distribution:** `npx shadcn add @skiper-ui/skiper40`, from the registry at `https://skiper-ui.com/registry/{name}.json` ([skiper-ui.com](https://skiper-ui.com/), [registries.json](https://ui.shadcn.com/r/registries.json)).
- **Stack:** Tailwind CSS, Next.js and Motion.dev ([skiper-ui.com](https://skiper-ui.com/)).
- **Tiers:** Premium $129 one-time. Exclusive $549, marked "Coming Soon" ([skiper-ui.com](https://skiper-ui.com/)).
- **Licence:** Restrictive site terms. "All intellectual property rights are reserved". The terms forbid you to "Reproduce, duplicate or copy material" and "Redistribute content". They do not separate free and premium items ([terms](https://skiper-ui.com/docs/terms-of-service)). These terms conflict on their face with the copy-paste distribution model, so the licence is ambiguous.
- **Accessibility spot check:** `skiper40` has reduced-motion handling (10 matches), 5 `aria-` attributes and no focus-visible styles ([JSON](https://skiper-ui.com/registry/skiper40.json)).

### 1.12 Kokonut UI
- **What it is:** The site states "100+ free, open-source React components for AI chat and agents" ([kokonutui.com](https://kokonutui.com/)).
- **Distribution:** shadcn CLI (`npx shadcn@latest add @kokonutui/ai-composer`), MCP, or ChatGPT and Claude plugins ([kokonutui.com](https://kokonutui.com/)).
- **Stack:** React, Tailwind, Motion and shadcn/ui ([kokonutui.com](https://kokonutui.com/)). `ai-composer` depends on `@base-ui/react` ([JSON](https://kokonutui.com/r/ai-composer.json)).
- **Tiers:** Pro has a $159 list price and is lifetime. The site lists "150+ components, 20+ categories, 6 templates" for Pro ([kokonutui.com](https://kokonutui.com/)).
- **Licence:** MIT ([LICENSE](https://github.com/kokonut-labs/kokonutui/blob/main/LICENSE)).
- **Stars:** 2.5k, as read on 2026-12-13 ([repo](https://github.com/kokonut-labs/kokonutui)).
- **Accessibility spot check:**
  - `ai-composer` has 29 `aria-` attributes, 15 focus-visible styles and reduced-motion handling ([JSON](https://kokonutui.com/r/ai-composer.json)).
  - `particle-button` has reduced-motion handling and 7 `aria-` attributes ([JSON](https://kokonutui.com/r/particle-button.json)).
  - These were the strongest of the effect libraries I spot-checked.

### 1.13 Radix Primitives
- **What it is:** "A low-level UI component library with a focus on accessibility, customization and developer experience". It is unstyled. The site says "Components adhere to the WAI-ARIA design patterns where possible". It ships as the `radix-ui` package or as separate `@radix-ui/react-*` packages ([intro](https://www.radix-ui.com/primitives/docs/overview/introduction)).
- **Licence:** MIT, "Copyright (c) 2022 WorkOS" ([LICENSE](https://github.com/radix-ui/primitives/blob/main/LICENSE)).
- **Stars:** 19.8k, as read on 2026-12-13 ([repo](https://github.com/radix-ui/primitives)).
- **Note:** shadcn/ui has moved its default to Base UI ("Base UI as the Default", Jul 2026) ([changelog](https://ui.shadcn.com/docs/changelog)).

### 1.14 React Aria (Adobe)
- **What it is:** Accessible components and hooks. The site states "Over 50 components" and says they are "extensively tested using many popular screen readers and devices". It also cites translations in over 30 languages, 13 calendar systems and RTL support. It is style-free and exposes data attributes ([react-aria.adobe.com](https://react-aria.adobe.com/)).
- **Distribution:** npm. Also a shadcn registry, `@react-aria` → `https://react-aria.adobe.com/registry/{name}.json`, described as "Customizable Tailwind and Vanilla CSS components" ([registries.json](https://ui.shadcn.com/r/registries.json)).
- **Licence:** Apache-2.0, for the monorepo `adobe/react-spectrum` ([LICENSE](https://github.com/adobe/react-spectrum/blob/main/LICENSE)).
- **Stars:** 16.1k, as read on 2026-12-13 ([repo](https://github.com/adobe/react-spectrum)).
- **Reduced motion:** Not verified.

### 1.15 Base UI
- **What it is:** An unstyled React component library. The package is `@base-ui/react`, and "All components are included in a single package". The npm badge showed version 1.9.0 ([quick start](https://base-ui.com/react/overview/quick-start)).
- **Licence:** MIT, "Copyright (c) 2019 Material-UI SAS" ([LICENSE](https://github.com/mui/base-ui/blob/master/LICENSE)).
- **Stars:** About 11.6k, as read on 2026-12-13 ([repo](https://github.com/mui/base-ui)).
- **Note:** It is now the shadcn default ([changelog](https://ui.shadcn.com/docs/changelog)) and underlies coss ui ([coss.com/ui](https://coss.com/ui)).

### 1.16 Creative-coding and shader resources
- **Shadertoy:**
  - The default licence is widely reported as CC BY-NC-SA 3.0 Unported unless the author states otherwise ([godotshaders licence page](https://godotshaders.com/license/), [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/deed.en)).
  - Shadertoy's own terms page returned 403, so I did not verify this against the primary source.
  - **Implication:** Under that default, Shadertoy code cannot go into a library or a commercial site, because of the NonCommercial and ShareAlike terms. Treat it as reading material only.
- **The Book of Shaders:**
  - The repo LICENSE says "All rights reserved" and "You cannot use this Work in any commercial or non-commercial product, website or project". It allows linking and unmodified screenshots for education ([LICENSE](https://github.com/patriciogonzalezvivo/thebookofshaders/blob/master/LICENSE)).
  - Use it for learning concepts only. Do not port its examples.
- **Paper Shaders:**
  - The site says "ultra fast zero-dependency shaders". Shaders include mesh gradient, grain gradient, liquid metal, fluted glass, god rays, dithering and halftone. Install with `npm i @paper-design/shaders-react` ([shaders.paper.design](https://shaders.paper.design/)).
  - Licence: **Apache-2.0** in the LICENSE file and in npm `@paper-design/shaders-react@0.0.84` ([LICENSE](https://github.com/paper-design/shaders/blob/main/LICENSE), [npm](https://registry.npmjs.org/@paper-design/shaders-react/latest)). The README says you must keep the LICENSE and NOTICE if you redistribute ([repo](https://github.com/paper-design/shaders)).
  - Stars: 4.2k, as read on 2026-12-13.
  - The site does not mention reduced motion or fallbacks.
  - A shadcn registry wraps it: `@shaderscn` ([registries.json](https://ui.shadcn.com/r/registries.json)).
- **Unicorn Studio:**
  - A no-code WebGL effects editor. Page metadata states "90+ configurable real-time effects", a "multi-pass GLSL shader editor" and an "Approximately 57 KB gzipped JavaScript runtime" ([pricing page source](https://www.unicorn.studio/pricing)).
  - Pricing: a free plan, and "Legend is $168/year ($14/month billed yearly) or $20 billed monthly" ([pricing](https://www.unicorn.studio/pricing)).
  - The `unicornstudio-react` npm wrapper is MIT, v2.4.0 ([npm](https://registry.npmjs.org/unicornstudio-react/latest)). Licence terms for exported scenes were not verified.
- **Spline:**
  - A 3D design tool. Plans: Free, Hobby $15/mo, Pro $30/mo, Max $70/mo, plus Enterprise. Free web exports carry a watermark. "Download Code Export" requires Pro or above. "Self-Hosted Export" is Enterprise only ([pricing](https://spline.design/pricing)).
- **"Liquid glass" generators after Apple's 2025 Liquid Glass:**
  - Many community projects reproduce the effect with SVG `feDisplacementMap` and `backdrop-filter`. Examples: liquidGL ([repo](https://github.com/naughtyduk/liquidGL)), rt-liquid-glass ([README](https://cdn.jsdelivr.net/npm/@rethink-js/rt-liquid-glass@1.0.2/README.md)), liquid-glass-js ([README](https://cdn.jsdelivr.net/npm/liquid-glass-js@0.1.0/README.md)) and liquid-glass-react ([index](https://docsearch.algolia.com/mcp/docs/repo/rdev/liquid-glass-react)).
  - Write-ups note that SVG-filter refraction works reliably mainly in Chromium-based browsers ([ekino](https://medium.com/ekino-france/liquid-glass-in-css-and-svg-839985fcb88d), [LogRocket](https://blog.logrocket.com/how-create-liquid-glass-effects-css-and-svg/)).
  - I did not verify the licences of these libraries.
  - In the shadcn directory I counted 18 entries whose name or description mentions "glass". They include `@liquid-glass` ("one zero-dependency WebGL2 shader"), `@liquikit` ("physically based refraction that works in Chrome, Safari and Firefox"), `@liquefy-ui` ("WebGL edge refraction … over accessible Base UI primitives"), `@opaline`, `@glasscn` and `@glassyui` ([registries.json](https://ui.shadcn.com/r/registries.json), read 2026-12-13).

---

## 2. Comparison table

Stars were read from GitHub repo pages on 2026-12-13. "Reduced motion" reports what I found in the source I checked; it is not a full audit.

| Platform | Distribution | Main deps | Code licence | Paid tier (list price) | Stars | Reduced motion (spot check) |
|---|---|---|---|---|---|---|
| [shadcn/ui](https://ui.shadcn.com/docs) | CLI + registry, MCP | Tailwind, Base UI or Radix | MIT | none | 131k | n/a (primitives) |
| [React Bits](https://github.com/DavidHDev/react-bits) | shadcn CLI, jsrepo, copy | gsap, motion, three, ogl (varies) | MIT + Commons Clause | Pro (not verified) | 54.2k | yes (Aurora, SplitText) |
| [Magic UI](https://magicui.design/docs) | shadcn CLI | motion, Tailwind | MIT; Pro proprietary | [$199 lifetime](https://pro.magicui.design/) | 24.2k | partial |
| [Aceternity](https://ui.aceternity.com/pricing) | shadcn registry, MCP | motion, three/r3f | [Aceternity License](https://ui.aceternity.com/licence) (proprietary) | $169 / $199 / $1,590 | no public repo | none found (3 items) |
| [21st.dev](https://21st.dev/) | shadcn CLI, own CLI/MCP | varies | per author + [terms](https://21st.dev/terms) | membership (price not shown) | not read | varies |
| [coss ui / Origin UI](https://coss.com/ui) | shadcn registry | Base UI, Tailwind | MIT | none found | 11.3k | not checked |
| [Motion Primitives](https://github.com/ibelick/motion-primitives) | shadcn registry | motion, Tailwind | MIT | Pro (price not verified) | 7.2k | none found (3 files) |
| [Animata](https://animata.design/docs) | copy | Tailwind, React | MIT | none found | 3.1k | not documented |
| [Cult UI](https://www.cult-ui.com/) | shadcn registry | motion, Tailwind | MIT | Cult Pro (price not shown) | 8.0k | mixed |
| [Hover.dev](https://www.hover.dev/pricing) | copy | motion, Tailwind | [proprietary](https://www.hover.dev/license) | $49 shown (vs $149) | no repo | not verified |
| [Skiper UI](https://skiper-ui.com/) | shadcn registry | motion, Tailwind | [all rights reserved](https://skiper-ui.com/docs/terms-of-service) | $129 | not read | yes (1 item) |
| [Kokonut UI](https://kokonutui.com/) | shadcn CLI, MCP | motion, Tailwind, Base UI | MIT | $159 | 2.5k | yes (2 items) |
| [Radix](https://www.radix-ui.com/primitives/docs/overview/introduction) | npm | none (unstyled) | MIT | none | 19.8k | n/a |
| [React Aria](https://react-aria.adobe.com/) | npm + shadcn registry | none (style-free) | Apache-2.0 | none | 16.1k | not verified |
| [Base UI](https://base-ui.com/react/overview/quick-start) | npm | none (unstyled) | MIT | none | ~11.6k | n/a |
| [Paper Shaders](https://shaders.paper.design/) | npm | zero-dep (site claim) | Apache-2.0 | n/a | 4.2k | not mentioned |

---

## 3. Saturated patterns

These effects recur across Magic UI, Aceternity, React Bits, Cult UI, Skiper, Hover.dev and hundreds of directory registries. The list is an editorial judgement based on the catalogues cited above.
- **Aurora, mesh and grain gradients behind hero text.** Aceternity `aurora-background`, React Bits `Aurora`, and Paper's mesh and grain gradients. `@hazeglow` and `@viberdy` list aurora and glassmorphism as styles ([registries.json](https://ui.shadcn.com/r/registries.json)).
- **Spotlight or cursor-glow cards and lamp effects** (Aceternity `spotlight-new`).
- **Beams, animated borders and border-beam outlines** (Aceternity `background-beams`; Magic UI border beam).
- **Infinite logo or testimonial marquees** (Magic UI `marquee`; Motion Primitives `infinite-slider`).
- **Shimmer, shine and gradient-sweep buttons** (Magic UI `shimmer-button`).
- **Bento grids with hover lift**, which Animata lists as a category ([docs](https://animata.design/docs)).
- **Split, scramble and typewriter text reveals** (React Bits `SplitText`; Motion Primitives `text-effect`; Hover.dev encrypt button).
- **Dot and grid patterns, particles, sparkles and 3D globes** (Aceternity `3d-globe` via three.js; Magic UI's `cobe` dependency).
- **Glassmorphism and "liquid glass"**: 18 registries mentioning "glass" in the shadcn directory alone (section 1.16).
- **Dynamic-island and dock mimicry of Apple UI** (Cult UI `dynamic-island`; Skiper "Dynamic island").
- **AI chat and agent kits**: in the directory, `@agentui`, `@prompt-kit`, `@creance`, `@signoff-ui`, `@pastaui`, `@frame` and many others describe agent UIs ([registries.json](https://ui.shadcn.com/r/registries.json)).

---

## 4. Common weaknesses observed

1. **Accessibility is uneven and rarely documented.**
   - Three Aceternity items had no ARIA and no reduced-motion handling ([spotlight](https://ui.aceternity.com/registry/spotlight-new.json)).
   - Magic UI `shimmer-button` has no focus-visible style ([source](https://github.com/magicuidesign/magicui/blob/main/apps/www/registry/magicui/shimmer-button.tsx)).
   - Where reduced motion is handled, as in Magic UI `marquee`, the docs do not say so ([docs](https://magicui.design/docs/components/marquee)).
   - React Bits and Kokonut were the exceptions in my sample.
2. **Reduced motion means "switch it off".** Typical handling is `motion-reduce:hidden` or `animate-none`, which removes the effect rather than offering a designed still state ([shimmer-button](https://github.com/magicuidesign/magicui/blob/main/apps/www/registry/magicui/shimmer-button.tsx), [marquee](https://github.com/magicuidesign/magicui/blob/main/apps/www/registry/magicui/marquee.tsx)). React Bits `Aurora` is closer to a designed state: it renders a static frame ([JSON](https://reactbits.dev/r/Aurora-TS-TW.json)).
3. **Dependency weight is hidden.**
   - Single items pull in three.js plus r3f plus drei (Aceternity globe) or GSAP (React Bits SplitText).
   - I found no per-component bundle-size or frame-budget documentation on any platform checked. Not verified that none exists anywhere.
   - Unicorn Studio is the exception: its metadata states a runtime size of about 57 KB gzipped ([source](https://www.unicorn.studio/pricing)).
4. **Tailwind lock-in.** Nearly every effect library assumes Tailwind; Animata says Tailwind must be set up to use it ([docs](https://animata.design/docs)). React Bits is the exception, with a plain CSS variant ([repo](https://github.com/DavidHDev/react-bits)).
5. **Licence ambiguity, or licences that look open but are not.**
   - React Bits uses MIT + Commons Clause ([LICENSE](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md)).
   - Skiper's terms forbid copying while it distributes by copying ([terms](https://skiper-ui.com/docs/terms-of-service)).
   - 21st.dev licences vary by author, with platform claims over demos ([terms](https://21st.dev/terms)).
   - Aceternity's licence covers "each item" without separating free from Pro ([licence](https://ui.aceternity.com/licence)).
6. **Shader provenance risk.** Shadertoy's reported NC-SA default and the Book of Shaders' all-rights-reserved licence make ported shader code legally unusable in a free library ([Book of Shaders LICENSE](https://github.com/patriciogonzalezvivo/thebookofshaders/blob/master/LICENSE)).
7. **No fallback docs for GPU effects.** Paper Shaders' site mentions no fallback or reduced-motion handling ([site](https://shaders.paper.design/)). Liquid-glass SVG filters work reliably mainly in Chromium ([LogRocket](https://blog.logrocket.com/how-create-liquid-glass-effects-css-and-svg/)).
8. **Registry reliability.** The directory's health data, read on 2026-12-13, showed 534 entries "healthy", 53 "degraded" and 64 "unavailable" out of 653 ([registries.json](https://ui.shadcn.com/r/registries.json)).

---

## 5. Gaps a new library could own

**Caution first:** the shadcn directory is crowded. Many of the gap categories below already have registries *claiming* them:
- `@motiq`: "accessible, reduced-motion-safe and RSC-safe"
- `@liquikit`: "physically based refraction"
- `@quill`: "an editorial design system"
- `@motion3d`: "clamped DPR"
- `@tween-ui`: "reduced-motion handled"
- `@kind-ui`: charts with "explicit data, accessible interactions"
- dozens of agent UI kits

([registries.json](https://ui.shadcn.com/r/registries.json)). I did not verify whether these claims hold up. **The gap is therefore published, verifiable evidence, not the category.** Positioning should rest on things a reader can check, such as test reports, measured budgets and licence clarity, rather than on adjectives.

1. **Physically based glass and refraction with honest fallbacks.**
   - Provide a documented tiered path: WebGL2 refraction, then SVG displacement (Chromium), then plain `backdrop-filter`, then an opaque surface.
   - Publish a browser matrix and contrast checks for each tier. No glass library reviewed here publishes such a matrix (not verified for all 18).
2. **Published performance budgets for each component.**
   - Give gzipped JS size, dependency list, GPU or canvas use, DPR cap, idle CPU, and pause-when-offscreen behaviour.
   - Make these machine-readable through the registry item's `meta` field (the schema allows `meta`; see section 6).
   - None of the platforms checked document this per component.
3. **Reduced motion as a designed state.** Each animated component ships a specified still composition, plus a `data-motion="reduced"` override for users who want calm motion without an OS setting. Document both and show them in the docs preview.
4. **Framework-agnostic theming with CSS variables.**
   - Put tokens in plain CSS custom properties, with Tailwind as an optional adapter.
   - React Bits' CSS variant shows demand for this, but it is per-component, not a token system ([repo](https://github.com/DavidHDev/react-bits)).
   - The registry `cssVars` and `css` fields can ship tokens (section 6).
5. **Editorial and print-grade typography components.** Examples: baseline-grid prose, hanging punctuation, optical-size-aware headings, footnotes and sidenotes, pull quotes, tabular figures, print stylesheets. The one directory entry found is `@quill` (theme-level); `@fonttrio` covers font pairing only.
6. **Engineering and agent UIs with real states.** Agent kits are saturated, so differentiate on accessibility: live-region announcements for streaming tokens, keyboard-first approval flows, diff views that work with a screen reader. Publish screen-reader test notes, which React Aria models with its "tested with screen readers" claim ([react-aria](https://react-aria.adobe.com/)).
7. **Data-honest visualisation.** Charts that refuse misleading defaults: zero baselines for bars, uncertainty bands, a source and "as of" slot, and table fallbacks for screen readers. `@kind-ui` and `@liquid-charts` exist, but the latter is glass-styled.
8. **Licence clarity as a feature.**
   - Use one OSI licence (MIT or Apache-2.0) for all code.
   - Use a separate, explicit licence for any artwork, shaders or demo media.
   - Keep a provenance note per shader ("written from scratch; techniques referenced: …").
   - This answers the Commons Clause, all-rights-reserved and per-author ambiguity seen above.
9. **Primitives-first behaviour.** Build interactive pieces on Base UI or React Aria rather than hand-rolled ARIA. This matches where shadcn has moved ([changelog](https://ui.shadcn.com/docs/changelog)).

---

## 6. shadcn registry format: facts for a compatible registry

**Files and schemas**
- The root index is `registry.json`, with `"$schema": "https://ui.shadcn.com/schema/registry.json"` ([docs](https://ui.shadcn.com/docs/registry/registry-json)).
- The live schema's top-level properties are `$schema`, `name`, `homepage`, `include`, `items` and `pagination` ([schema](https://ui.shadcn.com/schema/registry.json)).
- `name` and `homepage` are required only on the root file.
- The root must define `items` or `include`. Each `include` must be an explicit relative path to another `registry.json`; folder shorthand is not supported.
- Item names must be unique across the resolved registry ([docs](https://ui.shadcn.com/docs/registry/registry-json)).
- Each item is described by `registry-item.json`, with `"$schema": "https://ui.shadcn.com/schema/registry-item.json"` ([docs](https://ui.shadcn.com/docs/registry/registry-item-json)).

**Item `type` values** (enum in the live schema) ([schema](https://ui.shadcn.com/schema/registry-item.json)):
`registry:lib`, `registry:block`, `registry:component`, `registry:ui`, `registry:hook`, `registry:theme`, `registry:page`, `registry:file`, `registry:style`, `registry:base`, `registry:font`, `registry:item`.

**Item fields**
- Documented fields: `$schema`, `name`, `title`, `description`, `type`, `author`, `dependencies`, `devDependencies`, `registryDependencies`, `files`, `tailwind` (deprecated; use `cssVars.theme` for v4), `cssVars`, `css`, `envVars`, `font`, `docs`, `categories` and `meta` ([docs](https://ui.shadcn.com/docs/registry/registry-item-json)).
- The live schema also lists `extends`, `style`, `iconLibrary`, `baseColor` and `theme` ([schema](https://ui.shadcn.com/schema/registry-item.json)).
- **File objects** need `path` and `type`. `target` is optional, but required for `registry:page` and `registry:file` ([docs](https://ui.shadcn.com/docs/registry/registry-item-json)).

**Building and serving**
- Build with `pnpm dlx shadcn@latest build`. The default output is `public/r/[NAME].json`; change it with `--output`.
- Put sources under `registry/[STYLE]/[NAME]` and import them through `@/registry/...`.
- You can serve JSON from route handlers with `loadRegistry` and `loadRegistryItem` from `shadcn/registry`.
- ([getting started](https://ui.shadcn.com/docs/registry/getting-started))

**Consuming a third-party registry**
- *By URL:* `shadcn add http://localhost:3000/r/button.json` ([getting started](https://ui.shadcn.com/docs/registry/getting-started)). `add` accepts a "name, url or local path" ([CLI](https://ui.shadcn.com/docs/cli)).
- *By namespace:* add to `components.json`:
  ```json
  "registries": { "@acme": "https://registry.acme.com/resources/{name}.json" }
  ```
  `{name}` is required and `{style}` is optional. The object form takes `url`, `headers` and `params`. `${VAR}` values expand from the environment. HTTPS is expected. Install with `shadcn add @acme/button`, and preview first with `shadcn view @acme/button` ([namespaces](https://ui.shadcn.com/docs/registry/namespace)).
- *Through the MCP server:* it reads the same `registries` config and lets agents browse, search and install ([MCP](https://ui.shadcn.com/docs/mcp)).
- Public GitHub repositories use the same format; the CLI reads the root `registry.json` ([docs](https://ui.shadcn.com/docs/registry/registry-json)).

**Directory listing (the registry index)**
- The published index is `https://ui.shadcn.com/r/registries.json`. To be listed, add an entry to `apps/v4/registry/directory.json` in `shadcn-ui/ui`, run `pnpm validate:registries` and open a PR ([registry index docs](https://ui.shadcn.com/docs/registry/registry-index)).
- Requirements: "open source and publicly accessible", valid against the schema, "a flat registry with no nested items", and the `files` array "must NOT include a `content` property" ([registry index docs](https://ui.shadcn.com/docs/registry/registry-index)).
- After merge, "Registry Health" monitors the entry. Each index entry carries `name`, `homepage`, `url` (with `{name}`), `description` and a `health` object with score, status and 7-day and 30-day availability ([registries.json](https://ui.shadcn.com/r/registries.json)).
- The index held 653 entries on 2026-12-13. **`@ascervon` was not present**, so the namespace appeared free in the index. Namespaces are decentralised and need no listing ([namespaces](https://ui.shadcn.com/docs/registry/namespace)).

**Design implications for Ascervon UI**
- Use the namespace `@ascervon`, with URL template `https://<site>/labs/r/{name}.json`. Static output from `shadcn build --output public/labs/r` fits a Next.js `/labs` path.
- Keep the registry flat and public so it qualifies for the directory. Directory health scoring rewards uptime, so serve static files from a CDN.
- Put the performance budget, the reduced-motion description and the a11y test notes in `meta` and `docs`. Put tokens in `cssVars` and `css`. Use `registry:theme` or `registry:base` for the token set.
