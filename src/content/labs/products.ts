/* Ascervon Labs: the premium product catalogue (public metadata only).

   F-18D §5 and §6, decisions G5 to G7 (docs/labs/DECISIONS.md); products from
   doc 27 §5 and §6. Every product here is IN DEVELOPMENT: nothing is offered,
   nothing is on sale, and no premium source lives in this public repository
   (it goes to a private repository, founder answer G11). This file holds
   public metadata only:

   - NO PRICES. Price display reads priceFor() in ./price-source.ts, which
     returns null in this repository; the commerce module supplies test
     prices from the database later.
   - Licences are the proposed scopes of COUNSEL-BRIEF.md §G (doc 28 §2.1),
     under counsel review; nothing here is a legal conclusion.
   - Compatibility is read from this repository's package.json: the versions
     the free collection is built and checked against, and the planned
     target for the premium work.
   - Previews of premium-only work arrive later from the private repository
     as images or video; `previews` is the typed slot for them and is empty
     until such work exists. Pages show nothing in its place but a plain note.

   Pages resolve `related` through the generated catalogue and drop any entry
   it no longer has, so a renamed free resource never produces a dead link. */

import pkg from "../../../package.json";

/* ---------- licence scopes (proposed; COUNSEL-BRIEF.md §G, doc 28 §2.1) ---------- */

export type LicenceScopeId = "personal" | "commercial" | "team" | "agency" | "enterprise";

export type LicenceScope = {
  id: LicenceScopeId;
  name: string;
  who: string;
  use: string;
  /** Plain-language summary lines for the licence card: what the scope allows. */
  may: string[];
  /** And what it does not. */
  mayNot: string[];
};

/** Every licence line on Labs pages carries this status until counsel has drafted the text. */
export const LICENCE_STATUS = "Proposed, under counsel review";

const NO_RESALE = "Redistribute or resell the files themselves, as a library, kit or template";

export const LICENCE_SCOPES: Record<LicenceScopeId, LicenceScope> = {
  personal: {
    id: "personal",
    name: "Personal licence",
    who: "One named person",
    use: "Their own projects, including their own business; not work delivered to clients",
    may: ["Use it in your own projects, including your own business", "Change it as much as you like", "Keep using the version you received after its update period ends"],
    mayNot: ["Deliver it in work for clients (the commercial scope covers that)", NO_RESALE],
  },
  commercial: {
    id: "commercial",
    name: "Commercial licence",
    who: "One named person",
    use: "As personal, plus client work and end products for sale",
    may: ["Use it in your own projects and in work for clients", "Ship it inside end products you sell", "Keep using the version you received after its update period ends"],
    mayNot: ["Share your copy with other people (each person needs a seat)", NO_RESALE],
  },
  team: {
    id: "team",
    name: "Team licence",
    who: "A set number of named seats in one organisation",
    use: "As commercial, for each seat",
    may: ["Everything the commercial scope allows, for each named seat", "Keep the files in a shared repository the seats work in", "Reassign a seat when someone leaves (how often is for counsel)"],
    mayNot: ["Give access to people outside the named seats", NO_RESALE],
  },
  agency: {
    id: "agency",
    name: "Agency licence",
    who: "Seats in a studio or agency",
    use: "As commercial, plus handing the source to each client inside the client's project",
    may: ["Everything the commercial scope allows, for each seat", "Hand the source to a client inside that client's project", "Use it across many client projects"],
    mayNot: ["Resell it as your own template, kit or library (no white-label resale)", "Let a client reuse it outside the project it was delivered in (open question for counsel)"],
  },
  enterprise: {
    id: "enterprise",
    name: "Enterprise agreement",
    who: "An organisation, by agreement",
    use: "Negotiated: seat count or organisation-wide, security review, response targets",
    may: ["Terms agreed in writing: seats, scope, security review and support targets"],
    mayNot: ["Anything the written agreement does not grant"],
  },
};

/* ---------- editions (names and scopes only; prices are not here) ----------
   Shaped like docs/labs/40-COMMERCE-SCHEMA.md's product_editions row: key,
   name, seats, licence_scope, status. Each product carries its own list, so
   one product can offer different editions or seat wording; most use the
   standard four. "commercial" is a schema key with no edition offered yet. */

export type EditionId = "personal" | "commercial" | "team" | "agency" | "enterprise";

/** The status vocabulary of doc 40 (products and editions). */
export type CatalogueStatus = "draft" | "preview" | "active" | "retired";

export type Edition = {
  key: EditionId;
  name: string;
  /** Who the edition is for and what it covers, in one line. */
  scope: string;
  /** Seat wording; null where the schema leaves seats open. */
  seats: string | null;
  /** The proposed licence scope the edition is sold under. */
  licence_scope: LicenceScopeId;
  status: CatalogueStatus;
  /** Scopes counsel is asked about as alternatives (doc 28 §2.1: whether a separate personal scope is worth offering). */
  alternatives?: LicenceScopeId[];
  /** True where the edition is arranged by conversation rather than checkout. */
  byAgreement?: boolean;
};

export const EDITION_DEFAULTS: Record<EditionId, Edition> = {
  personal: { key: "personal", name: "Personal", scope: "One person, for their own projects", seats: "One named person", licence_scope: "personal", status: "preview", alternatives: ["commercial"] },
  commercial: { key: "commercial", name: "Commercial", scope: "One person, for their own projects and client work", seats: "One named person", licence_scope: "commercial", status: "draft" },
  team: { key: "team", name: "Team", scope: "A product team inside one organisation", seats: "A set number of named seats", licence_scope: "team", status: "preview" },
  agency: { key: "agency", name: "Agency and client work", scope: "A studio delivering the work into client projects", seats: "Seats in the studio", licence_scope: "agency", status: "preview" },
  enterprise: { key: "enterprise", name: "Enterprise", scope: "An organisation with procurement, security review or custom terms", seats: "By agreement", licence_scope: "enterprise", status: "preview", byAgreement: true },
};

/** The four editions most products offer, with optional per-product changes. */
function standardEditions(changes: Partial<Record<EditionId, Partial<Edition>>> = {}): Edition[] {
  return (["personal", "team", "agency", "enterprise"] as const).map((k) => ({ ...EDITION_DEFAULTS[k], ...changes[k] }));
}

/** An edition a product offers, by key; undefined when the product does not offer it. */
export const editionOf = (p: Product, key: string): Edition | undefined => p.editions.find((e) => e.key === key);

/** The editions a visitor can take to the order review (not arranged by agreement, not draft). */
export const checkoutEditions = (p: Product): Edition[] => p.editions.filter((e) => !e.byAgreement && e.status !== "draft");

/* ---------- compatibility, read from package.json ---------- */

const deps = { ...(pkg as { dependencies?: Record<string, string> }).dependencies, ...(pkg as { devDependencies?: Record<string, string> }).devDependencies };

/** "^16.4.6" becomes "16.4.6 and later 16.x releases". */
function range(name: string): { built: string; line: string } {
  const raw = deps[name] ?? "";
  const v = raw.replace(/^[^\d]*/, "");
  const major = v.split(".")[0];
  return { built: v, line: raw.startsWith("^") && major ? `${v} and later ${major}.x releases` : v || "not set" };
}

export const STACK = { react: range("react"), next: range("next"), typescript: range("typescript") };

/* ---------- products ---------- */

/** Product kinds in doc 40's vocabulary (products.kind). */
export type ProductKind = "component_collection" | "brand_kit" | "website_template" | "motion_library" | "design_system";

export const KIND_NAME: Record<ProductKind, string> = {
  component_collection: "Component collection",
  brand_kit: "Branding and identity system",
  website_template: "Website template",
  motion_library: "Motion library",
  design_system: "Design system",
};

/** How a catalogue status reads on the page. Every product here is "preview": shown, in development, not sellable. */
export const STATUS_NAME: Record<CatalogueStatus, string> = {
  draft: "Draft",
  preview: "In development",
  active: "Available",
  retired: "Retired",
};

/** A free Labs resource, as the generated catalogue names it (kind and slug; components by registry slug). */
export type FreeRef = { kind: "component" | "tool" | "kit" | "site" | "playground"; slug: string };

/** A preview of premium-only work, supplied later from the private repository. */
export type PremiumPreview = {
  kind: "image" | "video";
  /** Path under labs-static/, served by the gated files route. */
  src: string;
  /** Still frame for a video. */
  poster?: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  /** Always true: pages mark these as premium-only work. */
  premiumOnly: true;
  /** Date the preview was captured from the private repository (ISO). */
  captured: string;
  /** The product version the preview shows. */
  version: string;
};

export type Compatibility = {
  /** Facts about what the free work is built and checked against. */
  rows: { label: string; value: string }[];
  /** Plain notes, each forward-looking statement framed as planned. */
  notes: string[];
};

export type Versioning = {
  /** No version has been released. */
  current: null;
  scheme: string;
  /** What buyers would receive, and for how long (the period itself is a founder decision). */
  updates: string;
  /** Where release notes would appear. */
  notes: string;
};

export type Product = {
  slug: string;
  name: string;
  /** True when the name is a working title. */
  workingTitle?: boolean;
  kind: ProductKind;
  status: CatalogueStatus;
  /** One sentence for lists. */
  summary: string;
  /** The page's opening paragraph. */
  lede: string;
  /** What the free version gives today (all of it stays free). */
  free: string[];
  /** What Pro adds (planned). */
  pro: { title: string; text: string }[];
  /** The editions this product offers (doc 40 product_editions). */
  editions: Edition[];
  compatibility: Compatibility;
  versioning: Versioning;
  /** Free resources the product is built from or sits beside. */
  related: FreeRef[];
  /** The free resources the product is composed from, shown as "included free" on its page. */
  builtFrom: FreeRef[];
  service: { name: string; href: string; line: string };
  /** Premium-only previews from the private repository. Empty until the work exists. */
  previews: PremiumPreview[];
  /** Division accent (a --l-* token) used for the product's hairlines and marks. */
  accent: string;
  /** Plain statements of what is not decided or not built yet. */
  open: string[];
};

// doc 28 §3.9; the period itself is founder decision G6.
const UPDATES = "Updates for a stated period after purchase, then optional renewal. The period is not set yet and is shown before purchase.";
const NOTES = "Dated release notes on this page and in the library, listing what each version changed.";
const SEMVER = "Semantic versioning: breaking changes only in a new major version, each with upgrade notes.";
const CODE_ROWS = [
  { label: "React", value: STACK.react.line },
  { label: "Next.js", value: STACK.next.line },
  { label: "TypeScript", value: STACK.typescript.line },
];

export const PRODUCTS: Product[] = [
  {
    slug: "founding-collection-pro",
    name: "Founding Collection Pro",
    kind: "component_collection",
    status: "preview",
    summary: "Composed marketing sections and an agent console, built from the ten free components.",
    lede: "The ten free components are parts. Pro composes them into finished work: marketing sections a site can be built from, and an agent console that holds a long run, a person's approval, the sources behind an answer and the trace of every call.",
    free: [
      "All ten components, with full source under MIT, both page modes, documentation, tutorials and the registry install",
      "Every demonstration on their pages, with no account",
      "Fixes to the components, which land in the free versions first",
    ],
    pro: [
      { title: "Navigation sets", text: "Header, footer and phone-sheet sets around the mega-menu, wired to a content adapter, with more panel layouts." },
      { title: "Glass and caustic heroes", text: "Composed hero sections on the optical glass and caustic field, each with a designed still state and a poster for slow devices." },
      { title: "Comparison sections", text: "Multi-pane and synchronised comparisons on the wipe comparator, with annotations." },
      { title: "Long-run log", text: "The free agent run log with paging and virtualisation for runs of thousands of steps, and adapters for common agent event shapes." },
      { title: "Approval with server-side finalisation", text: "Patterns that finish an approval on the server, where the gate holds the decision in the browser only: multi-approver and audit-log adapters." },
      { title: "Citation answer surfaces", text: "A sources panel and a comparison of sources around the citation answer. It shows where a sentence came from; it does not claim to verify that a passage supports it." },
      { title: "Trace explorer", text: "A virtualised explorer for thousands of spans, written as new files beside the trace waterfall." },
      { title: "Async command-palette adapters", text: "Asynchronous and server search adapters for the command palette, with an app-shell section to hold it." },
    ],
    editions: standardEditions(),
    compatibility: {
      rows: [...CODE_ROWS, { label: "Install", value: "Planned: a packaged download first, then a private registry for the shadcn CLI" }, { label: "Dependencies", value: "Planned: none beyond React, as in the free collection" }],
      notes: ["Versions are those the free collection is built against in this repository's package.json; the premium work is planned to the same target.", "Each premium file carries its own licence header, kept apart from the MIT files it builds on."],
    },
    versioning: { current: null, scheme: SEMVER, updates: UPDATES, notes: NOTES },
    builtFrom: [
      { kind: "component", slug: "mega-menu" },
      { kind: "component", slug: "optical-glass" },
      { kind: "component", slug: "caustic-field" },
      { kind: "component", slug: "width-axis-headline" },
      { kind: "component", slug: "wipe-comparator" },
      { kind: "component", slug: "agent-run-log" },
      { kind: "component", slug: "approval-gate" },
      { kind: "component", slug: "citation-answer" },
      { kind: "component", slug: "trace-waterfall" },
      { kind: "component", slug: "command-palette" },
    ],
    related: [
      { kind: "playground", slug: "composer" },
      { kind: "playground", slug: "optical-glass" },
    ],
    service: { name: "Front-end development", href: "/services/frontend-development", line: "When the interface has to be built into your product, with your data and your systems, that is front-end development." },
    previews: [],
    accent: "var(--l-ui)",
    // counsel D-6; founder G6; CE24
    open: ["The licence text, being drafted by counsel", "The update period and support policy", "Delivery: a packaged download or a private registry first"],
  },
  {
    slug: "brand-identity-production-kits",
    name: "Brand identity production kits",
    kind: "brand_kit",
    status: "preview",
    summary: "Production editions of the Fenholm and Halvarre kits, and a mark-free brand system template.",
    lede: "Fenholm and Halvarre are fictional brands, made to show what a finished identity system contains. The production editions take each one to the printer and the studio: files ready for print, more applications, layered source, and for Halvarre the packaging dielines. A mark-free template keeps the system and leaves the name to you.",
    free: [
      "Both kit books, their campaign films, the customisers and every application on the page",
      "Tokens to copy, and the kit packages (free; planned to need a verified email once accounts exist)",
      "The Fenholm example website, built from the same tokens",
    ],
    pro: [
      { title: "Print-ready application files", text: "Stationery, signage and packaging prepared for a printer, with bleed and crop marks, to a print specification stated in each file set." },
      { title: "Extended applications", text: "More of each brand at work: further stationery, wayfinding, digital templates and campaign layouts." },
      { title: "Layered source in open formats", text: "Editable, layered source files in open formats, organised the way the guidelines are." },
      { title: "Packaging dielines for Halvarre", text: "Carton and label dielines prepared for print, building on the dielines the kit draws on its page." },
      { title: "Mark-free brand system template", text: "The structure of both systems without the fictional marks: grid, type scale, palette roles and application layouts, ready for a real name." },
    ],
    editions: standardEditions(),
    compatibility: {
      rows: [
        { label: "Artwork", value: "Planned: SVG, and PDF for print to a stated specification" },
        { label: "Layered source", value: "Planned: open formats; the exact formats are set before release" },
        { label: "Tokens", value: "W3C design-tokens format and CSS custom properties, as the free kits export today" },
        { label: "Fonts", value: "SIL Open Font Licence families; whether they are bundled in a sold kit is not decided yet" },
      ],
      notes: ["Fenholm and Halvarre are fictional brands. The production editions are for learning from and adapting; they are not for use as a real business's identity.", "Neither name has been cleared as a trademark; both are fictional."],
    },
    versioning: { current: null, scheme: "Edition numbers per kit (edition 1, edition 2), each with a list of files that changed.", updates: UPDATES, notes: NOTES },
    builtFrom: [
      { kind: "kit", slug: "fenholm" },
      { kind: "kit", slug: "halvarre" },
    ],
    related: [
      { kind: "site", slug: "fenholm" },
      { kind: "tool", slug: "oklch-palette" },
    ],
    service: { name: "Branding", href: "/services/branding", line: "A real identity starts with your business, not a template. That is a branding engagement." },
    previews: [],
    accent: "var(--l-brand)",
    // counsel D-1 and D-2; C13; C11
    open: ["The kit and template licence text, being drafted by counsel", "A professional name search for both fictional names", "Which fonts can be included in a sold kit"],
  },
  {
    slug: "website-template",
    name: "Drawing Office",
    workingTitle: true,
    kind: "website_template",
    status: "preview",
    summary: "A production website template from the Fenholm site engine, with neutral content and a CMS adapter.",
    lede: "The Fenholm example website is a complete site for a fictional practice. The template is the same engine made ready for a real one: neutral placeholder content in place of the fictional brand, more page types, a content model with a CMS adapter, and a guide to deploying it.",
    free: [
      "The complete Fenholm example website, live, with its source",
      "Its packaged form as a standalone app (free; planned to need a verified email once accounts exist)",
      "The kit tokens that drive it",
    ],
    pro: [
      { title: "Neutral placeholder content", text: "Every fictional name, project and drawing replaced with neutral content that is clearly marked for replacement." },
      { title: "More page types", text: "Further page types beyond the example's home, projects, practice, journal and contact pages." },
      { title: "Content model and CMS adapter", text: "A typed content model with an adapter, so the pages can read from a content management system rather than a file." },
      { title: "Deployment guide", text: "A written guide from a fresh checkout to a deployed site, with the checks to run before going live." },
    ],
    editions: standardEditions(),
    compatibility: {
      rows: [...CODE_ROWS, { label: "Styling", value: "CSS modules and custom properties, no CSS framework, as in the free site" }, { label: "Content", value: "Planned: typed files by default, with a CMS adapter" }],
      notes: ["Versions are those the free site is built against in this repository's package.json; the template is planned to the same target.", "\"Drawing Office\" is a working title. The product's name is not decided."],
    },
    versioning: { current: null, scheme: SEMVER, updates: UPDATES, notes: NOTES },
    builtFrom: [{ kind: "site", slug: "fenholm" }],
    related: [
      { kind: "kit", slug: "fenholm" },
      { kind: "tool", slug: "share-ready-head" },
    ],
    service: { name: "Web design", href: "/services/web-design", line: "When the site needs its own structure and a design that can carry it, that is web design." },
    previews: [],
    accent: "var(--l-templates)",
    // counsel D-2 and D-3
    open: ["The product name (this is a working title)", "The template licence, and which brand files it covers", "Which CMS the first adapter targets"],
  },
  {
    slug: "motion-interaction-collection",
    name: "Motion and interaction collection",
    kind: "motion_library",
    status: "preview",
    summary: "Choreographed type sequences, optical and caustic material presets, and scroll choreography, each with a still state.",
    lede: "Motion that carries information, written so that it can stop. The collection grows the width-axis headline into choreographed type sequences, the glass and caustic components into material presets tuned for each class of device, and adds scroll choreography. Every piece has a reduced-motion version and a designed still.",
    free: [
      "The width-axis headline, optical glass and caustic field, with source under MIT",
      "The optical glass playground and the easing editor",
      "Reduced-motion stills in every free piece",
    ],
    pro: [
      { title: "Choreographed type sequences", text: "Headlines that enter, hand over and settle in sequence, built on the width-axis headline, each with a still state." },
      { title: "Optical material presets", text: "A preset library for the optical glass, with quality tiers per class of device so slower hardware gets a lighter material, not a broken one." },
      { title: "Caustic presets", text: "Light-through-water presets for the caustic field, tiered the same way." },
      { title: "Scroll choreography", text: "Sections that move with the reader's scroll and never hold the page, each with a reduced-motion layout." },
    ],
    editions: standardEditions(),
    compatibility: {
      rows: [...CODE_ROWS, { label: "Animation library", value: "Planned: none; CSS and the shared Ascervon runtime, as in the free pieces" }, { label: "GPU", value: "WebGL where a piece needs it, poster first, paused off screen" }],
      notes: ["Quality tiers are planned to be verified on real devices before release; so far the free WebGL pieces are checked on a software renderer only.", "Reduced motion is a designed still state in every piece, not motion switched off."],
    },
    versioning: { current: null, scheme: SEMVER, updates: UPDATES, notes: NOTES },
    builtFrom: [
      { kind: "component", slug: "width-axis-headline" },
      { kind: "component", slug: "optical-glass" },
      { kind: "component", slug: "caustic-field" },
    ],
    related: [
      { kind: "playground", slug: "optical-glass" },
      { kind: "tool", slug: "easing-editor" },
    ],
    service: { name: "Front-end development", href: "/services/frontend-development", line: "When motion has to work inside your product, on your users' devices, that is front-end development." },
    previews: [],
    accent: "var(--l-play)",
    open: ["Testing the quality tiers on real devices and graphics hardware", "Which presets ship in the first version"],
  },
  {
    slug: "design-system-package",
    name: "Design system package",
    kind: "design_system",
    status: "preview",
    summary: "Tokens in the W3C design-tokens format, type and spacing scales, OKLCH palettes, component primitives and documentation.",
    lede: "The decisions underneath the Labs collection, packaged to start a product from: tokens in the W3C design-tokens format, type and spacing scales, OKLCH palettes checked for contrast, component primitives, and documentation that explains each choice.",
    free: [
      "The OKLCH palette tool, which exports palettes as CSS, Tailwind and W3C design tokens",
      "The easing editor and its curves",
      "The kits' token files, in the same format",
    ],
    pro: [
      { title: "Tokens in the W3C design-tokens format", text: "Colour, type, space, radius, motion and elevation as design tokens, importable by common Figma token plugins and by build tools." },
      { title: "Type and spacing scales", text: "Scales with their ratios stated, set for reading and for interface, with fluid steps." },
      { title: "OKLCH palettes", text: "Neutral and accent ramps in OKLCH, each pair's contrast measured and stated." },
      { title: "Component primitives", text: "Buttons, fields, disclosure, dialogs and layout primitives with keyboard support and visible focus." },
      { title: "Documentation", text: "Why each value is what it is, how to change it, and what breaks if you do." },
    ],
    editions: standardEditions(),
    compatibility: {
      rows: [...CODE_ROWS, { label: "Tokens", value: "W3C design-tokens format (JSON), with CSS custom properties generated from it" }, { label: "Design tools", value: "Importable by common Figma token plugins; no Figma file is part of the package" }],
      notes: ["The token export on this page is generated by the free OKLCH palette tool's own code.", "Versions are those the free collection is built against in this repository's package.json."],
    },
    versioning: { current: null, scheme: SEMVER, updates: UPDATES, notes: NOTES },
    builtFrom: [
      { kind: "tool", slug: "oklch-palette" },
      { kind: "tool", slug: "easing-editor" },
    ],
    related: [
      { kind: "kit", slug: "halvarre" },
      { kind: "component", slug: "command-palette" },
    ],
    service: { name: "Front-end development", href: "/services/frontend-development", line: "When a design system has to be rolled out across a real product, that is front-end development." },
    previews: [],
    accent: "var(--l-tools)",
    open: ["Which primitives ship in the first version", "Whether a Figma library is made (none exists)"],
  },
];

export const productBySlug = (slug: string): Product | undefined => PRODUCTS.find((p) => p.slug === slug);

/** The products that build on a free resource, for the "Also in" line on its page. */
export const productsBuiltFrom = (kind: FreeRef["kind"], slug: string): Product[] => PRODUCTS.filter((p) => p.builtFrom.some((r) => r.kind === kind && r.slug === slug));

/* ---------- Labs Pro membership (G7: architecture only, no launch) ---------- */

export type MembershipTier = { id: "individual" | "team" | "agency" | "enterprise"; name: string; who: string; covers: string[]; licence: LicenceScopeId };

export const MEMBERSHIP = {
  name: "Labs Pro",
  status: "Planned",
  rule: "Labs Pro launches only when the catalogue gives recurring value: at least two premium products released and a release cadence that is funded. Until then there is no membership to buy.",
  keep: "Anything downloaded while a member stays licensed, at the version received, after cancelling.",
  cancel: "Cancelling is planned to be as easy as joining, with the renewal date and amount shown before purchase.",
  never: "Membership never gates anything that is free, and it promises the releases a funded plan can deliver, not an open-ended stream.",
  tiers: [
    { id: "individual", name: "Individual", who: "One person", covers: ["Premium items released during the membership, while a member", "Updates to those items, while a member", "Installation and defect support"], licence: "commercial" },
    { id: "team", name: "Team", who: "Named seats in one organisation", covers: ["As individual, for each seat", "Seat management and invoices", "A shared support queue"], licence: "team" },
    { id: "agency", name: "Agency", who: "Seats in a studio", covers: ["As team", "Handing source to clients inside their projects", "Questions about client handover"], licence: "agency" },
    { id: "enterprise", name: "Enterprise", who: "An organisation, by agreement", covers: ["The agreed catalogue", "Security questionnaire and custom terms", "Response targets in the agreement"], licence: "enterprise" },
  ] satisfies MembershipTier[],
};
