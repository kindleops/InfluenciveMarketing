# Fenwright · example website (W1)

**Fictional example by Ascervon Labs.** Fenwright is not a real architecture
practice. The projects are unbuilt, the clients and places are invented, and no
real people, firms or buildings appear. Facts marked "Example data" are invented
for the example or computed from the example drawings. Keep the fictional marker
(`components/FictionalMarker.tsx`) if you build on this site.

A complete website for an architecture practice, built to show a finished
identity in use (the Fenwright brand kit, K3) at a commercial standard:

| Route | Page | What it shows |
|---|---|---|
| `/` | `pages/Home.tsx` | Hero with an exploded axonometric that settles into place; "Move the cut", a section line you drag across a plan with the section redrawn live; three projects composed three ways; general notes; the journal |
| `/projects` | `pages/Projects.tsx` | The drawing register, and the three ground floors at one scale |
| `/projects/four-yards`, `/projects/the-weighhouse`, `/projects/long-room` | `pages/Project.tsx` | Schedule of facts, five drawn plates with title strips, narrative in Newsreader with sidenotes |
| `/practice` | `pages/Practice.tsx` | General notes, six stages, a key to the drawings, roles (no people) |
| `/journal` | `pages/Journal.tsx` | One essay, set large |
| `/journal/the-red-line` | `pages/Essay.tsx` | The essay, with two drawn figures |
| `/contact` | `pages/Contact.tsx` | An example enquiry form: validates in the browser, sends nothing |

`routes.ts` lists every route with its page component, props and metadata.

## How it is built

- **Imagery is drawn, not photographed.** Each project is one building model
  (`drawing/examples.ts`): boxes and roof prisms in metres. `drawing/views.ts`
  cuts plans and sections through it and projects elevations and isometric
  axonometrics from it, as lists of marks; `drawing/svg.tsx` renders them as SVG
  with plotter-style pens. Change a wall in the model and every drawing changes.
  Areas quoted on the site are computed from the model's rooms
  (`drawing/measure.ts`).
- **No WebGL, no animation library.** One CSS animation (the axonometric
  layers settling) and one direct-manipulation tool (the section line).
  Under `prefers-reduced-motion` the axonometric is drawn at rest; everything is
  visible at load either way.
- **Phones get their own composition** at 390 px: headline first, detailed
  plates keep a legible scale and pan sideways inside their frame, the register
  becomes a list with thumbnails, the menu becomes a full-width panel.
- **Accessible by construction:** native elements, one `h1` per page, labelled
  drawings (`role="img"` with a description), a text equivalent for the
  section tool, skip link, visible focus, 44 px targets, error summary and
  linked messages in the form.

## Portability

The site imports nothing from the surrounding repository: only its own files,
React and Next (`next/link`, `next/navigation` for the current-page marker,
`next/font/local` for the fonts). Internal links go through `to()` in
`paths.ts`, which prefixes `BASE_PATH`.

### Run it standalone

1. Create a Next.js 16 app (`npx create-next-app@latest`, App Router, TypeScript).
2. Copy this folder to `src/fenwright/`, and set `BASE_PATH = ""` in `paths.ts`.
3. `app/layout.tsx`:
   ```tsx
   import { SiteLayout } from "@/fenwright/SiteLayout";
   export default function RootLayout({ children }: { children: React.ReactNode }) {
     return (
       <html lang="en">
         <body style={{ margin: 0 }}>
           <SiteLayout>{children}</SiteLayout>
         </body>
       </html>
     );
   }
   ```
4. `app/[[...slug]]/page.tsx`: copy the Labs preview route
   (`src/app/preview/labs/sites/fenwright/[[...slug]]/page.ts`) and change its
   import to `@/fenwright/routes`. Or generate one `app/<path>/page.tsx` per
   entry in `routes.ts` (each entry names its `module` and `props`).
5. `npm run dev`.

## Customise the tokens

`tokens.ts` is the single source of truth. Edit `defaultInput`:

| Input | Default | Role |
|---|---|---|
| `paper` | `#f3f2ee` | Architectural white: every background |
| `ink` | `#16181a` | Text, linework, poché (15.9:1 on paper) |
| `accent` | `#c8452f` | Survey red: boundary, section marks, new work (graphics and large text, 4.3:1) |
| `concrete` | `#a7a39b` | Hatching and rules, never text |
| `displayWidth` | `68` | Archivo width axis for display type |
| `displayWeight` | `520` | Archivo weight for display type |
| `scaleRatio` | `1.25` | Type scale ratio |
| `baseSize` | `17` | Base text size in px |

Everything else is derived by rule (`deriveTokens`): secondary text is mixed
from ink until it reaches 6:1 on paper; red text is deepened to 4.5:1; red on
ink is lightened to 4.5:1. `cssVars()` turns the result into `--fw-*` custom
properties on the site root. The brand kit's customiser calls the same
functions, and its "See the website with these settings" link passes them to
`components/TokenBridge.tsx`, which applies them for that browser tab only.

## Component inventory

| File | What it is |
|---|---|
| `SiteLayout.tsx` | Shell: fonts, tokens, header, footer, fictional marker, token bridge |
| `components/Header.tsx` | Lettered wordmark, four sections, phone menu (client) |
| `components/Footer.tsx` | The footer as a drawing title block |
| `components/FictionalMarker.tsx` | The persistent "Fictional example by Ascervon Labs" marker |
| `components/TokenBridge.tsx` | Applies settings from the brand kit's customiser (client) |
| `components/Hero.tsx` | Home hero; also rendered inside the kit's "website hero" application |
| `components/SectionCut.tsx` | Plan with a movable section line and a live section (client) |
| `components/Plate.tsx` | A drawing on its sheet with a title strip; pans on phones |
| `components/Schedule.tsx` | A schedule of facts (table) labelled "Example data" |
| `components/ContactForm.tsx` | Example enquiry form with validation that sends nothing (client) |
| `components/Wordmark.tsx` | The mark and the lettered wordmark as inline SVG |
| `marks.ts` | Wordmark and mark geometry, and standalone SVG files |
| `drawing/geometry.ts` | Building model types, wall runs with openings, polyhedra |
| `drawing/examples.ts` | The three example buildings |
| `drawing/views.ts` | Plan, section, elevation, axonometric |
| `drawing/svg.tsx` | SVG renderer and pens |
| `drawing/measure.ts` | Areas and extents from the model |
| `content.ts` | All words on the site |
| `tokens.ts`, `paths.ts`, `nav.ts`, `fonts.ts`, `routes.ts` | Tokens, base path, sections, fonts, route table |

## Licences

- Source code: MIT, Copyright (c) 2026 Ascervon (each file's header), except
  `marks.ts`, `content.ts` and `drawing/examples.ts`, which hold the brand's
  fictional demonstration assets and are not licensed under MIT.
- Words, drawings and the Fenwright identity (brand assets): proposed terms,
  pending legal review: use and adapt, including commercially; no
  redistribution or resale of the unchanged assets; not for use as a real
  business's identity.
- Fonts: Archivo and Newsreader, SIL Open Font License 1.1 (`fonts/OFL.txt`),
  included unmodified.
