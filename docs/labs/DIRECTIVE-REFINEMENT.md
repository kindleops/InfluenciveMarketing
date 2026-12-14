# Founder directive: Founding Collection creative refinement (14 Dec 2026)

Recorded here as **F-14D-REFINE** so every lane works from the same text. This is a summary
of the founder's message. Where the message is quoted, it is quoted.

## Status

The architecture, interfaces, typography, optical effects and tooling are "promising".
Finish the accessibility fixes, the clean-project installation tests and the cross-browser
tests before calling the Founding Collection complete. Next, elevate Labs "from a
sophisticated resource documentation platform into an extraordinary creative technology
destination".

## Sections

| § | Topic | What it asks for |
|---|---|---|
| 01 | **Homepage** | Keep the typographic identity and optical concepts. The homepage should **demonstrate resources, not list categories**: live component previews, meaningful pointer and touch interactions, cinematic transitions, featured resources, curated collections, interactive brand previews, playground demonstrations and clear discovery paths. No generic card grids, unnecessary decoration or repetitive AI aesthetics. |
| 02 | **Discovery** | Three modes: a **visual gallery** (working previews; interact without opening the docs), a **technical index**, and **curated collections**. Search, filtering, categories and related resources. Suspend expensive animation and GPU work off screen. Lightweight static previews and reduced-motion alternatives. |
| 03 | **Component pages** | A large interactive preview, a **full-screen mode**, meaningful customisation, **desktop and mobile previews**, **light and dark environments** where applicable, reset, copyable source, install, shareable configurations, **downloadable examples**, **measured performance**, accessibility and **related components**. The preview must show the component's value at once; documentation must not overwhelm the creative experience. |
| 04 | **Composer** | Prepare the architecture for combining compatible components into website sections: background, typography, navigation, glass, hero, motion, buttons, layout, responsive previews, tokens, share links and working React export. Use a **controlled component registry**, never unrestricted visitor code. Browser-side. A **small proof of concept** if it does not delay the release. Not a website builder. |
| 05 | **Brand kits** | Fenwright and Halvarre presented as complete fictional **brand launches**, each individually art-directed: identity, logo geometry, type specimens, palettes, packaging, stationery, signage, social, website previews, customisation and editable downloads. Original assets. Fictional status and licence limits stay clear. |
| 06 | **Tools and playgrounds** | A useful, inviting, visually sophisticated tools directory that explains each tool through what it actually does. Relationships between tools and components, with configurations moving between them where practical:<br>• glass generator → optical components;<br>• easing → motion components;<br>• palette → Brand Studio;<br>• typography → kinetic type;<br>• kits → example websites. |
| 07 | **Engagement** | Share links, copyable code, featured collections, new releases, random experiments, related components, **local favourites**, optional release announcements. No accounts for basic access. No fabricated counts, popularity indicators, aggressive prompts or unnecessary tracking. |
| 08 | **Infrastructure** | Document why ordinary routes invoke the Worker despite static generation. Investigate layouts, request APIs, auth, middleware and OpenNext configuration. Identify public routes that can safely become static or cached. **Keep this separate** from the Founding Collection. Never weaken preview authorisation, tenant isolation, authentication or private data protection. **Measure** Worker invocation and CPU rather than relying on route classification or local timings. Existing Cloudflare account only. |
| 09 | **Final verification** | Accessibility, typecheck and lint, clean-project installs, Chromium, Firefox and WebKit, keyboard and touch, responsive, reduced motion, exports, download integrity, licensing review, Cloudflare build, production-equivalent runtime checks, an independent creative review. Real desktop and mobile screenshots and recordings, delivered as **downloadable archives organised by resource and interaction**. Distinguish implemented features from proposed ones. |
| 10 | **Release discipline** | Do not delay the Founding Collection with more features. Finish and verify it first. The Composer and engagement features are incremental. Keep isolated from the Phase II flagships. No public deploys, subscriptions, repositories or paid resources without authorisation. |
