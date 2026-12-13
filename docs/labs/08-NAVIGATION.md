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

## 2. In the site navigation (revised for D4)

The founder **changed** D4: Labs gets prominent public placement, a Labs mega-menu and a
dedicated footer section. The earlier "utility link only" recommendation is withdrawn.

- **Desktop:** "Labs" is a primary navigation item. It sits after the six commercial
  sections and before the utilities, and is visually separated from them by a hairline, so
  it reads as a destination of its own rather than a seventh service. It opens a Labs
  mega-menu with:
  - a statement;
  - columns per division (UI, Brand Studio, Tools, Templates, Playgrounds), with the newest
    items first;
  - a preview pane showing the focused resource;
  - "Latest release" with a link to the release notes.
- **Phone:** "Labs" is a full row in the navigation sheet, with the same divisions as an
  accordion.
- **Footer:** a dedicated "Labs" section listing the six divisions, the release notes and
  the RSS feed.
- **Search:** the site's ⌘K search includes Labs resources, under a "Labs" group.

The Labs mega-menu is the Founding Collection's own `mega-menu` component (U12), fed by the
generated catalogue. Labs uses it today in its own header (`src/app/preview/labs/_site/LabsHeader.tsx`, `buildSections`).

### Coordination with the Phase II navigation

The Stage 3 navigation (`src/components/stage3/nav/`) belongs to the Phase II engagement and
is still awaiting the founder's review. **Labs does not edit it.** Integration is prepared:

1. `buildSections(catalog)` already produces the Labs panel's data. The Stage 3 nav can take
   it as a seventh panel: a `NavSection` with `preview: "labs"`.
2. When the Phase II navigation is approved, the Phase II session (or this one, if asked)
   adds the panel and the footer column in one change, reviewed alongside the flagships.
3. Until then, Labs pages carry their own header and footer section.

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

1. Labs ships first with its own header (mega-menu and search) and footer section, so it
   does not depend on the new navigation being approved.
2. When the Stage 3 navigation is approved, the "Labs" primary item, its mega-menu panel
   and the footer section are added there (section 2).
3. Cross-links are added page by page as flagships and later product worlds are approved.

## 6. Indexing

- Labs pages are indexable, in the sitemap (`src/app/sitemap.ts` gains a `labs` block from
  the typed registries) and listed in `llms.txt`.
- `/labs/r/*`, configuration variants, and export endpoints are excluded from the sitemap;
  registry JSON is served with `X-Robots-Tag: noindex`.
- The Founding Collection previews are under `/preview/labs/…`. They are **local only**.
  Their layout returns 404 on every hosted environment, preview and staging included,
  because noindex and environment flags are not access control (F-13D-LABS §08). A founder
  review on a deployed environment would need real authentication, decided separately.
