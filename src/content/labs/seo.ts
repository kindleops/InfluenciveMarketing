/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Search copy for every Labs page (F-18D §9; docs/labs/22-ORGANIC-DISCOVERY.md
 * §3 and 29-RESOURCE-PAGES.md §4). One title and one description per page,
 * written for a person reading a search result: what the page is, what it
 * gives, and that fictional brands are fictional. Titles are written without
 * the " · Ascervon Labs" suffix the helper adds (so 44 characters at most);
 * descriptions are 70 to 160 characters. `node scripts/labs-seo.mjs --check`
 * enforces both, uniqueness and near-duplicates on the rendered pages.
 *
 * Keys are page paths relative to the Labs base ("/" is the Labs home), so
 * the table does not change when the routes move from /preview/labs to /labs.
 * The helper in src/app/preview/labs/_site/seo.ts derives everything else
 * (route, canonical, breadcrumbs, structured data, related links, sitemap)
 * from the catalogue, the collections and this table. Collection titles come
 * from collections.ts and their descriptions from LABS_COLLECTION_COPY below;
 * the Fenholm site's inner routes take their copy from the site's route table.
 */

export type LabsSeoCopy = {
  title: string;
  description: string;
  /** Short name in breadcrumbs, when it differs from the page's natural name. */
  crumb?: string;
  /**
   * false: the page has too little text of its own for a search result to be
   * worth it (doc 22 §6, hubs only when they have content), so it stays out of
   * the sitemap proposal, and `labs-seo.mjs --check` reports it as thin
   * without failing. Pages are ready by default; a ready page that is thin
   * fails the check.
   */
  ready?: false;
};

export const LABS_SEO: Record<string, LabsSeoCopy> = {
  /* ---------- home and discovery ---------- */
  "/": {
    title: "Components, tools and brand kits",
    crumb: "Labs",
    description:
      "Original React components, browser tools, fictional brand kits and an example website from Ascervon Labs, each with its source and licence stated.",
  },
  "/explore": {
    title: "Explore the Founding Collection",
    crumb: "Explore",
    description:
      "The Founding Collection of Ascervon Labs hung as an exhibition in five rooms, beside a searchable index of every component, tool, kit and website.",
  },
  "/collections": {
    title: "Collections: curated reading orders",
    crumb: "Collections",
    description: "Curated reading orders through Ascervon Labs, each with an introduction and a note on why every piece is in it.",
  },
  "/collections/favourites": {
    title: "Your favourites",
    crumb: "Your favourites",
    description: "The Labs pieces you marked, kept in this browser only: no account, nothing sent to a server and nothing counted.",
  },
  "/releases": {
    title: "Release notes",
    crumb: "Releases",
    description: "What each Ascervon Labs collection adds, piece by piece, with versions, licences and file counts, written from the catalogue itself.",
  },

  /* ---------- division indexes ---------- */
  "/ui": {
    title: "UI components for React, with source",
    crumb: "UI",
    description: "Original Ascervon components grouped by family, each with a live demo, source, an install command and accessibility notes.",
  },
  "/kits": {
    title: "Brand kits for fictional businesses",
    ready: false, // mostly pictures: needs a paragraph on what the division holds and how to choose (doc 29 §11.6)
    crumb: "Brand kits",
    description: "Complete identity systems for fictional businesses, made to the standard of a real engagement, to study, customise and download.",
  },
  "/tools": {
    title: "Browser tools for colour, motion and meta",
    crumb: "Tools",
    description: "Tools that run in your browser with nothing uploaded: an OKLCH palette builder, an easing and spring editor and a share-ready head.",
  },
  "/sites": {
    title: "Example websites with editable source",
    ready: false, // mostly pictures: needs a paragraph on what the division holds and how to choose (doc 29 §11.6)
    crumb: "Websites",
    description: "Complete example websites for the fictional Labs brands, built from their kits, with editable source, tokens and instructions.",
  },
  "/playgrounds": {
    title: "Playgrounds for light, type and code",
    ready: false, // mostly pictures: needs a paragraph on what the division holds and how to choose (doc 29 §11.6)
    crumb: "Playgrounds",
    description: "Experiments with light, type and code that you can steer, share as a link and export. The Composer is an experimental beta.",
  },

  /* ---------- components ---------- */
  "/ui/mega-menu": {
    title: "Mega-menu: React navigation component",
    crumb: "Mega-menu",
    description:
      "A React mega-menu: section panels, typeset link columns and a live preview of the focused link, becoming an accordion sheet on phones. MIT source.",
  },
  "/ui/approval-gate": {
    title: "Approval gate: confirm and undo for React",
    crumb: "Approval gate",
    description: "A React confirmation control for consequential actions: read the consequence, confirm by press or hold, then undo within a visible countdown.",
  },
  "/ui/wipe-comparator": {
    title: "Wipe comparator: before and after slider",
    crumb: "Wipe comparator",
    description: "Compare before and after with a divider that is a real slider, moved by drag or keyboard, for images, video or live components. React, MIT.",
  },
  "/ui/optical-glass": {
    title: "Optical glass: refraction for React",
    crumb: "Optical glass",
    description: "React glass panels with refraction modelled from the bezel, edge dispersion and enforced text contrast, in refract, frost and solid tiers.",
  },
  "/ui/agent-run-log": {
    title: "Agent run log: React UI for agent runs",
    crumb: "Agent run log",
    description: "A streaming work log for AI agent runs in React: the plan, tool calls, results, redactions, retries and approval requests inline. MIT source.",
  },
  "/ui/citation-answer": {
    title: "Citation answer: footnoted AI answers",
    crumb: "Citation answer",
    description: "An AI answer with real footnotes in React: numbered marks, sources with the quoted passage, back-links and previews, readable before scripts run.",
  },
  "/ui/trace-waterfall": {
    title: "Trace waterfall: React span timeline",
    crumb: "Trace waterfall",
    description: "Request spans on one time axis in React, with nesting, errors, retries and a detail drawer; a keyboard tree grid on wide screens, a list on phones.",
  },
  "/ui/caustic-field": {
    title: "Caustic field: WebGL light background",
    crumb: "Caustic field",
    description: "A procedural WebGL background of light caustics, like the floor of a pool, with seed, colour and focus controls and a CSS poster first.",
  },
  "/ui/command-palette": {
    title: "Command palette: React keyboard search",
    crumb: "Command palette",
    description: "A React command palette in a native dialog with the ARIA combobox pattern, local matching, grouped results and a preview of the active command.",
  },
  "/ui/width-axis-headline": {
    title: "Width-axis headline: variable font motion",
    crumb: "Width-axis headline",
    description: "A React headline that animates its typeface's width and weight axes letter by letter, with no layout shift and a designed reduced-motion state.",
  },

  /* ---------- tools ---------- */
  "/tools/oklch-palette": {
    title: "OKLCH palette and contrast tool",
    crumb: "OKLCH palette",
    description: "Build perceptually even OKLCH colour scales from your seeds, check every pair against WCAG 2 and export CSS, Tailwind v4 or DTCG tokens.",
  },
  "/tools/easing-editor": {
    title: "Easing and spring editor for CSS",
    crumb: "Easing and spring editor",
    description: "Shape cubic-bezier curves and springs, watch them move a real interface, and export CSS, linear(), Web Animations and a reduced-motion version.",
  },
  "/tools/share-ready-head": {
    title: "Share-ready head: meta tags and social card",
    crumb: "Share-ready head",
    description: "Write a page's title, description, canonical and Open Graph tags, draw a 1200 × 630 social card, and export HTML, Next.js metadata or JSON-LD.",
  },

  /* ---------- playgrounds ---------- */
  "/playgrounds/optical-glass": {
    title: "Optical glass playground",
    crumb: "Optical glass playground",
    description: "Drag a glass lens, pill or slab over type at real indices of refraction in WebGL, then export a PNG, a share link or the component's settings.",
  },
  "/playgrounds/composer": {
    title: "Composer (experimental beta)",
    crumb: "Composer",
    description: "Experimental beta: compose a hero section from four Labs components and five layouts, preview it at three widths and export a React file.",
  },

  /* ---------- brand kits (fictional) ---------- */
  "/kits/fenholm": {
    title: "Fenholm brand kit (fictional)",
    crumb: "Fenholm",
    description:
      "A complete identity system for Fenholm, a fictional architecture practice: wordmark, mark, palette, type, grid, campaign and tokens. By Ascervon Labs.",
  },
  "/kits/fenholm/guidelines": {
    title: "Fenholm guidelines, printable (fictional)",
    crumb: "Printable guidelines",
    description: "Printable identity guidelines for Fenholm, a fictional architecture practice, laid out for Save as PDF. Fictional brand · example by Ascervon Labs.",
  },
  "/kits/halvarre": {
    title: "Halvarre brand kit (fictional)",
    crumb: "Halvarre",
    description:
      "Halvarre is a fictional skincare brand: its drawn wordmark, contrast-tested palette, label grid, packaging and tokens, made as an example by Ascervon Labs.",
  },
  "/kits/halvarre/guidelines": {
    title: "Halvarre guidelines, printable (fictional)",
    crumb: "Printable guidelines",
    description: "Halvarre's identity book set for paper: mark, palette, type and label rules on printable pages. A fictional skincare brand, by Ascervon Labs.",
  },

  /* ---------- Labs Pro (in development; product pages take their copy from LABS_PRO_COPY) ---------- */
  "/pro": {
    title: "Labs Pro: larger work, in development",
    crumb: "Pro",
    description: "Five products in development, each built from the free Ascervon Labs collection. Nothing is on sale yet, and every free piece stays free.",
  },
  "/pro/checkout": {
    title: "Order review (design only)",
    crumb: "Order review",
    description: "The Labs Pro order review design: the order, the licence to accept and one action. Checkout is not connected and nothing is on sale.",
  },
  "/library": {
    title: "Library (example data)",
    crumb: "Library",
    description: "The Labs library design: purchased products, versions, downloads and licence certificates, shown with example data only.",
  },

  /* ---------- example website (fictional) ---------- */
  "/sites/fenholm": {
    title: "Fenholm example website (fictional)",
    crumb: "Fenholm website",
    description: "A complete example website in Next.js for Fenholm, a fictional architecture practice: projects, practice, journal and contact, with its source.",
  },
};

/**
 * Search descriptions for the curated collections, by slug (70 to 160
 * characters). Each starts from the collection's own line and says what is in
 * it, in words a reader would use.
 */
export const LABS_COLLECTION_COPY: Record<string, string> = {
  "light-and-glass": "The screen treated as a material: a glass playground, refracting panels, a WebGL caustic background and the fictional Halvarre skincare kit.",
  "interfaces-for-ai-agents": "Four React components that show an AI agent's work: what it did, what it is about to do, how long each step took and where its claims come from.",
  "brand-launch-fenholm": "Fenholm, a fictional architecture practice, taken from drawing conventions to a working website, with the colour and meta tools used on the way.",
  "motion-with-purpose": "Movement that explains something: a variable-width headline, an easing editor, a hold-to-confirm gate and a wipe slider, each with a still state.",
  "start-a-product": "Navigation, search, colour and share metadata for a product site's first week: a mega-menu, a command palette, a palette builder and a meta tag editor.",
};

/**
 * Search descriptions for the Labs Pro product pages, by product slug (70 to
 * 160 characters). Titles come from the product data (src/content/labs/products.ts).
 */
export const LABS_PRO_COPY: Record<string, string> = {
  "founding-collection-pro": "In development for Labs Pro: marketing sections and an agent console composed from the ten free Labs components, which stay free.",
  "brand-identity-production-kits": "In development for Labs Pro: print-ready editions of the fictional Fenholm and Halvarre kits, and a mark-free brand system template.",
  "website-template": "In development for Labs Pro: the Fenholm site engine as a production website template, with neutral content and a CMS adapter.",
  "motion-interaction-collection": "In development for Labs Pro: choreographed type sequences, glass and caustic material presets and scroll motion, each with a still state.",
  "design-system-package": "In development for Labs Pro: W3C design tokens, type and spacing scales, OKLCH palettes, component primitives and documentation.",
};

/**
 * The one service each resource demonstrates (doc 29 §8, "Service line"),
 * as a slug in the site's services register (src/seo/registry.ts). A link is
 * shown only while that service page is published; "Interactive experiences"
 * has no page yet, so those pieces point at front-end development.
 */
export const LABS_SERVICE: Record<string, string> = {
  "component:mega-menu": "frontend-development",
  "component:approval-gate": "ai-agent-development",
  "component:wipe-comparator": "frontend-development",
  "component:optical-glass": "frontend-development",
  "component:agent-run-log": "ai-agent-development",
  "component:citation-answer": "custom-ai-development",
  "component:trace-waterfall": "backend-development",
  "component:caustic-field": "frontend-development",
  "component:command-palette": "frontend-development",
  "component:width-axis-headline": "frontend-development",
  "tool:oklch-palette": "branding",
  "tool:easing-editor": "frontend-development",
  "tool:share-ready-head": "seo",
  "playground:optical-glass": "frontend-development",
  "playground:composer": "frontend-development",
  "kit:fenholm": "branding",
  "kit:halvarre": "branding",
  "site:fenholm": "web-design",
};
