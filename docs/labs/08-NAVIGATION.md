# 08 · Navigation integration

Status: proposal. Depends on the Stage 3 navigation, which is itself awaiting the founder's
review, so the site-level changes below are staged behind that review.

## 1. One path, six rooms

Labs is one ecosystem at `ascervon.com/labs` (directive §01, F-13D-infra: no new domains or
hosting). Every division is a path, not a subdomain:

| Path | Division | Content |
|---|---|---|
| `/labs` | Ascervon Labs | The front door: what is new, what each division is, one live piece from each |
| `/labs/ui` · `/labs/ui/<component>` | Ascervon UI | Component index by category; one page per component |
| `/labs/brand-studio` · `/kits/<kit>` · `/studio` | Ascervon Brand Studio | The studio (interactive), the fictional kits, kit pages |
| `/labs/tools` · `/labs/tools/<tool>` | Ascervon Tools | One page per tool, the tool above the fold |
| `/labs/templates` · `/labs/templates/<template>` | Ascervon Templates | One page per template with a full preview |
| `/labs/playgrounds` · `/labs/playgrounds/<playground>` | Ascervon Playgrounds | Full-viewport experiences |
| `/labs/academy` · `/labs/academy/<guide>` | Ascervon Academy | Later (doc 12) |
| `/labs/releases` · `/labs/releases/feed.xml` | Release notes | Dated release log and RSS feed |
| `/labs/licences/<id>` | Licences | Full licence texts and the third-party list |
| `/labs/r/<slug>.json` | Registry | Static registry files for the CLI |

URL rules:

- Slugs describe the thing (`/labs/tools/oklch-palette`), never a campaign.
- Shared configurations use query parameters on the canonical page
  (`/labs/tools/easing?c=…`). The page's canonical link always points to the bare page, so
  infinite variants never compete in search (doc 04).
- No resource lives at two URLs.

## 2. In the site navigation

The Stage 3 navigation has six commercial sections (Capabilities, Solutions, Industries,
Work, Research, Company) and utilities (search, Ask, Sign in, Start a project).

**Recommendation: Labs is a utility, not a seventh section.**

- The six sections answer "what can Ascervon do for my business". Labs answers "what can I
  use today". Mixing them weakens both. The founder asked for "clear commercial
  discoverability" in the nav (PHASE-II-DIRECTIVE §B10); a seventh section dilutes it.
- Desktop: "Labs" sits as the first utility, before search, set in the same type as the
  section labels. On hover or focus it opens a compact panel: the six divisions with one
  line each and the latest release, following the disclosure pattern already used by the
  Stage 3 nav (buttons with `aria-expanded`, Escape closes).
- Phone: "Labs" is a row in the docked utilities of the sheet.
- Footer: a "Labs" column in the index, listing the six divisions and the release feed.

**Alternative: Labs inside Research** (as "Research › Labs"). Cheaper, but buries the free
resources one level down and mixes them with reports and answers. Not recommended.

## 3. Inside Labs

- **Labs bar.** Below the site header, a slim second bar holds the Labs mark (set in type:
  `{brand.name} Labs`, never a drawn logo), the six divisions and a Labs search. It is the
  only Labs-specific chrome. Each division colours the bar's active indicator with its own
  accent (doc 03 §3).
- **Search.** ⌘K inside Labs searches only Labs resources first, then the rest of the site.
  The site already builds a search index (`src/app/search-index.json/route.ts`); Labs adds
  its registries to it with a `labs` facet.
- **Resource pages** end with three things and nothing else: related resources (by real
  relation: same category, used together), the licence, and one contextual line to the
  matching commercial service (doc 04 §8). No card walls.

## 4. Cross-links from the commercial site

Natural entry points where a commercial page already demonstrates something Labs gives
away. Examples, to be added only after each flagship is approved:

| Commercial page | Labs link |
|---|---|
| Web and product design (Canvas world) | Ascervon UI, Brand Studio |
| Branding (Specimen world) | Brand Studio, fictional kits |
| SEO (Crawl world) | Structured data and meta tools |
| AI agents (Foreman world) | Agent interface components |
| Back-end engineering (Traceline world) | Engineering interface components |

## 5. Sequencing

1. Labs ships first with its own bar and a footer link only, so it does not depend on the
   new navigation being approved.
2. When the Stage 3 navigation is approved, the "Labs" utility and its panel are added
   there.
3. Cross-links are added page by page as flagships and later product worlds are approved.

## 6. Indexing

- Labs pages are indexable, in the sitemap (`src/app/sitemap.ts` gains a `labs` block from
  the typed registries) and listed in `llms.txt`.
- `/labs/r/*`, configuration variants, and export endpoints are excluded from the sitemap;
  registry JSON is served with `X-Robots-Tag: noindex`.
- The proof-of-concept route in this branch is under `/preview/labs/…`, which the existing
  preview layout already marks `noindex` and `robots.ts` already disallows.
