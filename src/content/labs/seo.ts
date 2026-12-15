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
 * Keys are the page paths as they are today, under /preview/labs. The helper
 * in src/app/preview/labs/_site/seo.ts derives everything else (canonical,
 * breadcrumbs, structured data, related links, sitemap) from the catalogue,
 * the collections and this table. Collections and the Fenholm site's inner
 * routes take their copy from their own data (collections.ts, the site's
 * route table), so they are not repeated here.
 */

export type LabsSeoCopy = {
  title: string;
  description: string;
  /** Short name in breadcrumbs, when it differs from the page's natural name. */
  crumb?: string;
};

export const LABS_SEO: Record<string, LabsSeoCopy> = {
  /* ---------- home and discovery ---------- */
  "/preview/labs": {
    title: "Components, tools and brand kits",
    crumb: "Labs",
    description:
      "Original React components, browser tools, fictional brand kits and an example website from Ascervon Labs, each with its source and licence stated.",
  },
  "/preview/labs/explore": {
    title: "Explore the Founding Collection",
    crumb: "Explore",
    description:
      "The Founding Collection of Ascervon Labs hung as an exhibition in five rooms, beside a searchable index of every component, tool, kit and website.",
  },
  "/preview/labs/collections": {
    title: "Collections: curated reading orders",
    crumb: "Collections",
    description: "Curated reading orders through Ascervon Labs, each with an introduction and a note on why every piece is in it.",
  },
  "/preview/labs/collections/favourites": {
    title: "Your favourites",
    crumb: "Your favourites",
    description: "The Labs pieces you marked, kept in this browser only: no account, nothing sent to a server and nothing counted.",
  },
  "/preview/labs/releases": {
    title: "Release notes",
    crumb: "Releases",
    description: "What each Ascervon Labs collection adds, piece by piece, with versions, licences and file counts, written from the catalogue itself.",
  },

  /* ---------- division indexes ---------- */
  "/preview/labs/ui": {
    title: "UI components for React, with source",
    crumb: "UI",
    description: "Original Ascervon components grouped by family, each with a live demo, source, an install command and accessibility notes.",
  },
  "/preview/labs/kits": {
    title: "Brand kits for fictional businesses",
    crumb: "Brand kits",
    description: "Complete identity systems for fictional businesses, made to the standard of a real engagement, to study, customise and download.",
  },
  "/preview/labs/tools": {
    title: "Browser tools for colour, motion and meta",
    crumb: "Tools",
    description: "Tools that run in your browser with nothing uploaded: an OKLCH palette builder, an easing and spring editor and a share-ready head.",
  },
  "/preview/labs/sites": {
    title: "Example websites with editable source",
    crumb: "Websites",
    description: "Complete example websites for the fictional Labs brands, built from their kits, with editable source, tokens and instructions.",
  },
  "/preview/labs/playgrounds": {
    title: "Playgrounds for light, type and code",
    crumb: "Playgrounds",
    description: "Experiments with light, type and code that you can steer, share as a link and export. The Composer is an experimental beta.",
  },

  /* ---------- components ---------- */
  "/preview/labs/ui/mega-menu": {
    title: "Mega-menu: React navigation component",
    crumb: "Mega-menu",
    description:
      "A React mega-menu: section panels, typeset link columns and a live preview of the focused link, becoming an accordion sheet on phones. MIT source.",
  },
  "/preview/labs/ui/approval-gate": {
    title: "Approval gate: confirm and undo for React",
    crumb: "Approval gate",
    description: "A React confirmation control for consequential actions: read the consequence, confirm by press or hold, then undo within a visible countdown.",
  },
  "/preview/labs/ui/wipe-comparator": {
    title: "Wipe comparator: before and after slider",
    crumb: "Wipe comparator",
    description: "Compare before and after with a divider that is a real slider, moved by drag or keyboard, for images, video or live components. React, MIT.",
  },
  "/preview/labs/ui/optical-glass": {
    title: "Optical glass: refraction for React",
    crumb: "Optical glass",
    description: "React glass panels with refraction modelled from the bezel, edge dispersion and enforced text contrast, in refract, frost and solid tiers.",
  },
  "/preview/labs/ui/agent-run-log": {
    title: "Agent run log: React UI for agent runs",
    crumb: "Agent run log",
    description: "A streaming work log for AI agent runs in React: the plan, tool calls, results, redactions, retries and approval requests inline. MIT source.",
  },
  "/preview/labs/ui/citation-answer": {
    title: "Citation answer: footnoted AI answers",
    crumb: "Citation answer",
    description: "An AI answer with real footnotes in React: numbered marks, sources with the quoted passage, back-links and previews, readable before scripts run.",
  },
  "/preview/labs/ui/trace-waterfall": {
    title: "Trace waterfall: React span timeline",
    crumb: "Trace waterfall",
    description: "Request spans on one time axis in React, with nesting, errors, retries and a detail drawer; a keyboard tree grid on wide screens, a list on phones.",
  },
  "/preview/labs/ui/caustic-field": {
    title: "Caustic field: WebGL light background",
    crumb: "Caustic field",
    description: "A procedural WebGL background of light caustics, like the floor of a pool, with seed, colour and focus controls and a CSS poster first.",
  },
  "/preview/labs/ui/command-palette": {
    title: "Command palette: React keyboard search",
    crumb: "Command palette",
    description: "A React command palette in a native dialog with the ARIA combobox pattern, local matching, grouped results and a preview of the active command.",
  },
  "/preview/labs/ui/width-axis-headline": {
    title: "Width-axis headline: variable font motion",
    crumb: "Width-axis headline",
    description: "A React headline that animates its typeface's width and weight axes letter by letter, with no layout shift and a designed reduced-motion state.",
  },

  /* ---------- tools ---------- */
  "/preview/labs/tools/oklch-palette": {
    title: "OKLCH palette and contrast tool",
    crumb: "OKLCH palette",
    description: "Build perceptually even OKLCH colour scales from your seeds, check every pair against WCAG 2 and export CSS, Tailwind v4 or DTCG tokens.",
  },
  "/preview/labs/tools/easing-editor": {
    title: "Easing and spring editor for CSS",
    crumb: "Easing and spring editor",
    description: "Shape cubic-bezier curves and springs, watch them move a real interface, and export CSS, linear(), Web Animations and a reduced-motion version.",
  },
  "/preview/labs/tools/share-ready-head": {
    title: "Share-ready head: meta tags and social card",
    crumb: "Share-ready head",
    description: "Write a page's title, description, canonical and Open Graph tags, draw a 1200 × 630 social card, and export HTML, Next.js metadata or JSON-LD.",
  },

  /* ---------- playgrounds ---------- */
  "/preview/labs/playgrounds/optical-glass": {
    title: "Optical glass playground",
    crumb: "Optical glass playground",
    description: "Drag a glass lens, pill or slab over type at real indices of refraction in WebGL, then export a PNG, a share link or the component's settings.",
  },
  "/preview/labs/playgrounds/composer": {
    title: "Composer (experimental beta)",
    crumb: "Composer",
    description: "Experimental beta: compose a hero section from four Labs components and five layouts, preview it at three widths and export a React file.",
  },

  /* ---------- brand kits (fictional) ---------- */
  "/preview/labs/kits/fenholm": {
    title: "Fenholm brand kit (fictional)",
    crumb: "Fenholm",
    description:
      "A complete identity system for Fenholm, a fictional architecture practice: wordmark, mark, palette, type, grid, campaign and tokens. By Ascervon Labs.",
  },
  "/preview/labs/kits/fenholm/guidelines": {
    title: "Fenholm guidelines, printable (fictional)",
    crumb: "Printable guidelines",
    description: "Printable identity guidelines for Fenholm, a fictional architecture practice, laid out for Save as PDF. Fictional brand · example by Ascervon Labs.",
  },
  "/preview/labs/kits/halvarre": {
    title: "Halvarre brand kit (fictional)",
    crumb: "Halvarre",
    description:
      "Halvarre is a fictional skincare brand: its drawn wordmark, contrast-tested palette, label grid, packaging and tokens, made as an example by Ascervon Labs.",
  },
  "/preview/labs/kits/halvarre/guidelines": {
    title: "Halvarre guidelines, printable (fictional)",
    crumb: "Printable guidelines",
    description: "Halvarre's identity book set for paper: mark, palette, type and label rules on printable pages. A fictional skincare brand, by Ascervon Labs.",
  },

  /* ---------- example website (fictional) ---------- */
  "/preview/labs/sites/fenholm": {
    title: "Fenholm example website (fictional)",
    crumb: "Fenholm website",
    description: "A complete example website in Next.js for Fenholm, a fictional architecture practice: projects, practice, journal and contact, with its source.",
  },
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
