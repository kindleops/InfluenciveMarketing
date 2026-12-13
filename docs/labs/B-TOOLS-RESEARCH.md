# Appendix B: Tools research (sources and demand proxies)

Compiled 13 Dec 2026 by a research pass for this plan. Every figure was read from the linked page on that date. No search volumes are given anywhere: none were available without a paid tool, and Google Trends refused automated requests. Doc 11 draws its selection from this appendix.

Research date: 2026-12-13. All figures below were read on that date unless stated.

## Method and limits

- **No keyword volumes.** We have no paid keyword tool, so no search volumes appear here. Google Trends (trends.google.com/trends/explore) returned HTTP 429 to an automated fetch, so **Trends data was not collected**.
- **Demand proxies used, labelled as proxies:**
  - npm weekly downloads of the underlying library, read from `https://api.npmjs.org/downloads/point/last-week/<pkg>` (window 2026-12-06 to 2026-12-12). This shows developer use of the library, not end-user demand for a web tool.
  - GitHub stars, read from the github.com repo page on 2026-12-13 (the GitHub REST API was not reachable from this session, so stars come from the rendered page and are rounded, e.g. "22.9k").
  - Hacker News stories and their points, read from the HN Algolia API (`hn.algolia.com/api/v1/search`). Points show interest at one moment, not sustained demand.
  - Number and prominence of competing tools.
- Licences come from the npm registry `latest` manifest (`registry.npmjs.org/<pkg>/latest`) and/or the GitHub repo page.
- Where something could not be confirmed, it says **not verified**.

---

## 1. Colour palette generator

**Competitors**
- Coolors, https://coolors.co. Free tier with limits; the pricing page lists for free users "Save up to 10 color palettes", "1 project and 1 collection", and "Ads visible on the page" ([pricing](https://coolors.co/pricing)).
- Realtime Colors, https://www.realtimecolors.com. Previews colours and fonts on a mock site; the site says the tool is free, lists Pro and Enterprise at $0.00, exports CSS, SCSS, Tailwind, PNG, zip, shows HEX/RGB/HSL/OKLAB/OKLCH, and has a WCAG AA/AAA contrast indicator ([site](https://www.realtimecolors.com/)).
- Huemint, https://huemint.com. Not fetched; pricing and client-side status **not verified**.
- Leonardo (Adobe), https://leonardocolor.io. Builds swatches from target contrast ratios; exports SVG, CSS custom properties and "Design Tokens following the W3C working spec"; described as "an Adobe open source project" ([site](https://leonardocolor.io/)). Repo licence Apache-2.0, 2.2k stars ([GitHub](https://github.com/adobe/leonardo)).
- uicolors.app, https://uicolors.app (Tailwind scale generator). Not fetched; pricing **not verified**.
- Radix Colors, https://www.radix-ui.com/colors. A fixed, hand-tuned scale set, not a generator. `@radix-ui/colors` is MIT on npm.

**Gaps observed**
- Coolors shows ads and caps saves on its free tier (pricing page above).
- Realtime Colors' contrast check is WCAG AA/AAA only; no APCA mentioned on its page.
- Leonardo's page does not name WCAG 2 or APCA explicitly.
- Opportunity: an OKLCH-native generator that outputs a full scale plus DTCG tokens, Tailwind v4 `@theme` CSS and a contrast matrix, no account and no ads. That combination was not seen in one free tool in this research (absence **not exhaustively verified**).

**Demand proxies**
- HN: "Tailwind color palette generator", 497 points, 2024-02-02 ([HN](https://news.ycombinator.com/item?id=39227831)); "Poline", 291 points, 2025-06-14 ([HN](https://news.ycombinator.com/item?id=44279569)); "Data Viz Color Palette Generator", 131 points, 2025-09-25 ([HN](https://news.ycombinator.com/item?id=45372286)).
- npm last week: `chroma-js` 4,675,686; `@radix-ui/colors` 5,326,500 ([api](https://api.npmjs.org/downloads/point/last-week/chroma-js)).
- Many prominent incumbents: crowded category.

**Feasibility**: fully client-side. `culori` (MIT, 7,994,881/wk) or `colorjs.io` (MIT, 17,751,087/wk) ([culori npm](https://www.npmjs.com/package/culori), [colorjs.io npm](https://www.npmjs.com/package/colorjs.io)). `@adobe/leonardo-contrast-colors` is Apache-2.0 (24,387/wk).

## 2. OKLCH / accessible palette and contrast (APCA)

**Competitors**
- OKLCH picker by Evil Martians, https://oklch.com ([GitHub](https://github.com/evilmartians/oklch-picker)).
- Harmonizer (Evil Martians), OKLCH plus APCA palettes, described in [Exploring the OKLCH ecosystem](https://evilmartians.com/chronicles/exploring-the-oklch-ecosystem-and-its-tools).
- Spätzi, https://spatzi.alsacreations.com, WCAG and APCA ratios with OKLCH variations.
- Colorbox (Lyft), https://colorbox.io/oklch-color-palette-generator, OKLCH scales with WCAG 2.1 ratios.
- WebAIM contrast checker, https://webaim.org/resources/contrastchecker/ (WCAG 2 only; not fetched).

**Gaps**: tools tend to do either palette building or contrast checking; few export tokens. The Evil Martians article lists several separate tools rather than one workflow.

**Licence risk (important)**: the reference APCA code `apca-w3` (npm licence field "Limited W3 License") states "Commercial use is prohibited without a written and signed commercial license agreement" and "Non-commercial use is permitted only for predicting contrast for web content" ([LICENSE.md](https://github.com/Myndex/apca-w3/blob/master/LICENSE.md)). A studio marketing site may count as commercial use. Recommendation: ship WCAG 2.x contrast as the primary measure (still the compliance standard) and treat APCA as optional only after a licence review. Whether independent APCA implementations in MIT libraries avoid these terms is **not verified** and needs legal advice.

**Demand proxies**: HN "What are OKLCH colors?", 859 points, 2025-08-25 ([HN](https://news.ycombinator.com/item?id=45010876)); APCA stories on HN scored 1 to 2 points ([HN](https://news.ycombinator.com/item?id=37889370)). `apca-w3` 197,608/wk on npm. Interest in OKLCH is visible; interest in APCA specifically is low on HN.

**Feasibility**: client-side with culori / colorjs.io (both MIT). Gamut mapping to sRGB/P3 is in both libraries.

## 3. Typography pairing generator

**Competitors**
- Fontjoy, https://fontjoy.com. Neural-net pairings with Generate/Lock/Edit; page shows no export option, no pricing and no date ([site](https://fontjoy.com/)).
- Fontpair, https://www.fontpair.co. Not fetched; **not verified**.
- Realtime Colors (also previews font choices, above).
- Fontastic Space, Show HN 2026-06-03, 3 points ([HN](https://news.ycombinator.com/item?id=48387576)).

**Gaps**: Fontjoy offers no export (CSS, tokens) on its page. Opportunity: pairing plus scale plus export of `@font-face`/Google Fonts link, CSS variables and DTCG typography tokens, shown on a real layout.

**Demand proxies**: HN font pairing stories score low (3 points each: [2024](https://news.ycombinator.com/item?id=41033143), [2013](https://news.ycombinator.com/item?id=6244001)). Demand not verified beyond that.

**Feasibility**: client-side; Google Fonts CSS API loads fonts in the browser. Licensing below in the brand studio section.

## 4. Modular type scale

**Competitors**: Typescale, https://typescale.com; Utopia, https://utopia.fyi (fluid type and space); TypeStax ([HN](https://news.ycombinator.com/item?id=49112511)). Not fetched individually; free status **not verified**.

**Gaps**: opportunity to combine with fluid `clamp()` output, DTCG tokens and the pairing tool above, in one page.

**Demand proxies**: HN "Typescale: A tool for easy CSS typography", 147 points, 2023-05-19 ([HN](https://news.ycombinator.com/item?id=36000260)); "TypeStax", 61 points, 2026-07-30 ([HN](https://news.ycombinator.com/item?id=49112511)).

**Feasibility**: pure arithmetic, no library needed. Low build cost.

## 5. CSS gradient generator (incl. mesh gradients)

**Competitors**
- cssgradient.io, https://cssgradient.io. Free; linear and radial only on its interface; colour input via picker, hex, RGBA; output is CSS copy only; OKLCH interpolation not mentioned ([site](https://cssgradient.io/)). Ads: not mentioned on the fetched page, **not verified**.
- Paper Shaders mesh gradient, https://shaders.paper.design (WebGL; see shader section).
- Mesh gradient tools such as https://csshero.org/mesher/ and https://meshgradient.com: not fetched, **not verified**.
- "Show HN: I Made a LCH Gradient CSS Generator", 7 points ([HN](https://news.ycombinator.com/item?id=29559304)).

**Gaps**: cssgradient.io does not show conic, mesh or `in oklch` interpolation. Opportunity: gradients with CSS Color 4 interpolation spaces (`linear-gradient(in oklch, ...)`), conic, layered "mesh-like" CSS output, plus PNG/SVG export.

**Demand proxies**: many incumbents; "Ultimate CSS Gradient Generator" 198 points but from 2010 ([HN](https://news.ycombinator.com/item?id=1767265)). Recent demand not verified.

**Feasibility**: client-side; canvas for PNG export; no licence concerns.

## 6. Easing / animation editor

**Competitors**
- cubic-bezier.com, https://cubic-bezier.com. Not fetched; **not verified**.
- easings.net, https://easings.net. Not fetched; **not verified**.
- Linear Easing Generator, https://linear-easing-generator.netlify.app. Converts spring and bounce curves to CSS `linear()`; presets include Spring, Bounce, Simple elastic ([Chrome for Developers](https://developer.chrome.com/docs/css-ui/css-linear-easing-function)). A widely read front-end tutorial recommends it ([article](https://joshwcomeau.com/animation/linear-timing-function)).

**Gaps**: the three tools are separate (bezier, reference chart, linear()). Opportunity: one editor with cubic-bezier, spring physics (stiffness, mass, damping) and `linear()` output plus a preview on real UI elements and `prefers-reduced-motion` guidance.

**Demand proxies**: `bezier-easing` 2,941,639/wk on npm ([api](https://api.npmjs.org/downloads/point/last-week/bezier-easing)). HN stories on linear easing tools score 1 to 2 points. Demand for a new web tool not verified.

**Feasibility**: client-side; `bezier-easing` is MIT. `linear()` support: Chrome 113, Edge 113, Firefox 112 (Chrome article above).

## 7. Liquid glass generator

**Competitors**
- glass3d.dev, Show HN 2025-07-02 ([HN thread referenced in search](https://news.ycombinator.com/item?id=44445238)); current maintenance **not verified**.
- liquidGL, https://github.com/naughtyduk/liquidGL (WebGL library).
- CodePen generators exporting `feTurbulence`/`feDisplacementMap` filters, e.g. https://codepen.io/erikputz/pen/dPNvPpy.
- Tutorials: [LogRocket](https://blog.logrocket.com/how-create-liquid-glass-effects-css-and-svg/), [ekino](https://medium.com/ekino-france/liquid-glass-in-css-and-svg-839985fcb88d), [Tuts+](https://webdesign.tutsplus.com/liquid-glass-effect-svg-filters--cms-109200t).

**Gaps**: the ekino article notes the refraction effect via SVG filters in `backdrop-filter` works in Chromium-based browsers; others fall back to blur. The HN thread mentions SVG-filter versions can be compute intensive. Opportunity: a generator that outputs a progressive-enhancement version (blur fallback, `@supports`, reduced-transparency media query) with an honest browser-support note. Accessibility (text contrast on glass) is a real gap.

**Demand proxies**: HN stories 3 to 7 points ([1](https://news.ycombinator.com/item?id=44265285), [2](https://news.ycombinator.com/item?id=44324570), [3](https://news.ycombinator.com/item?id=44632984)). Trend-driven (Apple, 2025); lasting demand not verified.

**Feasibility**: client-side CSS/SVG; no libraries required.

## 8. Shader playground

**Competitors**
- Shadertoy, https://www.shadertoy.com. Not fetched; account rules **not verified**.
- GLSL Sandbox, https://glslsandbox.com. Not fetched.
- Paper Shaders, https://shaders.paper.design. "ultra fast zero-dependency shaders"; includes mesh gradient, grain gradient, dithering, halftone, liquid metal, god rays and more ([site](https://shaders.paper.design/)). Licence Apache-2.0, 4.2k stars; README says commercial use "without visible attribution" ([GitHub](https://github.com/paper-design/shaders)).
- ShaderPad, Show HN 2025-10-27, 3 points ([HN](https://news.ycombinator.com/item?id=45724567)).

**Gaps**: Shadertoy targets shader programmers; Paper targets designers with React. Opportunity: a designer-facing playground of preset backgrounds with sliders, export to vanilla JS snippet, React, MP4/PNG, and a static fallback image.

**Demand proxies**: npm `@paper-design/shaders` 1,825,030/wk and `@paper-design/shaders-react` 1,439,575/wk; `three` 42,668,511/wk ([api](https://api.npmjs.org/downloads/point/last-week/@paper-design/shaders)).

**Feasibility**: client-side WebGL. Building on Paper Shaders (Apache-2.0) is permitted with LICENSE and NOTICE kept; competing directly with Paper on the same presets offers little differentiation.

## 9. SVG optimizer

**Competitors**
- SVGOMG, https://jakearchibald.github.io/svgomg/. "Web GUI for SVGO"; MIT; 6.2k stars ([GitHub](https://github.com/jakearchibald/svgomg)).
- SVGO CLI/library, https://github.com/svg/svgo. MIT; 22.9k stars ([GitHub](https://github.com/svg/svgo)); npm licence MIT, version 4.1.0.
- Other web wrappers exist (e.g. https://svgomg.net); **not verified**.

**Gaps**: SVGOMG is strong and free. Opportunity is narrow: batch mode, before/after visual diff, SVG to JSX/React component, `currentColor` conversion, sprite building. Should not be a headline tool.

**Demand proxies**: `svgo` 56,165,662/wk on npm ([api](https://api.npmjs.org/downloads/point/last-week/svgo)). HN SVGOMG posts 2 to 3 points ([HN](https://news.ycombinator.com/item?id=15695781)).

**Feasibility**: svgo runs in the browser (SVGOMG is proof). MIT.

## 10. Image compressor

**Competitors**
- Squoosh, https://squoosh.app. Apache-2.0, 26.3k stars ([GitHub](https://github.com/GoogleChromeLabs/squoosh)). Codecs folder: avif, jxl, mozjpeg, oxipng, webp, wp2, imagequant, qoi, resize and others; the README says each builds a `.js` and a `.wasm` file via Emscripten (C++) or Rust ([codecs](https://github.com/GoogleChromeLabs/squoosh/tree/dev/codecs)). So the codecs are WASM and run client-side.
- TinyPNG, https://tinypng.com (server upload; not fetched, **not verified** in this session).
- Compressor.io, https://compressor.io (not fetched).

**Gaps**: Squoosh is one image at a time (UI shows one file; batch absence **not verified** in this session). Opportunity: batch, client-side, with zip download, presets for web (OG 1200x630, hero, thumbnails) and a "nothing leaves your device" message.

**Demand proxies**: HN Squoosh posts 241 points (2021) ([HN](https://news.ycombinator.com/item?id=26992277)) and 28 points (2024) ([HN](https://news.ycombinator.com/item?id=41701348)). npm `browser-image-compression` 2,083,690/wk; `@jsquash/webp` 1,850,988/wk; `@jsquash/avif` 356,831/wk.

**Feasibility**: jSquash packages (`@jsquash/*`, Apache-2.0) wrap Squoosh WASM codecs for browser use ([npm](https://www.npmjs.com/package/@jsquash/webp)). AVIF encoding is CPU heavy; use Web Workers.

## 11. Structured data / JSON-LD generator

**Competitors**
- Merkle / TechnicalSEO Schema Markup Generator (JSON-LD), https://technicalseo.com/tools/schema-markup-generator/. Footer "© 2026" and a Buy Me A Coffee button; supported types not shown on the fetched page ([site](https://technicalseo.com/tools/schema-markup-generator/)).
- Google Rich Results Test, https://search.google.com/test/rich-results (validator, not generator).
- Schema.org validator, https://validator.schema.org.

**Gaps**: opportunity for templates for studio/founder use cases (Organization, LocalBusiness, Product, FAQ, Article, SoftwareApplication, BreadcrumbList), live validation against `schema-dts` types, and a combined "head tags" export with the meta tag tool.

**Demand proxies**: HN JSON-LD generator posts 1 to 3 points ([HN](https://news.ycombinator.com/item?id=11855089)). `schema-dts` (Apache-2.0) 4,403,404/wk. Demand for a new tool not verified.

**Feasibility**: client-side form to JSON; no server needed.

## 12. Meta tag and OG preview generator

**Competitors**
- metatags.io, https://metatags.io. Previews for Google, X, Facebook, LinkedIn, Pinterest, Slack; body text recommends third-party tools (e.g. a "text humanizer") ([site](https://metatags.io/)).
- opengraph.xyz, https://www.opengraph.xyz. Not fetched; **not verified**.
- Platform debuggers: Facebook Sharing Debugger, LinkedIn Post Inspector (official, need login; **not verified** here).

**Gaps**: fetching a live URL's tags needs a server or proxy because of browser CORS rules. A static tool can edit and preview tags from typed input; a "fetch my URL" feature would need a Worker. Opportunity: preview plus direct link to the OG image generator and JSON-LD generator.

**Demand proxies**: number of incumbents only; demand not verified.

**Feasibility**: editor and previews client-side; URL fetch requires a small Worker (see Cloudflare pricing).

## 13. Open Graph image generator

**Competitors**
- Vercel OG / Satori. Satori converts HTML/CSS to SVG; licence MPL-2.0; 14.3k stars; README says it "can be directly used in browser, Node.js (>= 16), and Web Workers" ([GitHub](https://github.com/vercel/satori)). `@vercel/og` npm licence field: MPL-2.0 (v1.0.3).
- Show HN "Imgsrc", 49 points, 2024-01-04 ([HN](https://news.ycombinator.com/item?id=38868456)); "A free OG image generator", 3 points ([HN](https://news.ycombinator.com/item?id=42531212)).
- Canva templates (not fetched).

**Gaps**: many tools; opportunity is a template gallery that exports a 1200x630 PNG in the browser and also emits Satori JSX for developers who want dynamic OG images.

**Demand proxies**: `satori` 8,724,146/wk; `@vercel/og` 3,367,366/wk ([api](https://api.npmjs.org/downloads/point/last-week/satori)).

**Feasibility**: Satori plus `@resvg/resvg-wasm` (MPL-2.0) runs fully client-side. MPL-2.0 is file-level copyleft: modified MPL files must be shared under MPL; using it unmodified is fine (general MPL reading, not legal advice).

## 14. Automation ROI calculator

**Competitors**: Parabola, https://parabola.io/workflow-automation-roi-calculator; Attio, https://attio.com/tools/automation-calculator; RaftLabs, https://www.raftlabs.com/tools/automation-roi-calculator; Neura Market, https://neura.market/tools/automation-roi; Frevvo ([blog](https://www.frevvo.com/blog/?p=12238)). Most use "hours saved times hourly rate versus tool and setup costs" (search summary of the above).

**Gaps**: most are vendor lead magnets. Opportunity: transparent formula, sensitivity ranges (low/likely/high), shareable URL state, and a PDF summary a founder can send internally.

**Demand proxies**: count of vendor tools (many). Search demand not verified.

**Feasibility**: trivial client-side; PDF via pdf-lib or jsPDF.

## 15. AI inference / LLM token cost calculator

**Competitors**: Artificial Analysis, https://artificialanalysis.ai/tools/llm-price-calculator; Helicone, https://helicone.ai/llm-cost (open-source pricing database, 300+ models per search summary); getdeploying, https://getdeploying.com/llm-cost-calculator; Flavio Copes, https://flaviocopes.com/tools/inference-cost/; OpenReplay, https://openreplay.com/tools/llm-cost-calculator/.

**Gaps**: crowded; pricing dates differ across sites. Most ignore caching, batch discounts and long-context surcharges (search summary).

**Maintenance requirement**: prices must be copied from each vendor's public pricing page (e.g. OpenAI, Anthropic, Google, Mistral, Cloudflare Workers AI) into a versioned JSON file with a "last checked" date per model and a source link per row. Without a scheduled review (e.g. monthly, plus on major model launches) the tool goes stale and damages credibility. Prices were not collected in this research.

**Demand proxies**: HN posts 1 to 2 points ([HN](https://news.ycombinator.com/item?id=47629677)). Many incumbents. Demand for another tool not verified.

**Feasibility**: client-side; tokenizer libraries exist for some vendors (not checked). High upkeep relative to value.

## 16. Website project cost estimator

**Competitors**: Upwork, https://www.upwork.com/tools/website-cost-calculator; Elfsight, https://elfsight.com/tools/website-cost-calculator/; WebFX, https://www.webfx.com/web-design/learn/website-design-cost-calculator/ (exact quote needs a form); Digital Silk, https://www.digitalsilk.com/website-cost-calculator; Harvest (for providers), https://www.getharvest.com/project-management/website-project-cost-calculator.

**Gaps**: agency versions gate the final number behind a quote form. Opportunity: honest ranges with stated assumptions, and a scope checklist export. Strongest direct lead-generation fit for a studio.

**Demand proxies**: competitor count only; demand not verified.

**Feasibility**: trivial client-side. Price assumptions need Ascervon's own rates.

## 17. Favicon generator

**Competitors**
- RealFaviconGenerator, https://realfavicongenerator.net. Generates HTML markup, SVG favicon, multi-platform icons and a favicon checker ([site](https://realfavicongenerator.net/)). Repo 641 stars, licence not shown on repo page ([GitHub](https://github.com/RealFaviconGenerator/realfavicongenerator)). Whether images are uploaded to a server: **not verified**.
- favicon.io, https://favicon.io (not fetched).

**Gaps**: possible privacy angle (client-side only) if incumbents upload; not verified. Opportunity: text/emoji/SVG to full icon set plus `site.webmanifest`, dark-mode SVG favicon.

**Demand proxies**: HN posts 3 to 6 points ([HN](https://news.ycombinator.com/item?id=44582300)). Demand not verified.

**Feasibility**: canvas resizing client-side; ICO encoding small; zip via a client library.

## 18. Design token converter

**Standard status**: the Design Tokens Community Group announced the first stable version, 2025.10, on 2025-10-28 ([W3C CG post](https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/)). The Format Module is a Final Community Group Report ([Format Module 2025.10](https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/)); a Resolver Module was published alongside ([Resolver](https://www.w3.org/community/reports/design-tokens/CG-FINAL-resolver-20251028/)). Note: a Community Group report is not a W3C Recommendation.

**Competitors**: Style Dictionary, https://styledictionary.com, Apache-2.0, 4.9k stars ([GitHub](https://github.com/style-dictionary/style-dictionary)), v5.8.0 on npm; supports DTCG `$value`/`$type` since v4 (third-party summaries; official doc page **not fetched**). Tokens Studio, https://tokens.studio ([DTCG conversion docs](https://docs.tokens.studio/convert-to-dtcg-format)). Terrazzo, https://terrazzo.app (not fetched).

**Gaps**: these are build tools or Figma plugins. Opportunity: a paste-in web converter (DTCG 2025.10 JSON to CSS variables, Tailwind v4 theme, SCSS, Swift/Kotlin) with validation messages.

**Demand proxies**: `style-dictionary` 3,578,302/wk. HN "Design Token-Based UI Architecture", 177 points, 2024-12-17 ([HN](https://news.ycombinator.com/item?id=42445834)).

**Feasibility**: Style Dictionary v5 browser support **not verified**; a custom converter for the common token types is a modest build.

## 19. Brand guidelines generator

**Competitors**: Cloudinary PDF Brand Guidelines, https://cloudinary.com/tools/pdf-brand-guidelines (browser, PDF download, per its listing); HubSpot Brand Kit Generator, https://hubspot.com/brand-kit-generator; Guidelines Online ([Product Hunt](https://www.producthunt.com/products/guidelines-online/makers)); Flipsnack, https://www.flipsnack.com/brand-book (features vary by plan); Template.net templates.

**Gaps**: many produce a static PDF or require a vendor account. Opportunity: the "brand studio" (below) that combines palette, type, logo usage and tokens into a PDF plus a token/CSS zip, with all processing local.

**Demand proxies**: HN "Build a professional brand book in 5 minutes for free", 2 points ([HN](https://news.ycombinator.com/item?id=24198215)). Big vendors (HubSpot, ClickUp) building free versions suggests marketing value; search demand not verified.

## 20. Business card / mockup generators

**Competitors**: Canva (with Smartmockups), https://www.canva.com; Device Frames, 72 points on HN ([HN](https://news.ycombinator.com/item?id=32577027)); Mockup Generator Show HN, 9 points ([HN](https://news.ycombinator.com/item?id=37850197)). Canva's terms and free limits **not verified**.

**Gaps**: Canva dominates. Opportunity limited to a brand-studio export step (print-ready business card PDF with bleed, browser screenshot frames). Low priority as standalone.

## 21. Website audit tools (Lighthouse / PageSpeed)

**Why they need servers**: Lighthouse "requires Node 22 (LTS) or later" for the CLI and drives a local Chrome install ("any detected Chrome Canary or Chrome stable will be used") ([GitHub](https://github.com/GoogleChrome/lighthouse), Apache-2.0, 31.4k stars). A web page cannot load and measure another origin's page because of browser same-origin rules, so a browser-only audit is not possible. The PageSpeed Insights API is an alternative ([docs](https://developers.google.com/speed/docs/insights/v5/get-started)); the page mentions appending `key=yourAPIKey`; quota and cost were **not stated** on the fetched page.

**Competitors**: PageSpeed Insights, https://pagespeed.web.dev; WebPageTest, https://www.webpagetest.org; GTmetrix, https://gtmetrix.com (not fetched).

**Recommendation**: do not build an audit engine. A "checklist" tool (manual audit plus links to PSI) is possible but weak. `lighthouse` npm 9,076,066/wk shows developer interest, not need for another tool.

---

## Brand studio feasibility (client-side)

**PDF generation**
- pdf-lib: MIT, 8.7k stars, custom fonts via `@pdf-lib/fontkit` and `registerFontkit` ([GitHub](https://github.com/Hopding/pdf-lib)); npm 38,400,826/wk; latest npm version 1.17.1. `@pdf-lib/fontkit` MIT, 9,754,812/wk.
- jsPDF: MIT, npm v4.2.1, 23,038,137/wk ([npm](https://www.npmjs.com/package/jspdf)).
- Note: pdf-lib's npm version has not changed from 1.17.1; maintenance activity should be checked before committing (release date **not verified**).

**PNG/SVG export**
- `html-to-image` MIT, 14,514,141/wk; `modern-screenshot` MIT, 6,150,217/wk; Satori (MPL-2.0) for SVG from JSX; native `canvas.toBlob` for PNG.

**Colour libraries**: culori 4.0.2 MIT; colorjs.io 0.7.1 MIT (see section 1).

**Image processing**: Squoosh codecs compile to `.wasm` ([codecs README](https://github.com/GoogleChromeLabs/squoosh/tree/dev/codecs)); jSquash packages are Apache-2.0.

**Font licensing for exported PDFs and kits** (OFL FAQ, [openfontlicense.org/ofl-faq](https://openfontlicense.org/ofl-faq/)):
- Embedding in documents is allowed "either in full or a subset" (1.12), and embedding "does not change the license of the document itself" (1.13).
- Shipping font files in a downloadable zip is distribution: "include the full font package, including any copyright notices and licensing information" (1.7).
- Subsetting a font for webfont delivery counts as modification (2.6); fonts with Reserved Font Names then need a different name. Safer: link to Google Fonts in the kit rather than bundling modified files.
- Google Fonts also hosts fonts under Apache-2.0 and other licences; the Google Fonts FAQ page (https://fonts.google.com/faq) rendered without text to our fetcher, so per-font licence handling is **not verified**. Read each family's licence from its metadata before bundling.

---

## Cloudflare pricing (read 2026-12-13)

**Workers** ([developers.cloudflare.com/workers/platform/pricing](https://developers.cloudflare.com/workers/platform/pricing/))
- Free: requests "100,000 per day"; CPU "10 milliseconds of CPU time per invocation".
- Paid: "a minimum charge of $5 USD per month for an account"; requests "10 million included per month" and "+$0.30 per additional million"; CPU "30 million CPU milliseconds included per month" and "+$0.02 per additional million CPU milliseconds".

**Workers Static Assets** (same page): "Requests to static assets are free and unlimited."

**Workers KV** (same page)
- Free: reads "100,000 / day"; writes, deletes, lists "1,000 / day" each; storage "1 GB".
- Paid: reads "10 million/month, + $0.50/million"; writes, deletes, lists "1 million/month, + $5.00/million" each; storage "1 GB, + $0.50/ GB-month".

**D1** (same page)
- Free: rows read "5 million / day"; rows written "100,000 / day"; storage "5 GB (total)".
- Paid: rows read "First 25 billion / month included + $0.001 / million rows"; rows written "First 50 million / month included + $1.00 / million rows"; storage "First 5 GB included + $0.75 / GB-mo".

**R2** ([developers.cloudflare.com/r2/pricing](https://developers.cloudflare.com/r2/pricing/))
- Standard storage "$0.0185 / GB-month"; Infrequent Access "$0.01 / GB-month".
- Class A "$4.50 / million requests" (Standard), "$9.00 / million requests" (IA). Class B "$0.36 / million requests" (Standard), "$0.90 / million requests" (IA).
- Free tier (Standard only): "10 GB-month / month", Class A "1 million requests / month", Class B "10 million requests / month".
- Egress: "There are no charges for egress for any storage class."
- The page also notes the Standard rate moved from $0.015 to $0.0185 per GB-month, with existing pay-as-you-go subscriptions keeping the old rate until March 15, 2027 (as summarised by our fetcher; re-check before quoting externally).

**Rate Limiting binding** ([docs](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/)): no price or plan availability stated on the binding page or the Workers pricing page. **Not verified.** The docs describe it as eventually consistent, enforced per location, with a period of 10 or 60 seconds.

**Turnstile** ([developers.cloudflare.com/turnstile/plans](https://developers.cloudflare.com/turnstile/plans/)): Free plan price "Free"; "Up to 20 widgets" per account; "Unlimited challenges"; 10 hostnames per widget; 7-day analytics lookback. Enterprise: contact sales, unlimited widgets, up to 200 hostnames per widget, 30-day lookback.

**Web Analytics** ([about](https://developers.cloudflare.com/web-analytics/about/), [overview](https://developers.cloudflare.com/web-analytics/)): described as "free, privacy-first analytics for your website"; "Available on all plans"; "does not collect or use your visitors' personal data". The fetched pages did **not** mention cookies, so "cookieless" is **not verified** from these pages.

**Workers AI** ([developers.cloudflare.com/workers-ai/platform/pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)): "$0.011 per 1,000 Neurons"; "10,000 Neurons per day at no charge"; "included in both the Free and Paid Workers plans". Not needed under the no-paid-API, browser-compute plan.

**Implication**: a static Labs site on Workers Static Assets has no request cost. Only optional extras (URL fetch for meta tags, saved share links in KV/D1) touch metered products, and their free allowances above are large relative to a small studio's traffic (traffic estimate not made).

---

## Ranked recommendation (8 to 10 tools)

Ranking weighs: differentiation gap, fit with Ascervon's audience (developers, designers, founders), build cost, upkeep, and the demand proxies above. None of the proxies is a search volume.

1. **OKLCH palette and scale generator with contrast matrix and token export.** Strongest proxies (HN 859 points on OKLCH; palette tools 131 to 497 points; colorjs.io and culori in the millions per week). Gap: one free, ad-free tool combining scale, contrast and DTCG/Tailwind export. Use WCAG 2.x; hold APCA pending licence review.
2. **Brand studio (palette plus type plus logo rules into PDF and token zip).** The flagship that ties the others together and suits founders; pdf-lib/jsPDF (MIT) and OFL embedding rules make it feasible client-side. Demand not verified, but it showcases studio skill directly.
3. **Type scale plus font pairing (one tool).** Typescale reached 147 points on HN; Fontjoy has no export. Cheap to build, natural input to the brand studio.
4. **Batch image compressor (WASM, nothing uploaded).** Squoosh interest is visible on HN (241 points) but Squoosh is single image; jSquash (Apache-2.0) cuts build cost. Useful to every audience.
5. **Easing editor (cubic-bezier plus spring to `linear()`).** Fills a fragmentation gap between three separate tools; small build; strong fit for designers and front-end developers.
6. **CSS gradient generator with OKLCH interpolation, conic and layered mesh-like output.** Incumbent (cssgradient.io) shows linear/radial only; low build cost.
7. **Open Graph image generator plus meta tag/JSON-LD head builder.** Satori runs in the browser; combine OG image, meta tags and JSON-LD into a single "share-ready head" tool to stand apart from single-purpose incumbents.
8. **Design token converter (DTCG 2025.10).** Spec is newly stable, so a paste-in converter is timely; niche but high-intent developer audience.
9. **Website project cost estimator.** Weak proxies, but the most direct lead-generation fit for a studio; must state assumptions honestly to beat quote-gated agency versions.
10. **Liquid glass generator (with fallbacks and contrast check).** Trend-driven, low HN scores, Chromium-only refraction; worth it only as a quick, shareable showcase.

**Deprioritise**: LLM cost calculator (crowded, high pricing-data upkeep), SVG optimiser (SVGOMG is strong and free), favicon generator (incumbent strong; privacy angle unverified), website audit (needs servers), standalone mockups (Canva dominates), automation ROI calculator (fine as a later lead magnet; many vendor equivalents).
