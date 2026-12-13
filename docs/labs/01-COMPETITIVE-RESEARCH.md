# 01 · Competitive research

Status: research summary, read 13 Dec 2026. Full sources: Appendix C (component libraries,
creative-coding resources, shadcn registry format) and Appendix B (tools, brand tools,
Cloudflare pricing). Every fact here has a link there. Star counts are GitHub's rounded
display figures read on that date; catalogue sizes are quoted as each site states them.

## 1. The landscape in one table

| Platform | Model | Code licence | Paid tier (published list price) | Notes |
|---|---|---|---|---|
| shadcn/ui | CLI and registry; MCP server for agents | MIT | None | The distribution standard. Default primitives moved to Base UI in July 2026. About 131k stars. |
| React Bits | shadcn CLI, jsrepo, copy | **MIT + Commons Clause** (not open source; forbids redistributing or porting the components) | Pro exists, price not verified | Animated components and WebGL backgrounds; JS/TS and CSS/Tailwind variants. Better reduced-motion handling than most in our sample. |
| Magic UI | shadcn CLI | MIT (free); Pro proprietary | Pro $199 one-time | Landing-page effects: marquee, shimmer button, border beam, globe. |
| Aceternity UI | shadcn registry, MCP | Proprietary "Aceternity License" (no redistribution of source, modified or not) | $169 / $199 / $1,590 one-time | The most imitated effects (spotlight, aurora, beams). Three items sampled had no reduced-motion handling and no ARIA. |
| 21st.dev | Community marketplace, CLI, MCP | Varies by author; platform terms claim demos | Membership, price not shown | The site states 12,000+ components. Free users limited to two copies a day. |
| coss ui (formerly Origin UI) | shadcn registry | MIT | None found | Dense, practical form components on Base UI. |
| Motion Primitives | shadcn registry | MIT | Pro, price not verified | Motion components; none of the three files checked handle reduced motion. |
| Animata | Copy | MIT | None | Requires Tailwind; no accessibility documentation. |
| Cult UI | shadcn registry | MIT | Pro, price not shown | Skeuomorphic and Apple-like components. |
| Hover.dev | Copy | Proprietary (no competing service) | $49 shown against $149 | Text-scramble and hover effects. |
| Skiper UI | shadcn registry | Site terms reserve all rights and forbid copying, while distributing by copy | $129 one-time | Licence contradicts its own distribution. |
| Kokonut UI | shadcn CLI, MCP | MIT | Pro $159 lifetime | AI chat and agent components; strongest accessibility in our sample. |
| Radix, Base UI, React Aria | npm (React Aria also a registry) | MIT, MIT, Apache-2.0 | None | Accessible unstyled primitives. Labs should build on one of these rather than hand-roll ARIA. |
| Paper Shaders | npm | Apache-2.0 | None | Zero-dependency WebGL shaders for designers; no published fallback or reduced-motion guidance. |
| Shadertoy | Web | Default widely reported as CC BY-NC-SA 3.0 (primary terms page not reachable) | n/a | Reading material only for a commercial library. |
| The Book of Shaders | Web | All rights reserved; no use in any product or site | n/a | Learning only. |
| Unicorn Studio, Spline | No-code editors | Proprietary | $168/year; $15 to $70/month | Editors, not libraries; Spline code export needs a paid plan. |

## 2. What is saturated

An editorial judgement from the catalogues above: aurora and mesh gradients behind hero
text; spotlight and cursor-glow cards; beams and animated borders; logo marquees; shimmer
buttons; bento grids; split, scramble and typewriter text; particles, sparkles and three.js
globes; glassmorphism and "liquid glass" (18 entries in the shadcn directory mention glass);
dynamic-island and dock mimicry; AI chat kits. Several of these are already retired on
ascervon.com by the Phase II creative standards (marquees, frosted cards, glows), so Labs
must not reintroduce them as "free components" either.

## 3. What is weak across the field

1. **Accessibility is uneven and undocumented.** Missing focus styles, no ARIA on
   interactive effects, reduced-motion support present in source but absent from docs.
2. **Reduced motion means "off".** The effect is removed rather than replaced with a
   designed still state.
3. **Weight is hidden.** Single components pull three.js with helpers or GSAP; no platform
   checked publishes per-component size or frame cost.
4. **Tailwind lock-in.** Nearly every effect library assumes Tailwind.
5. **Licences that look open but are not**, or that contradict the distribution model.
6. **Shader provenance.** Code ported from non-commercial sources is unusable in a free
   commercial-use library.
7. **No fallback documentation** for GPU and SVG-filter effects, which often work only in
   Chromium.
8. **Registry reliability.** Of 653 registries in the shadcn directory, 64 were listed as
   unavailable and 53 as degraded on the day we read it.

## 4. Where Ascervon can be distinctive

The directory is crowded, and many registries already *claim* each category ("physically
based refraction", "reduced-motion safe", "editorial"). Adjectives will not differentiate
us. **Published, checkable evidence will**:

| Opportunity | What Ascervon publishes for every item |
|---|---|
| Glass and refraction that tells the truth | A tiered path (WebGL refraction, SVG displacement, `backdrop-filter`, opaque) with a browser matrix and text-contrast checks for each tier |
| Performance as documentation | Measured compressed size, dependencies, GPU use, DPR cap, idle cost, off-screen pause, printed on the page and in the registry item's `meta` |
| Reduced motion as a designed state | A specified still composition, shown beside the animated one in the demo |
| No Tailwind lock-in | React plus CSS Modules on CSS custom properties; works with or without Tailwind |
| Editorial and print-grade typography | Optical-size headings, sidenotes that become footnotes on phones, tabular schedules, hanging punctuation: almost absent from the directory |
| Engineering and agent interfaces with real states | Trace waterfalls, log tails, approval gates and eval ledgers with live-region rules, keyboard-first flows and screen-reader notes (the Stage 3 engines are a head start) |
| Licence clarity | One OSI licence for all code, an explicit licence for media, and a provenance note on every shader |
| Craft the others cannot copy | Original art direction drawn from the Phase II materials (obsidian, black chrome, optical glass, paper), and components that are visibly products, not effects |

## 5. Distribution facts that shape the build

- **Registry format.** Root `registry.json` (schema `https://ui.shadcn.com/schema/registry.json`),
  one item per `registry-item.json` (schema `https://ui.shadcn.com/schema/registry-item.json`).
  Item types include `registry:component`, `registry:ui`, `registry:block`, `registry:lib`,
  `registry:hook`, `registry:theme`, `registry:style`, `registry:font` and `registry:file`.
  Items carry `dependencies`, `registryDependencies`, `files`, `cssVars`, `css`, `docs`,
  `categories` and `meta`.
- **Install.** `shadcn add <url>` works for any URL. A namespace is declared by the user in
  `components.json` (`"@ascervon": "https://ascervon.com/labs/r/{name}.json"`), after which
  `shadcn add @ascervon/<name>` works. Namespaces are decentralised; listing is optional.
- **Agents.** The shadcn MCP server reads the same configuration, so coding agents can find
  and install from our registry with nothing extra from us.
- **Directory.** Listing in the public index is by pull request; it requires an open-source,
  public, flat registry whose *index* does not inline file content, and listed registries are
  health-monitored. `@ascervon` was not taken on 13 Dec 2026. Submitting is an outbound
  action and needs the founder's authorisation.

## 6. Tools, brand tools and playgrounds

Summarised in doc 11 with evidence in Appendix B. In short: colour (especially OKLCH),
type scale, image compression and social-card tooling show the clearest signs of interest;
the liquid glass trend is visible but thin; incumbents in most tool categories are either
ad-supported, upload-based, single-purpose, or lead magnets that hide their formulas. That
is the opening: complete, honest, local tools that export real code.

## 7. What we must not do

- Port or "rewrite from" any of the proprietary or restricted sources above.
- Recreate their signature effects under new names.
- Claim parity or superiority in public copy without a published, reproducible comparison.
