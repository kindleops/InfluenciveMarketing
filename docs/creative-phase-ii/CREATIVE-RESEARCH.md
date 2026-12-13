# Creative research: how premium, art-directed digital experiences are made

Prepared 2026-12-13. Purpose: pull out principles (not designs, assets, interfaces or branding) from leading product companies, studios and recent award winners, and turn them into guidance for an original visual language.

---

## 0. Method and limits

- **Sources.** (a) Public homepages and product pages, fetched as text. (b) Raw HTML and linked CSS pulled with `curl`, then parsed for `font-family`, `@font-face` files, `<video>`/`<canvas>` use, data attributes and library signatures (GSAP, Lenis, three.js). (c) Design-team blog posts, studio case studies, Awwwards entry pages (scores, palettes, stacks), and reputable trade press (Wallpaper, Dezeen, It's Nice That, Codrops).
- **Limits.** Text fetches cannot see rendered visuals. Several sites are client-rendered shells: palantir.com, anduril.com, activetheory.net (11 KB HTML) and resn.co.nz (4 KB HTML) returned almost no readable content. For those I use their CSS and font files plus third-party analysis, and say so. Medium (Active Theory's blog), Fast Company and Design Week returned HTTP 403. Where I rely on a search summary of those pages, the text says so.
- **Evidence key.** "Verified in markup" means I saw it in this session's HTML/CSS. Claims from a write-up carry the write-up's URL.

### 0.1 Observed type and rendering stacks (verified in markup, Dec 2026)

| Site | Typefaces found in CSS / font files | Rendering and motion signals |
|---|---|---|
| apple.com/macbook-air | SF Pro system stack. ~30 role-based `typography-*` tokens (e.g. `typography-section-intro`, `typography-feature-card-headline`, `typography-gallery-card-caption`) | `inline-media` with `with-static` fallback, `play-pause-button`, `data-inline-media-pause-on-exit`, `-reset-on-exit`, 87 `data-lazy`, `data-anim-scroll-group`, HLS (`.m3u8`) |
| linear.app | InterVariable | Light page, mostly static |
| stripe.com | Söhne, Source Code Pro (Medium) | One `<canvas>`; product fragments built as live HTML |
| vercel.com | Geist Variable, Geist Mono, Geist Pixel (Circle, Grid, Line, Square, Triangle) | "Drop to deploy" interactive hero |
| anthropic.com | Anthropic Sans, Anthropic Serif, Anthropic Mono (roman and italic) | One `<canvas>`, Lottie |
| openai.com | OpenAI Sans, OpenAI Sans Variable Scripts, LF Serif, mono variable | Prompt box as hero |
| nvidia.com | NVIDIA Sans VF (proprietary EULA) | Two `<video>` |
| nothing.tech | Ndot (dot matrix), NType82, Lettera Mono LL, Geist Variable, Geist Mono Variable | Mux streaming video |
| anduril.com | Helvetica Now Display (ExtLt to ExtBlk), Elios | Lenis, WebGL |
| palantir.com | Alliance No.1, Alliance No.2 | Client-rendered |
| instrument.com | Instrument Sans, Instrument Serif (+ Italic), Instrument Mono | Heavy Vimeo work grid, three.js signatures |
| basicagency.com | Scto Grotesk A | Reel video, drag carousels |
| locomotive.ca | LocomotiveNew (custom), Helvetica Now Display | Canvas, video |
| activetheory.net | NB Architekt | Whole experience in WebGL (11 KB HTML shell) |
| area17.com | Suisse Intl (Book, Regular) | Seven `<video>` |
| darkroom.engineering | AS Therma (Bold Condensed), AS Module (variable), Replica Mono | Lenis (21 refs), GSAP, WebGL, Mux, 9 `prefers-reduced-motion` rules |
| fantasy.co | Suisse Intl, Suisse Intl Condensed Bold | Mux (79 refs), Lenis, 16 `<video>` |
| wearecollins.com | Graphik, Portrait Text | Mux video |
| pentagram.com | Plain, Neue Haas | 28 `<video>` |
| scoutmotors.com | Scout Sans (Regular, SemiCondensed, Wide), IBM Plex Mono | Video with poster, canvas, Lenis |
| ethiack.com | FK Grotesk, FK Grotesk Mono, FK Display, FK Raster Grotesk | WebGL shaders, Lenis, four `<video>` |
| landonorris.com | Brier (variable) | 21 `<canvas>`, GSAP ScrollTrigger, Lenis |
| zrk.technology | (Webflow-hosted) | GSAP (88 refs), ScrollTrigger, Lenis, Lottie, video |
| secure-the-unknown.cyera.com | Haffer (variable), Season Mix (variable) | WebGL |
| huxleysaga.com | NB Architekt Light and Regular | three.js, Lenis, Lottie, reduced-motion rule |
| grail-app.com | PP Pangaia Light, Switzer Variable | three.js |
| labs.griflan.com | Helvetica Neue LT Pro, TAN Memories, Roboto Mono | Shows "This site needs WebGPU" gate |

**What the table shows.** Every leading product company uses either a bespoke face (Anthropic Sans/Serif/Mono, OpenAI Sans, NVIDIA Sans, Ndot, Scout Sans) or a distinctive licensed one (Söhne, Alliance, Helvetica Now, Suisse, Graphik/Portrait, Plain). None uses an untuned default. Monospace shows up as a third voice in most of them, and in the best cases it is limited to code, specs and legal text: Stripe (Source Code Pro), Scout Motors (IBM Plex Mono for specs), Ethiack (FK Grotesk Mono for console snippets).

---

## 1. Analyses: product and platform companies

### Apple — apple.com/macbook-air, apple.com/macbook-pro
- **Composition and pacing.** Pages are chapters (Overview, Tech Specs, Compare, Buy in a sticky local nav). Each chapter opens with a short headline ("Might takes flight.", "M5. The chip that zips.", "Built to go places.") and then a denser block: stat callouts ("Up to 9.5x faster than MacBook Air with M1"), each tied to a numbered footnote. Quiet statement zones alternate with dense proof zones. Verified in page text.
- **Typography.** One family across optical sizes, managed through role-based tokens rather than a raw size scale. About 30 named roles appear in the markup (`section-intro`, `section-headline`, `feature-card-label/headline/body`, `gallery-card-caption`, `product-tile-price`). The voice is editorial and playful in headlines, technical and footnoted in body copy.
- **Motion and media.** Autoplaying media is a managed component, not a bare `<video>`. Each `inline-media` has a static fallback (`with-static`), a visible play/pause button with a descriptive `aria-label` ("Play animation of m5 chip"), and pauses or resets when it leaves the viewport (`data-inline-media-pause-on-exit`, `-reset-on-exit`). Scroll-linked groups are declared (`data-anim-scroll-group`), and 87 assets are lazy. Older product pages (AirPods Pro) drove a canvas image sequence from scroll progress and served a single fallback image on constrained connections ([CSS-Tricks reconstruction](https://css-tricks.com/?p=308477)).
- **Product presentation.** Hardware appears in studio renders and film. Software appears as real UI inside device frames ("Get the highlights" gallery, feature cards that open modals). Apple does use rounded cards, but each one is a discrete, tappable object that opens detail. Cards are never a default wrapper for paragraphs.
- **Mobile.** The local nav collapses to a menu. Galleries become swipe rails with captions. Art-directed crops replace scaled desktop frames (general observation; consistent with the `small-12` / `medium-12` / `large-10` grid classes in the markup).
- **Motion principle.** Apple's HIG says to add motion purposefully, never "for the sake of adding motion", and to minimise or remove it under Reduce Motion ([HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion)).

### Linear — linear.app
- **Typography.** InterVariable sitewide (verified). Linear's own redesign post moved headings to Inter Display "for more expression" and kept text in Inter ([Linear: How we redesigned the Linear UI](https://linear.app/now/how-we-redesigned-the-linear-ui)). The lesson: a common family can feel owned when display and text optical cuts are separated and the spacing is tuned.
- **Colour system.** Themes are generated in LCH from three variables (base, accent, contrast) instead of 98 hand-set values. Brand blue was deliberately limited for a "more neutral, timeless" UI. A later refresh moved greys from cool blue toward "warmer, less saturated" ([Behind the latest design refresh](https://linear.app/now/behind-the-latest-design-refresh)).
- **Restraint.** "Don't compete for attention you haven't earned." Borders and dividers that had "quietly proliferated" were removed, so structure is "felt, not seen". Icons were scaled down and decorative coloured backgrounds dropped (same source).
- **Page pacing.** The homepage pairs a two-part headline ("Review more than just code. Understand what's changed and why.") with one or two named product modules, broken up by attributed customer quotes. There is a numbered lifecycle (Intake, Plan, Build, Review) and the page closes on the same CTA pair it opens with (verified in text).
- **Product presentation.** The product itself is the image: real interface fragments for issues, reviews and agents, not abstract charts. Quality claims rest on alignment work users "feel after a few minutes" (UI redesign post).

### Stripe — stripe.com
- **Typography.** Söhne for everything, Source Code Pro only for code (verified). The headline is long, specific and footnoted ("Accept payments, handle business banking,¹ and implement custom revenue models…").
- **Product presentation.** Product capabilities are rendered as live HTML mini-interfaces, not screenshots: a card form using the public test number 4242 4242 4242 4242, a usage meter ("Tokens $0.01 per 1,000 units"), and a fraud analysis that resolves to "Risk profile complete 100%" with per-signal risk scores (verified in page text). Each product gets its own native interface primitive.
- **Proof.** A stats band carries concrete, dated numbers ("$1.9T in payments volume processed in 2025", "99.999% historical uptime").
- **Motion engineering.** Animate only `transform` and `opacity`. Avoid built-in `ease`/`linear` in favour of custom `cubic-bezier` (e.g. `(.2,1,.2,1)` over 800 ms for a large slide). Keep most animations under 500 ms. Trigger demos once with IntersectionObserver at `threshold: 1`, then disconnect. Disable all decorative animation under `prefers-reduced-motion`. Draw devices in CSS (a laptop in under 1 KB) ([Connect: behind the front-end experience](https://stripe.com/blog/connect-front-end-experience)).
- **WebGL discipline (globe).** Target 60 fps. Cull geometry from about 60,000 to about 20,000 dots. Turn off antialiasing to fix frame drops on high-DPI screens. Pause other animations while scrolling and stop the globe once it scrolls past. Keep a static image fallback ready. "Most of what's possible in WebGL works on mobile without modification" ([Stripe: globe](https://stripe.com/blog/globe)).
- **Caution.** Stripe's 2020 mesh gradient (minigl, reverse-engineered by Kevin Hufnagl, [Bram.us](https://www.bram.us/2021/10/13/how-to-create-the-stripe-website-gradient-effect)) was original then. It has since been cloned so widely that it now signals "template", and users reported battery drain. Original once does not mean original now.

### Vercel — vercel.com
- **Typography.** Geist Sans and Geist Mono (OFL), plus five Geist Pixel variants, all verified in font files ([Geist font repo](https://github.com/vercel/geist-font)). A mono and a pixel face give the brand a technical voice it owns.
- **Grid as visual identity.** The grid draws guides for every row and column slot whether or not cells are filled (`display: contents`), places crosses at intersections, and stays in the same position across pages to reduce perceived layout shift. 360 px columns keep 14–16 px text at a readable measure ([Rauno: Vercel](https://rauno.me/craft/vercel)).
- **Hero layering and performance.** The stack is heading, SVG triangle, CSS grid, SVG rays, CSS gradient, then a GLSL shader. First paint uses CSS and SVG only. The shader is code-split, fades in afterwards, and is skipped on low-powered devices (same source).
- **Motion choreography.** High-novelty animations are never placed back-to-back; low-novelty micro-animations fill the gaps. Ambient loops pause through `animation-play-state` under reduced motion rather than being removed, and a blinking caret is forced visible so it never freezes invisible (same source).
- **Interaction as proof.** The current hero is "Drop to deploy", a real action (verified in text). Accent colour is reserved for calls to action so it keeps its meaning. Components use container queries (`container-type: inline-size`), which lets modules recompose on mobile instead of just shrinking.

### Anduril — anduril.com (client-rendered; markup plus third-party analysis)
- **Typography.** Helvetica Now Display across its full weight range, from ExtraLight to ExtraBlack (verified in font files), with a secondary face, Elios. One neutral grotesk carries the whole brand through weight contrast alone.
- **Palette and imagery.** Stark black and white. The only colour comes from products in their operating environments: air, sea, land ([UI/UX Showcase](https://uiuxshowcase.com/industrial-design/anduril-defence-technology/)). Hardware credibility comes from location photography and film of real systems, not renders on gradients.
- **Structure.** The product line is organised by domain (air: Bolt, Ghost, Fury; sea: Copperhead, Dive-LD; land: Sentry) with the Lattice software platform as the spine (same source).
- **Tech.** Lenis and WebGL signatures appear on the homepage and on product pages such as /fury (verified). Brand, photography, video and industrial design sit under one in-house design team (per job listings summarised in search).

### Palantir — palantir.com (client-rendered; CSS only)
- **Typography.** Alliance No.1 and No.2, with tokenised roles (`--headline-100-family`, `--details-earmark-family`, `--details-captions-family`), verified in CSS. The naming points to an editorial system with distinct caption and "earmark" (marginal note) roles.
- **Palette.** The logo has been black on white for about twenty years with no accent hue ([DesignRush](https://www.designrush.com/best-designs/logo/palantir)). A third-party style reference describes the investor site as dark, with high-contrast type and Alliance No.2 body text at 14–16 px ([Refero](https://styles.refero.design/style/6bc3526f-0a25-4198-8a57-07872946988e)). Unverified visually this session.
- **Takeaway.** Authority comes from typographic seriousness and refusing decoration. No visual claims beyond the CSS are made here.

### Anthropic — anthropic.com
- **Typography.** A custom triad, Anthropic Sans, Anthropic Serif and Anthropic Mono, each with italics (verified). The earlier system was Styrene (headings) with Tiempos (body) ([type.today](https://type.today/en/journal/anthropic)). The custom pair is credited to Chester Jenkins / BSPK in late 2025 ([FontAlternatives](https://fontalternatives.com/inspiration/anthropic-styrene/)). An editorial serif carries argument and long-form; the sans handles navigation and UI.
- **Composition.** The homepage leads with a single declarative sentence and a short paragraph, then dated announcements ("Nov 9, 2026", "Sep 22, 2026") with model-detail links. Pagination numerals ("01 / 04") are information, not decoration (verified in text).
- **Voice.** Research-paper restraint: few images, precise copy, dates and document names (System Card, Responsible Scaling Policy) as the visual rhythm.
- **Motion.** Minimal: one canvas, Lottie (verified). Stillness is the default and signals seriousness.

### OpenAI — openai.com
- **Typography.** OpenAI Sans, made with ABC Dinamo, replaced "six or seven" typefaces ([Wallpaper](https://www.wallpaper.com/tech/openai-has-undergone-its-first-ever-rebrand-giving-fresh-life-to-chatgpt-interactions)). CSS also loads LF Serif and a mono variable (verified). The 2023 AREA 17 site used Klim's Signifier and Söhne ([Fonts In Use](https://fontsinuse.com/uses/52248/openai-website)).
- **Principles.** "Simplify, space, imperfection, vivid." The round "O" has a deliberately imperfect counter to avoid "robotic precision". "The point" (a black circle for cursor and response origin) drives letterforms, grid and spacing (Wallpaper). One founding geometric idea runs through type, layout and motion.
- **Product as hero.** The homepage opens with the live prompt box, "What can I help with?" (verified). The product itself is the hero interaction.
- **Imagery.** Commissioned photographers (landscape, still life, abstract) paired with generated textures under "essential" human curation (Wallpaper). Motion was developed with Studio Dumbar, and the "Emotive Point" is coded so it responds to input rather than playing a fixed animation.

### NVIDIA — nvidia.com
- **Typography and colour.** NVIDIA Sans VF, proprietary under EULA ([license](https://raytracing-docs.nvidia.com/iray/ext/fonts/nvidia-sans/NVIDIA_Sans_EULA_20220602_FINAL.pdf)). One chromatic accent, NVIDIA green (#76B900 per secondary sources), on black and white.
- **Composition.** The homepage is a newsroom: every story is tagged with a real category ("Healthcare", "Agentic AI", "HPC", "Manufacturing") (verified). Labels carry information, unlike decorative eyebrows.
- **Product presentation.** For a company whose product is invisible (silicon and software), the corporate site leans on outcomes and partners. GPU product pages use renders (general observation, not re-verified).
- **Lesson.** One owned accent, applied with discipline across a very large site, does more for recognition than any number of effects.

### Nothing — nothing.tech
- **Brand from product truth.** The dot-matrix identity (Ndot, proprietary, designed 2021: [Fonts In Use](https://www.fontsinuse.com/typefaces/233367/ndot)) comes from the hardware's LED Glyph interface and transparent backs ([Dezeen interview, Adam Bates](https://www.dezeen.com/2024/02/20/nothing-tech-smartphone-design-adam-bates-interview/)). The visual language is an extension of the object, not decoration.
- **Typographic system.** Four voices verified in CSS: Ndot (identity and display), NType82 (headlines), Lettera Mono LL (technical) and Geist / Geist Mono (UI and body). Parenthetical naming ("Headphone (1) Pro", "Ear (3a)") works as a typographic signature.
- **Originality stance.** "Data is going to lead us to the same place as everyone else." The industry "forgot about thinking of new ideas" (Dezeen). The site mixes commerce with editorial interviews and campaigns.
- **Media.** Product film is streamed through Mux (verified), meaning adaptive bitrate rather than a single heavy MP4.

---

## 2. Analyses: studios

### Instrument — instrument.com
- **Own type system, open-sourced.** Instrument Sans, Instrument Serif (+ Italic) and Instrument Mono are verified in CSS. Sans and Serif are OFL on Google Fonts, by Rodrigo Fuenzalida with Jordan Egstad ([GitHub](https://github.com/Instrument/instrument-sans)). Because they are free, both faces are now widespread, and Instrument Serif italic in particular has become a common accent in AI-startup sites.
- **Hardware presentation (Oura).** "Showing, not telling": layered real app UI, data visualisation, lifestyle photography and CGI together. The system was built on progressive disclosure with reusable components. Reported results: +42% sales per day and +130% mobile performance ([Instrument: Oura](https://instrument.com/work/oura-smart-ring)).
- **Studio site.** Work-first grid with heavy video (thousands of Vimeo references in markup). Statements are set very large ("Shape a better future.").

### BASIC/DEPT — basicagency.com
- **Typography.** Scto Grotesk A (verified). ®, © and year marks ("© 2019", "BASIC/DEPT® 2010–∞") act as a typographic texture and a signature, not decoration.
- **Interaction.** Internal projects sit in a drag carousel with an explicit "Drag" cue. There is a reel with a timecode ("00:00 /").
- **Hardware plus software (Google Store).** The aim was to recreate in-store "touch and try" online. Scroll-based storytelling shows how hardware and software work together, and later comparison and bundling features raised conversion ([Red Dot](https://red-dot.org/project/google-x-basicr-49213)). Webby wins span 2019–2025.

### Locomotive — locomotive.ca
- **Voice.** Custom LocomotiveNew plus Helvetica Now Display (verified). Copy is irreverent, with emoji as typographic punctuation (🔶, 🍺🔞) and a running counter ("Seven Years Running"). Individuality comes from tone as much as from visuals.
- **Tools.** Creators of Locomotive Scroll; v5 is built on Lenis ([scroll.locomotive.ca](https://scroll.locomotive.ca/)).
- **Scout Motors (Awwwards E-commerce of the Year 2025).** One custom family in three widths (Scout Sans Regular, SemiCondensed, Wide) with IBM Plex Mono for specs and legal (verified). It shows how width axes give hierarchy and character inside a single family. Headlines tell a heritage story ("Scouts always come back.", "The one that started it all."), and disclaimers sit right next to claims ("Initial production targeted for 2027, subject to change"). Video ships with a poster. Locomotive's own case page mostly lists credits and the brief, "immersive, interactive, and inspiring" ([case](https://locomotive.ca/en/work/scout-motors)).

### Active Theory — activetheory.net
- **Architecture.** The homepage is an 11 KB HTML shell with NB Architekt fonts. The experience is rendered in WebGL by the studio's in-house engine, Hydra. Active Theory describes Hydra as built for "maximum graphics throughput with reduced CPU usage" and as replacing three.js in their workflow (search summary of their Medium posts, which returned 403).
- **Cyera AI Guardian (Awwwards SOTD, 11 Nov 2026).** A product story told as navigation through three "planets", each a different mini-game (constellation, navigation, defence challenges), so each capability gets its own interaction ([Awwwards](https://www.awwwards.com/sites/cyera-ai-guardian), [site](https://secure-the-unknown.cyera.com/)). Fonts: Haffer and Season Mix variable (verified). Dev scores: Animations 8.8, WPO 8.2, Accessibility 7.0, the lowest.
- **Lesson.** Total-WebGL builds give complete art-direction control but put semantics and accessibility at risk. Use them for campaign microsites, not a studio's primary business site.

### Resn — resn.co.nz (4 KB shell; analysis from case studies)
- **Choosing the medium per project.** *Pioneer* (Awwwards SOTY 2020) built UI and text in WebGL with multi-channel signed-distance-field fonts to avoid DOM/WebGL sync problems. *KPR* (SOTY 2023) used a stencil buffer so one 3D scene masks another and hidden scenes are never rendered, with CSS transforms for click-and-hold layouts ([Awwwards KPR](https://www.awwwards.com/kpr-by-resn-wins-sotm.html)). *Zentry* avoided WebGL entirely because it was DOM-heavy, building the 3D portal masks in the DOM ([Awwwards Zentry](https://awwwards.com/zentry-case-study.html)).
- **Motion defined before layout.** On Zentry, reaction movements, curves and principles were set before website design began, and motion was treated as identity. Display type was a customised FK Screamer with Florian Karsten because stock faces "couldn't handle that distortion" (same source).
- **Narrative stance.** "Can we make this feel less like data and more like uncovering a historical mystery?" ([Codrops profile, Sep 2026](https://tympanus.net/codrops/2026/09/14/inside-resns-digital-experiences/)).

### AREA 17 — area17.com
- **Typography.** Suisse Intl, Book and Regular only (verified). Two weights carry a large consultancy site, so hierarchy comes from size and space, not weight.
- **Content strategy.** The homepage mixes client names (ElevenLabs, OpenAI, Fondation Cartier), an industry index and essays ("The most important part of our AI workflow has no AI"). Thinking is presented as the product.
- **OpenAI 2023.** Identity and site with "humanist" references, preparing OpenAI to be "more public-facing" (search summary of [Design Week](https://www.designweek.co.uk/issues/13-november-18-november-2023/area-17-openai-branding-website-chatgpt/), 403 on fetch). Signifier and Söhne (Fonts In Use).

### Studio Freight and darkroom.engineering
- **Relationship.** darkroom.engineering was formed by the developers behind Studio Freight. Lenis was incubated at Studio Freight and is now maintained by Darkroom ([Codrops: Studio Freight, Jul 2026](https://tympanus.net/codrops/2026/07/29/studio-freight-moving-missions-forward/)). Studio Freight still ships (Huxley Saga, Awwwards SOTD 26 Nov 2026).
- **darkroom.engineering type and device.** AS Therma Bold Condensed (display), AS Module (variable) and Replica Mono (verified). The hero is a dictionary entry: "[ Darkroom ], noun / A Lightproof Room for Developing Photographs. / A Studio Engineering Creativity into Reality." A single verbal-typographic idea works as the brand.
- **Engineering as brand.** Open-source tools sit on the homepage: Lenis (smooth scroll wrapping native scroll), Tempus (one shared `requestAnimationFrame` loop for the whole app), Hamo and Satus. The markup has nine `prefers-reduced-motion` rules (verified).
- **Studio Freight principles.** "Brutal elegance" means "dropping good ideas for one great one", making things "exactly as they should be, no more and no less". Also: "great design is the baseline, not the goal." On Perplexity Comet, the page scrolls from space to Earth while the launch video travels the opposite way, and typography expands on hover (Codrops).
- **DeSo case study (technique).** Scenes built in-browser from instanced simple geometry. Gradients applied as environment maps so one model makes many colourways. Camera on Catmull-Rom splines. Linear easing for scroll-linked camera, because Lenis already smooths. Seven chapters, each "its own visual world". Under 5 MB for 2,000+ objects. Runs on mobile ([Awwwards DeSo](https://www.awwwards.com/case-study-deso-by-studio-freight.html)).

### Fantasy — fantasy.co
- **Typography.** Suisse Intl Medium (+ Italic) with Suisse Intl Condensed Bold (verified). Width contrast within one superfamily separates display from text.
- **Structure.** A three-part numbered offer (01 Intelligent Systems, 02 Digital Products, 03 Brand Experiences) and a short motto ("Lead by Design"). Case studies are framed by outcome ("Turning 23 chapters of LeBron James's career into one global launch").
- **Media.** Heavy video served through Mux (79 references, 16 `<video>` elements) with Lenis (verified): adaptive streaming rather than raw MP4s.

### COLLINS — wearecollins.com
- **Typography.** Graphik with Portrait Text (verified): a grotesk and a sharp editorial serif with clearly separated roles. Headline: "Rewrite your worth."
- **System from a true idea (Bose).** The brand typeface is derived from the wordmark's italic letterforms. Bars from the "B" and "E" become expandable shapes. The palette is "eight core chromatic tones, each corresponding to a note in a musical scale". The identity is "grounded in many new motion behaviours" ([It's Nice That](https://www.itsnicethat.com/articles/collins-bose-graphic-design-project-231024)).
- **Motion test.** Collins asks whether motion advances the design idea; if it doesn't, the team starts over (search summary of Collins interviews).

### Pentagram — pentagram.com
- **Typography.** Plain with Neue Haas (verified). Neutral faces let hundreds of very different projects keep their own identities.
- **Structure.** Navigation by Discipline and Sector, with "latest projects" rails per discipline (Brand Identity, Motion Graphics & Film, Data Driven Experiences, Industrial/Product Design). 28 `<video>` elements (verified). The site is a neutral frame; the work supplies the individuality. This is the model for showing many distinct products on one site.

### Refik Anadol Studio — refikanadol.com
- **Site.** Built by Common Studio LDN (verified credit). Work-first: full-bleed video with explicit posters, minimal UI, press quotes ("Dataland defies expectations").
- **Process (data as material).** Curate and clean very large image archives ("a very significant amount of time curating and cleaning data"), train StyleGAN-family models, explore the latent space with a custom browser, then output as video, real-time installation or 3D-printed sculpture ([NVIDIA AI Art Gallery](https://www.nvidia.com/en-us/research/ai-art-gallery/artists/refik-anadol/), [studio NFT notes](https://nft.refikanadol.com/?p=1355)).
- **Lesson.** Generative visuals feel credible when they are visibly driven by a real dataset with provenance. Abstract "AI particle" backgrounds have no such source and read as generic.

---

## 3. Recent award winners (technology, product, studio)

Awwwards entries list scores, palettes and stacks. Written jury notes are not published on these pages, only numbers.

1. **Lando Norris** — https://landonorris.com — OFF+BRAND. **Awwwards Site of the Year 2025 and Users' Choice** ([winners](https://www.awwwards.com/annual-awards/winners)). Single variable face (Brier), 21 canvases, GSAP ScrollTrigger and Lenis (verified). The mobile approach is distinctive: a "Please rotate your device, this is a vertical drive" prompt and a "tap to lock / Back to scroll" mode that turns a scroll interaction into a deliberate touch mode on phones. Captions are specific and dated ("Miami GP, 2024", "Monaco, 2023").
2. **Messenger** — https://messenger.abeto.co — abeto. **Developer Site of the Year 2025.** A WebGL world in a minimal HTML shell (1.7 KB, verified).
3. **Scout Motors** — https://www.scoutmotors.com — Locomotive. **E-commerce of the Year 2025.** Width-axis family plus mono for specs, video with poster, heritage narrative (see §2).
4. **Ethiack** — https://ethiack.com — Bürocratik. **SOTD 12 Dec 2026**, Technology category ([Awwwards](https://www.awwwards.com/sites/ethiack)). A two-colour palette (#5EFF88 on #112529) and the FK Grotesk / Mono / Display / Raster family (verified). Mono is reserved for console output ("risk_detected!"). The jury flagged "Header interaction with code", "Console.log", "Interactive diagram" and "Platform product". Dev scores: Animations 8.2, Accessibility 6.6. Headline: "AI Offensive Security. Proven, Continuous."
5. **Cyera AI Guardian** — https://secure-the-unknown.cyera.com — Active Theory. **SOTD 11 Nov 2026**, nominated for Product Honors. One capability per planet and mini-game (see §2).
6. **ZIRKA Interceptor** — https://www.zrk.technology — Qream. **SOTD 9 Nov 2026** ([Awwwards](https://www.awwwards.com/sites/zirka-interceptor)). Black with one signal orange (#FC4F00). Blender and After Effects for hardware. GSAP, ScrollTrigger and Lenis. Indexed spec lists (001–005, A–E). HUD-style telemetry copy ("TARGET ACQUIRED — 48.4647°N…", "ALT 412m — STATUS: NOMINAL"). Mono telemetry suits a defence product; on a services site the same treatment would be costume.
7. **Griflan Labs** — https://labs.griflan.com — Griflan. **SOTD 9 Dec 2026**, nominated for Portfolio Honors. A two-colour palette (#FF3932 / #191718). Helvetica Neue with a display serif (TAN Memories) and Roboto Mono for coordinates (verified). It shows "This site needs WebGPU", which is acceptable for an experimental lab subdomain and not for a primary business site.
8. **Huxley Saga** — https://www.huxleysaga.com — Studio Freight. **SOTD 26 Nov 2026.** Pure black and white, NB Architekt Light and Regular, WebGL with GSAP and Vue. Highlights include "Cinematic product cards (video)" and a title sequence.
9. **Grail** — https://grail-app.com — denormalized. **SOTD 4 Nov 2026** ([Awwwards](https://www.awwwards.com/sites/grail)). A two-colour palette (#182124 / #f2f0f0), PP Pangaia (display serif) with Switzer, Blender plus Matter.js physics. A scroll-driven 3D site for an iOS app.
10. **DeepBook** — HOLOGRAPHIK / AKKA Studio for the Sui Foundation. **SOTD Nov 2026** ([Awwwards](https://www.awwwards.com/sites/deepbook)). Design system plus motion graphics plus data visualisation for a trading platform. Built in Figma and After Effects, with motion rendered rather than computed.

Also: **Immersive Garden** was Agency of the Year 2025 (winners page).

**Patterns across the winners.**
- Two-colour palettes are the norm: Ethiack, ZIRKA, Griflan, Huxley and Grail each declare exactly two colours.
- Display type comes from a distinctive licensed or custom face, paired with a neutral grotesk and, where the content is technical, a mono.
- Accessibility is consistently the lowest dev sub-score (6.6–7.2 across Ethiack, Cyera, Huxley, ZIRKA, Monument). Award juries tolerate weak accessibility, so a site that matches the craft and also gets accessibility right stands apart.

---

## 4. Synthesis

### 4.1 Fifteen principles that separate art-directed work from generic AI-generated sites

1. **One governing idea per page.** Every exemplar has one hero idea: Stripe's globe, Vercel's "Drop to deploy", OpenAI's prompt box, Darkroom's dictionary definition. Studio Freight: drop "good ideas for one great one".
   - *Do:* decide the single idea the hero must make undeniable, and make every other section subordinate to it.
   - *Avoid:* a hero that stacks a gradient, a 3D object, a ticker, a cursor effect and floating badges.
2. **Show the real product at legible scale.** Stripe builds live HTML fragments (a test card form, a usage meter, risk scoring). Instrument's Oura work layered real app UI. Apple shows real UI inside device frames. Nobody shrinks a whole dashboard to 30% width.
   - *Do:* crop to the one region that proves the claim, at 1:1 or larger, with real data shapes.
   - *Avoid:* fake dashboards (random sparklines, "+24.5%" KPI tiles, lorem charts) and isometric UI collages.
3. **Compose on a declared grid, and break it on purpose.** Vercel makes its grid visible (guides, crosses) and keeps it fixed across pages. Pentagram and AREA 17 use strict column systems.
   - *Do:* use asymmetric column spans, hang text off the grid, and let one image break the frame per page.
   - *Avoid:* identical split heroes (headline left, visual right) repeated section after section, and centring everything.
4. **Make typography the primary image.** Every leader owns its type (custom: Anthropic, OpenAI, NVIDIA, Nothing, Scout; licensed and distinctive: Söhne, Alliance, Helvetica Now, Suisse, Graphik with Portrait).
   - *Do:* use large scale jumps (display at 5–10× body), role tokens like Apple's, separate display and text optical sizes as Linear does, and width axes as Scout does.
   - *Avoid:* untuned Inter at every size, and the italic-serif accent word in a sans headline ("Build the *future*"), now a stock pattern.
5. **Use one meaningful accent on a quiet field.** Examples: NVIDIA green, ZIRKA orange, Ethiack mint, Vercel's accent reserved for CTAs. Linear limited its brand blue and warmed its greys.
   - *Do:* use near-neutrals tuned in a perceptual colour space (LCH or OKLCH), one accent with a job (action, live state, signal), and at most one material colour.
   - *Avoid:* purple and blue radial glows, aurora and mesh gradients, neon on black, and rainbow gradient borders.
6. **Get depth from light and material, not blur and glow.** Anduril's photography, Apple's renders, Nothing's real transparency.
   - *Do:* define form with contact shadow plus soft ambient shadow, hairline specular edges, and real lighting in photographs and renders.
   - *Avoid:* glass panels (`backdrop-filter: blur`) over gradient blobs, outer glows, and the same drop shadow on every card.
7. **Let structure be felt, not boxed.** Linear removed borders and dividers: "Don't compete for attention you haven't earned."
   - *Do:* group with space, alignment and type weight. Use cards only for discrete, actionable objects (Apple's feature cards open modals). Use a bento only when cells hold genuinely different content types and cell size encodes importance.
   - *Avoid:* rounded cards (16–24 px radius, 1 px border, faint fill) as the default container, and a bento as the default feature list.
8. **Labels must carry information.** Good labels exist in the exemplars: Anthropic's dates, NVIDIA's story categories, Apple's footnote numerals, Stripe's footnoted claims, Ethiack's console strings.
   - *Do:* use real metadata (date, version, section index, units, location, status).
   - *Avoid:* uppercase tracked eyebrows ("FEATURES", "WHY US"), sparkle pills ("✦ New"), pill-shaped tags for decoration, and fake telemetry where nothing is measured.
9. **Pace with negative space and density contrast.** Apple alternates short intro statements with dense, footnoted proof. Linear alternates a headline with a paired module. DeSo paced the page as seven chapters.
   - *Do:* vary section height and density deliberately. Allow full-viewport quiet moments with one sentence.
   - *Avoid:* the same `py-24` padding and three-column grid on every section.
10. **Choreograph motion by meaning, and default to stillness.** Rauno: never place high-novelty motion back-to-back. Resn: define motion before layout. Collins: motion must advance the idea. Apple HIG: never motion "for the sake of" it.
    - *Do:* tie each motion to a state change or a narrative axis.
    - *Avoid:* fade-up-on-scroll on every block (the generic scroll reveal), parallax on everything, scroll hijacking, and infinite marquee logo strips.
11. **Make interaction prove capability.** Vercel's drop-to-deploy, OpenAI's live prompt, Ethiack's console header, Cyera's one-game-per-capability.
    - *Do:* let visitors perform the product's core verb in a safe sandbox.
    - *Avoid:* tilt-on-hover cards, magnetic buttons and cursor followers offered as the only interactivity.
12. **Write copy with a point of view and checkable specifics.** Stripe's "99.999% historical uptime", Scout's "subject to change", Apple's footnotes, Anthropic's named documents.
    - *Do:* make concrete, dated, sourced claims. Short headlines may have wit ("M5. The chip that zips.") because the body copy carries proof.
    - *Avoid:* "Unlock the power of…", "Supercharge…", unsupported triads ("Fast. Secure. Scalable."), and invented customer numbers.
13. **Treat engineering as part of the art direction.** Stripe holds 60 fps and culls geometry. Vercel paints without canvas first and skips shaders on weak devices. Apple pauses media off screen and ships static fallbacks. Darkroom runs one rAF loop.
    - *Do:* set a performance budget, use semantic HTML, give visuals ARIA labels, and support reduced motion.
    - *Avoid:* WebGPU-only gates, unlabelled canvases, layout-shifting loaders, and the accessibility debt award winners routinely carry.
14. **Build individuality from an owned idea.** Nothing derives its type from its LED hardware. Collins maps Bose's palette to a musical scale and draws its type from the wordmark. OpenAI builds its system from "the point". Locomotive's tone of voice is its signature.
    - *Do:* derive the system (grid module, type behaviour, motion signature, accent) from something true about the company and its work.
    - *Avoid:* assembling from trend components, which reads as a template whatever the polish.
15. **Recompose for mobile, don't shrink.** Lando Norris redesigns the interaction ("tap to lock"). Vercel uses container queries to recompose modules. Apple turns galleries into swipe rails with captions.
    - *Avoid:* the desktop composition scaled down, hover-only reveals, and full dashboards at unreadable size.

### 4.2 Making different product demonstrations feel like distinct products

Evidence:
- Stripe gives each product its native interface primitive: a form for payments, a meter for billing, a scored list for fraud.
- Cyera gives each capability a different game.
- DeSo made each chapter "its own visual world".
- Apple gives each product its own film, colourway and claim inside a fixed navigation and token system.
- Pentagram's neutral frame lets very different projects keep their own identities.
- Scout uses width variants of one family to separate voices.

**Method.** A shared frame stays constant: grid, navigation, base type scale, spacing, motion timing tokens and accessibility rules. Each demo defines its own world along six axes:

1. **Core verb.** Choose one (query, route, reconcile, forecast, approve, deploy) and build the demo around the visitor doing it.
2. **Native interface primitive.** Pick the object the real product would show: a ledger table, a terminal, a node graph, a map, a document diff, a timeline, a chat thread. No two demos share a primary primitive.
3. **Layout logic.** Use a different composition per demo, for example a full-bleed canvas, a document column with marginalia, a split console (input left, live output right), a horizontal timeline scrub, or a dense data table that fills the grid.
4. **Typographic inflection inside the shared families.** Shift the width axis (condensed for a dense ops tool, expanded for a consumer product), let mono lead in a developer tool, let the serif lead in a content product. Use tabular numerals where numbers matter.
5. **Accent and material.** Give each demo one hue and one surface (e.g., obsidian for a security product, architectural white for a planning tool). Never reuse the brand accent as a product accent.
6. **Real behaviour.** Use seeded realistic data, real latency states (loading, partial, error), keyboard support and an undo. A demo that can fail convincingly is more credible than one that only succeeds.

**Avoid:** the same card frame with the same gradient and a different icon, a different name on the same screenshot template, and the same looping fake cursor in every demo. Each demo's case page should open with that product's own short identity statement (name, verb, primitive, accent), presented as the product's own spec sheet.

### 4.3 Typography: credible open-licensed options

**Licensing basics.**
- SIL OFL 1.1 (Google Fonts, GitHub releases) permits commercial use, self-hosting and modification. Modified versions may not use a Reserved Font Name, if one is declared.
- Fontshare's ITF Free Font License permits commercial use but restricts redistribution. Check the licence file bundled with each download ([overview](https://licenseorg.com/guide/fonts/fontshare)).
- Self-host WOFF2, subset to the scripts you need, and use `font-display: swap` with metric-matched fallbacks (`size-adjust`, `ascent-override`).

**Avoid as primary display faces because they are now associated with templates and other brands:**
- Inter (untuned), Space Grotesk, Manrope, Plus Jakarta Sans, Outfit, Sora: the default set of generated sites.
- Geist: heavily associated with Vercel and widely reused.
- Instrument Serif: Instrument's brand face and an AI-startup cliché in italic.
- Fraunces, Playfair Display, Cormorant: overused.

These are fine as UI workhorses only when another face carries the identity.

**Grotesk voice (primary sans):**
- **Schibsted Grotesk** (Bakken & Bæck with Henrik Kongsvoll, OFL; [Fontsource](https://fontsource.org/fonts/schibsted-grotesk/about)). Sturdy, slightly newsy grotesk with distinctive details (a, g, R). Variable weight 400–900. Works for both display and text and is less common than Inter.
- **Hanken Grotesk** (OFL). Clean neo-grotesk, a very wide weight range (100–900), good at small sizes. A neutral base when the display face carries character.
- **Funnel Sans / Funnel Display** (NORD ID and Kristian Möller, OFL; [Google Fonts](https://fonts.google.com/specimen/Funnel+Display/about)). The display cut has idiosyncratic, technical terminals. The pair is built to match.
- **Host Grotesk** (Element Type, OFL; [Google Fonts](https://fonts.google.com/specimen/Host%2BGrotesk/about)). Tailored for UI, geometric warmth. Better for interface than for identity.

**Architectural sans (width-axis display, built and structural):**
- **Archivo** (Omnibus-Type, OFL). Variable width (about 62–125) and weight (100–900). Expanded heavy weights give monumental numerals; semi-condensed works for dense headers. Strong for a "built" voice.
- **Mona Sans** (GitHub, OFL). Weight, width (75–125%) and slant axes; the repo also lists optical size ([GitHub blog](https://github.blog/news-insights/company-news/introducing-mona-sans-and-hubot-sans/), [repo](https://github.com/github/mona-sans)). Precise, industrial. It carries a GitHub association at default settings, so use it at non-default widths.
- **Big Shoulders Display** (OFL). Condensed and architectural, from Chicago signage. Use only for very large numerals and short words.

**Editorial serif (argument, essays, case-study narrative, pull quotes):**
- **Newsreader** (Production Type, Hugues Gentile, OFL). Variable optical size (about 6–72) and weight (200–800), built for on-screen long-form ([Production Type](https://productiontype.com/family/newsreader)). Set the display optical size at headline sizes for sharp contrast and the text optical size at 17–20 px. The most complete free editorial serif.
- **Source Serif 4** (Frank Grießhammer / Adobe, OFL). Optical sizes from caption to display. More neutral and transitional; pairs with any grotesk.
- **Literata** (TypeTogether, OFL). Optical size axis, made for reading. Warmer and bookish; good for long case studies.
- **Fontshare option:** Gambetta, Sentient or Erode under ITF FFL, if a more contemporary display serif is wanted. Confirm web-embedding terms per font.

**Precision monospace (only for genuinely technical content):**
- **IBM Plex Mono** (OFL). Seven weights, engineered character, legal and spec credibility (Scout Motors uses it for specs, verified).
- **Martian Mono** (Evil Martians, OFL). Variable width and weight. Condensed widths suit telemetry and tables; wide widths suit specimen labels.
- **Fragment Mono** (Wei Huang, from Nimbus Sans/Helvetica, OFL, 400 plus italic; [Google Fonts](https://fonts.google.com/specimen/Fragment%2BMono/about)). A grotesk-shaped mono that sits naturally next to neo-grotesks.
- **JetBrains Mono** (OFL). For real code blocks. Turn ligatures off in marketing contexts.

**Candidate systems** (choose one; tune tracking and spacing; never all three at once):
- **A. Editorial-technical.** Schibsted Grotesk (UI, display) + Newsreader (essays, quotes, opsz) + IBM Plex Mono (code, specs).
- **B. Architectural.** Archivo (expanded for display numerals, normal width for text) + Source Serif 4 + Martian Mono (condensed for data).
- **C. Swiss precision.** Funnel Display with Funnel Sans + Literata + Fragment Mono.

**Pairing and setting rules:**
- **Three families maximum, each with one job.** Sans for interface and statements, serif for argument and narrative, mono for literal machine strings: code, version numbers, coordinates, timestamps, hashes, units.
- **Mono is never for eyebrows or decoration.** Ethiack and Stripe limit mono to console and code; that is the standard.
- **Scale.**
  - Text steps on roughly a 1.2 ratio: 14 / 16 / 18 / 20 / 24.
  - Display jumps sharply, e.g. 32 / 48 / 72 / 112 / 168 px (desktop), fluid via `clamp()`.
  - Name roles, not sizes, as Apple does (`section-intro`, `feature-headline`, `caption`, `spec-value`).
- **Optical size and spacing.**
  - Use the display optical size or cut at large sizes; Linear switches to Inter Display.
  - Tighten display tracking to −0.02 to −0.04em.
  - Loosen small caps and mono labels by +0.02 to +0.06em.
- **Measure and leading.**
  - Text: 60–75ch, leading 1.45–1.6.
  - Display: leading 0.95–1.05.
  - `text-wrap: balance` for headlines, `text-wrap: pretty` for paragraphs.
- **Numerals.** Use `font-variant-numeric: tabular-nums` in tables, metrics and timers, and oldstyle figures in serif body copy if the font supports them.
- **Italic.** Italic is for emphasis and titles of works, not as a decorative "accent word" in display headlines.

### 4.4 Motion: choreography, timing, and performance

**Choreography principles:**
- Stillness is the default. Every motion answers "what changed?" or "where am I in the story?" (Apple HIG, Collins).
- One lead motion at a time; never put two high-novelty moments back-to-back, and fill gaps with low-novelty micro-feedback (Rauno/Vercel).
- Motion is part of the identity system and is defined before layout, with named curves and behaviours (Resn/Zentry, Collins/Bose).
- Motion follows a hierarchy: the hero object moves first, its supporting copy follows 60–120 ms later, and controls arrive last. Exits are about 30% faster than entrances.
- Make motion physically legible: objects that enter from somewhere leave toward somewhere. Avoid pure scale-pop from nothing.

**Timing and easing standards (starting tokens):**
- Micro-feedback (hover, press, toggle): 120–180 ms.
- UI transitions (panels, tabs, menus): 200–320 ms.
- Content reveals: 400–700 ms. Hero sequence: 900–1400 ms total, at most 3 staged beats.
- Stagger: 40–70 ms per item, capped at about 6 items. After that, reveal the group as one.
- Easing:
  - Entrance: `cubic-bezier(0.16, 1, 0.3, 1)` (expo-out).
  - Standard move: `cubic-bezier(0.65, 0, 0.35, 1)`.
  - Large travel: Stripe's `cubic-bezier(.2, 1, .2, 1)`.
  - Exit: `cubic-bezier(0.7, 0, 0.84, 0)`.
  - Avoid built-in `ease`, `ease-in` and `linear`, except linear for scroll-linked values that are already smoothed (DeSo/Lenis) and for continuous rotation.
- Springs (via rAF or the Web Animations API) only for direct manipulation: drag, throw, snap.

**Scroll-linked vs triggered:**
- **Scroll-linked** only when scroll is the narrative axis: a camera path, a product exploding into parts, a single scrub sequence. One or two per page at most.
  - CSS scroll-driven animations (`animation-timeline: scroll()` / `view()`) are Baseline as of Firefox 159, joining Chrome 115+ and Safari 26 ([InfoQ](https://infoq.com/news/2026/12/firefox-159-scroll-animations), [WebKit guide](https://www.webkit.org/blog/17101/a-guide-to-scroll-driven-animations-with-just-css/)). Use them for progress, parallax and reveal-by-position with no JS on the main thread, and gate with `@supports (animation-timeline: view())`.
  - Use GSAP ScrollTrigger only for complex pinned sequences.
- **Triggered** for content arrival: fire once at a meaningful threshold (Stripe uses IntersectionObserver `threshold: 1`, then disconnects). Never replay on scroll-up.
- **Page and state transitions:** the View Transitions API (same-document and cross-document) instead of custom route animators.
- **Smooth scroll** (Lenis) only if scroll-linked WebGL needs it.
  - Use native mode, and keep touch smoothing off (the default; [Lenis README](https://raw.githubusercontent.com/darkroomengineering/lenis/main/README.md)).
  - Test with assistive technology: Thoughtworks flags accessibility issues ([Radar](https://thoughtworks.com/radar/languages-and-frameworks/lenis)).
  - Never hijack scroll to fixed "slides".

**Reduced motion:**
- Under `prefers-reduced-motion: reduce`:
  - Replace travel and scale with opacity crossfades of 150 ms or less.
  - Stop parallax and scroll-scrubs; show the end state or a key frame.
  - Pause ambient loops with `animation-play-state`, keeping essential indicators visible (Vercel's caret fix).
  - Remove `autoplay` from videos and pause them ([Chrome guide](https://developer.chrome.com/docs/modern-web-guidance/guides/performance/lazy-load-video-and-audio)).
- Independently of the setting, any motion lasting more than 5 s needs a visible pause control (WCAG 2.2.2). Apple ships `play-pause-button` with descriptive labels.

**Performance:**
- Animate `transform` and `opacity` only. Use `will-change` briefly, never globally (Stripe).
- Run one shared rAF loop for all JS animation (Darkroom Tempus). Suspend it when the tab is hidden (`visibilitychange`) and when the element is off screen (IntersectionObserver). Stripe stops its globe after scrolling past and pauses other animation during scroll.
- Use `content-visibility: auto` with `contain-intrinsic-size` on long below-fold sections.
- WebGL:
  - First paint without canvas: a CSS/SVG/AVIF poster frame, then the shader fades in (Vercel).
  - Code-split the 3D bundle and skip it on low-power devices or `navigator.connection.saveData`.
  - Cap DPR at 1.5–2. Render below native resolution when needed; half-res canvas doubled frame rate in Google's Hobbit case ([web.dev](https://web.dev/case-studies/hobbit)).
  - Turn antialiasing off if MSAA costs frames (Stripe).
  - Instance geometry and use gradient environment maps (DeSo, under 5 MB).
  - Compress textures as KTX2/Basis and meshes as Draco/meshopt.
- Video:
  - `muted playsinline` (required for iOS autoplay) with a poster.
  - Preload the poster when the video is the LCP element, and never lazy-load an above-the-fold video.
  - `loading="lazy"` or IntersectionObserver for below-the-fold video ([web.dev](https://web.dev/articles/lazy-loading-video)).
  - Pause on exit (Apple's `pause-on-exit`) and adaptive streaming for anything over about 10 s (HLS; Fantasy, Nothing and Collins use Mux).
  - Encode AV1/HEVC with an H.264 fallback, and keep hero loops at 2–4 MB, 6–10 s.
- Image sequences (scroll-scrub) only when scrubbing a physical object is the page's single idea: 60–120 frames, at most about 1600 px wide, AVIF/WebP, preloaded progressively, single-frame fallback on constrained connections (Apple pattern).

### 4.5 Materials: rendering obsidian, titanium, optical glass and architectural white

General rule: a material is read through **how it handles light**: reflections, highlight shape, edge behaviour, shadow. It is never read through colour plus blur. Use at most one hero material per page. Decide cost by whether the user interacts with it:

| Technique | Use when | Cost |
|---|---|---|
| CSS (gradients, inset highlights, layered shadows, tiled noise) | UI surfaces, brand fields, section grounds | ~0 |
| SVG filters (feTurbulence, feSpecularLighting, feDisplacementMap) rasterised once at build | Texture and micro-relief stills | Low if pre-rendered; high if live and animated |
| Photography or offline renders (AVIF) | Hero stills, case-study objects | Bytes only |
| Pre-rendered video (turntable, macro light sweep) | A hero object that should *feel* alive without interaction | 2–4 MB, decode cost, needs poster |
| Scroll-scrubbed image sequence | The page's one idea is a physical transformation | 5–15 MB progressive; heavy |
| Real-time WebGL (MeshPhysicalMaterial) | The user rotates, configures or explores the object | JS bundle plus GPU; needs fallbacks and offscreen suspension |

**Obsidian** (volcanic glass: near-black, mirror gloss, conchoidal ripples, faint smoky brown or green at thin edges):
- *CSS:* never `#000`. Use #0B0C0E–#121316 with a 2–4% luminance gradient across the plane. Add a narrow, sharp specular band (a linear gradient with a 1–3% white peak, 20–40 px wide) at a consistent light angle across the page, plus a 1 px inner top highlight (`inset 0 1px 0 rgba(255,255,255,.06)`). No outer glow.
- *SVG:* low-frequency `feTurbulence` into `feSpecularLighting` gives the conchoidal ripple. Export once as AVIF and tile or position it; avoid live filters.
- *WebGL:* `MeshPhysicalMaterial` with near-black colour, roughness 0.04–0.12, clearcoat 1, a normal map of conchoidal fracture, and **an HDRI studio environment with strip softboxes**. Obsidian has almost no diffuse colour, so the reflections are the material ([three.js docs](https://threejs.org/docs/pages/MeshPhysicalMaterial.html): always assign an environment map).
- *Best value:* offline render or macro photography of a polished black stone for a still. Real-time is only worth it if the user turns the object.

**Titanium** (warm mid-grey, low saturation, bead-blasted or brushed, anisotropic highlights stretched across the grain):
- *CSS:* base #8C8984–#A5A29C. Add a very low-contrast `repeating-linear-gradient` micro-striation (1–2 px period, ≤2% contrast) along the grain, and a broad soft highlight shaped like a stretched ellipse perpendicular to the grain (anisotropy) using `radial-gradient(ellipse 120% 18% …)`. Bead-blasted finishes: a tiny tiled noise PNG/AVIF at 2–3% opacity. Edges get a chamfer highlight of 1 px lighter and 1 px darker.
- *WebGL:* metalness 1, roughness 0.3–0.45, `anisotropy` 0.6–1 with `anisotropyRotation` matching the grain, a warm-neutral colour, and an environment map (essential, since metals without reflections read as grey plastic).
- *Best value:* photography or renders. Titanium's credibility lives in fine reflections that real-time lighting at web budgets struggles with.

**Optical glass** (defined by refraction of what is behind it, Fresnel edges, thickness, caustics, slight dispersion at edges, and a faint green body tint in soda-lime glass):
- *Not* `backdrop-filter: blur()`. Frosted blur over gradient blobs reads as plastic and is the most recognisable generated-site trope.
- *CSS approximation (flat UI):* a transparent fill (≤3% white). Edges carry the material: a 1 px gradient border brighter at the top-left light angle, a Fresnel rim (an inner radial gradient brightening toward edges), and one sharp specular streak. A slight, *sharp* offset of the background where you control it (render the refracted region as an image) rather than blur.
- *SVG:* `feDisplacementMap` can refract a known background. Browser support for SVG filters inside `backdrop-filter` is uneven (Chromium-led), so treat it as progressive enhancement only.
- *WebGL:* `transmission: 1`, `thickness` 0.3–1, `ior` about 1.5, `dispersion` 0.05–0.25, `attenuationColor` faint green with a long `attenuationDistance`, and `opacity: 1`. This is the costliest material (an extra transmission render pass), so use one object only, cap DPR, and pause off screen. `MeshPhysicalMaterial` has a higher per-pixel cost and each enabled feature adds to it (three.js docs).
- *Best value:* pre-rendered video or stills (caustics and dispersion are cheap offline and expensive live).

**Architectural white** (gallery and concrete-plaster: never #FFF; form shown by daylight, occlusion and hairlines):
- *CSS:* base off-whites. Warm: #F3F2EE. Cool: #EDEFEF. Apply a 2–4% luminance gradient across large planes to suggest a window light direction.
- *Shadows:* combine a tight contact shadow (`0 1px 1px rgba(0,0,0,.06)`) with a long, very soft directional shadow (`0 24px 48px -24px rgba(20,20,10,.10)`), plus occlusion where planes meet (an inner gradient 2–3% darker in corners).
- *Edges and texture:* edges defined by hairlines at 8–12% black, not borders on every element. Optional plaster micro-texture: tiled noise at ≤2% opacity.
- *3D:* baked lightmaps and ambient occlusion rather than real-time shadows. White scenes show shadow aliasing first.
- *Best value:* almost entirely CSS, so it is the cheapest material and the most underused. It suits planning, documentation and editorial products.

### 4.6 Mobile art direction patterns from the studied sites

- **Reinterpret the interaction, don't port it.** Lando Norris (SOTY 2025) prompts "Please rotate your device, this is a vertical drive" and offers "tap to lock / Back to scroll", turning a desktop scroll experience into a deliberate touch mode.
- **Recompose modules by container, not viewport.** Vercel's container queries and size-class variables "collapse nicely into mobile" ([Rauno](https://rauno.me/craft/vercel)).
- **Galleries become swipe rails with captions.** Apple's "Get the highlights" gallery-item pattern and BASIC/DEPT's explicit "Drag" affordance. Always show partial next items so swiping is discoverable.
- **Crop product UI to the proving region.** Show one focal region at legible scale, with the real interface cropped, not the desktop dashboard shrunk (Stripe's fragments are small native HTML UIs that reflow).
- **Keep the hero idea, simplify its rendering.** Stripe kept the globe on mobile and only paused animation during scroll. DeSo's instanced scenes run on nearly all phones. Vercel skips the shader on low-power devices and keeps the CSS/SVG composition.
- **Leave touch scrolling native.** Lenis disables touch smoothing by default because native touch scrolling "is impossible to mimic".
- **Swap scrubs for taps.** Replace long scroll-scrub sequences with a tap-to-play pre-rendered clip, or a few key frames with captions. Apple's managed inline media adds visible play and pause controls.
- **Give every hover a tap equivalent.** Studio Freight's hover-expanding typography for Perplexity Comet needs one on touch, such as tap-to-expand or an always-expanded state.
- **Re-set type, don't scale it.** Mobile display sizes stay large relative to the viewport (e.g., 40–56 px), with fewer words per line and rewritten line breaks (`text-wrap: balance`). Body text stays at 16–18 px. Gutters are 16–20 px.
- **Keep footnotes and specs reachable but collapsed.** Apple puts footnotes at the end and specs on a separate page. Use disclosure, not removal.
- **Treat performance as part of mobile art direction.** Instrument reports +130% mobile performance on Oura. Adaptive streaming (Mux, HLS) on Fantasy, Nothing and Collins. Posters for every video.

---

## 5. Source index (primary URLs used)

- **Linear:** [UI redesign](https://linear.app/now/how-we-redesigned-the-linear-ui) · [design refresh](https://linear.app/now/behind-the-latest-design-refresh)
- **Stripe:** [Connect front-end](https://stripe.com/blog/connect-front-end-experience) · [globe](https://stripe.com/blog/globe) · [Figma on craft (Dill, Saarinen)](https://www.figma.com/blog/stripe-sessions-linear-figma/)
- **Vercel:** [Rauno: Vercel homepage](https://rauno.me/craft/vercel) · [Geist font](https://github.com/vercel/geist-font)
- **Apple:** [HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion) · [CSS-Tricks scroll sequence](https://css-tricks.com/?p=308477) · apple.com/macbook-air markup
- **Anthropic and OpenAI:** [type.today on Anthropic](https://type.today/en/journal/anthropic) · [FontAlternatives](https://fontalternatives.com/inspiration/anthropic-styrene/) · [Wallpaper on OpenAI](https://www.wallpaper.com/tech/openai-has-undergone-its-first-ever-rebrand-giving-fresh-life-to-chatgpt-interactions) · [Fonts In Use: OpenAI](https://fontsinuse.com/uses/52248/openai-website)
- **Nothing:** [Dezeen: Adam Bates](https://www.dezeen.com/2024/02/20/nothing-tech-smartphone-design-adam-bates-interview/) · [Fonts In Use: Ndot](https://www.fontsinuse.com/typefaces/233367/ndot)
- **Anduril and NVIDIA:** [UI/UX Showcase: Anduril](https://uiuxshowcase.com/industrial-design/anduril-defence-technology/) · [NVIDIA Sans EULA](https://raytracing-docs.nvidia.com/iray/ext/fonts/nvidia-sans/NVIDIA_Sans_EULA_20220602_FINAL.pdf)
- **Studios:** [Instrument: Oura](https://instrument.com/work/oura-smart-ring) · [Red Dot: Google Store / BASIC](https://red-dot.org/project/google-x-basicr-49213) · [Codrops: Resn](https://tympanus.net/codrops/2026/09/14/inside-resns-digital-experiences/) · [Awwwards: Resn KPR](https://www.awwwards.com/kpr-by-resn-wins-sotm.html) · [Awwwards: Zentry](https://awwwards.com/zentry-case-study.html) · [Codrops: Studio Freight](https://tympanus.net/codrops/2026/07/29/studio-freight-moving-missions-forward/) · [Awwwards: DeSo](https://www.awwwards.com/case-study-deso-by-studio-freight.html) · [It's Nice That: Collins/Bose](https://www.itsnicethat.com/articles/collins-bose-graphic-design-project-231024) · [NVIDIA: Refik Anadol](https://www.nvidia.com/en-us/research/ai-art-gallery/artists/refik-anadol/)
- **Awards:** [Awwwards 2025 winners](https://www.awwwards.com/annual-awards/winners) · [Sites of the Day](https://www.awwwards.com/websites/sites_of_the_day/) · [Ethiack](https://www.awwwards.com/sites/ethiack) · [Cyera AI Guardian](https://www.awwwards.com/sites/cyera-ai-guardian) · [ZIRKA](https://www.awwwards.com/sites/zirka-interceptor) · [Griflan Labs](https://www.awwwards.com/sites/griflan-labs) · [Grail](https://www.awwwards.com/sites/grail) · [Huxley Saga](https://www.awwwards.com/sites/huxley-saga) · [DeepBook](https://www.awwwards.com/sites/deepbook)
- **Platform:** [three.js MeshPhysicalMaterial](https://threejs.org/docs/pages/MeshPhysicalMaterial.html) · [web.dev lazy video](https://web.dev/articles/lazy-loading-video) · [Chrome lazy media guide](https://developer.chrome.com/docs/modern-web-guidance/guides/performance/lazy-load-video-and-audio) · [web.dev Hobbit mobile WebGL](https://web.dev/case-studies/hobbit) · [WebKit scroll-driven animations](https://www.webkit.org/blog/17101/a-guide-to-scroll-driven-animations-with-just-css/) · [InfoQ Firefox 159](https://infoq.com/news/2026/12/firefox-159-scroll-animations) · [Lenis README](https://raw.githubusercontent.com/darkroomengineering/lenis/main/README.md) · [Thoughtworks Radar: Lenis](https://thoughtworks.com/radar/languages-and-frameworks/lenis)
- **Type licensing:** [Instrument Sans](https://github.com/Instrument/instrument-sans) · [Mona Sans](https://github.com/github/mona-sans) · [Fragment Mono](https://fonts.google.com/specimen/Fragment%2BMono/about) · [Newsreader](https://productiontype.com/family/newsreader) · [Schibsted Grotesk](https://fontsource.org/fonts/schibsted-grotesk/about) · [Funnel Display](https://fonts.google.com/specimen/Funnel+Display/about) · [Host Grotesk](https://fonts.google.com/specimen/Host%2BGrotesk/about) · [Fontshare licence overview](https://licenseorg.com/guide/fonts/fontshare)
