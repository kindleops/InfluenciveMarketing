# 32 · Licence inventory

Status: **prepared for counsel, 15 Dec 2026.** This is a record of what licence each Labs file
carries or is proposed to carry, and of the gaps found while making it. It is not legal advice,
and it claims no licence, trademark or legal clearance. Entries marked "proposed" or "open" wait
for counsel (`COUNSEL-BRIEF.md`). Background: doc 18 (licensing architecture), doc 19
(third-party inventory), doc 20 (fictional names).

## 1. The record and its scope

The machine-readable record is [`licences.manifest.json`](licences.manifest.json). It sits in
`docs/labs/`, not in `labs-static/`, because the local files route
(`/preview/labs/files/[...path]`) serves any `.json` file under `labs-static/`, and a release
copies `labs-static/` files one by one from the release manifest (`infra/RELEASE-MANIFEST.md`).
Neither path should publish this record by accident.

**Scope.** Every file under these five folders must match an entry:

| Folder | Why it is in scope |
|---|---|
| `labs-static/` | Everything Labs offers for download or shows as a static file: registry JSON, kit and site ZIPs, kit marks, tokens and fonts, previews |
| `src/labs/` | Component, runtime, tool, kit, site and Composer source; some ships verbatim (registry, site ZIP), the rest generates downloads or is compiled into pages |
| `src/fonts/` | The webfonts Labs pages serve (shared with the site) |
| `src/app/preview/labs/` | Labs page code and two poster images, served compiled to visitors |
| `src/content/labs/` | Registry copies and generated catalogue data used by Labs pages |

**How entries work.** Each rule has path globs, an asset class, a licence, the copyright holder,
the origin (original, or third party with a URL), the notices that must travel with the file, the
bundles it goes into, a status (`settled`, `proposed` or `open`) and a note. Rules are read in
order and a later rule overrides an earlier one, so broad globs come first and per-file overrides
after. `header` asks the check to confirm the file's first-lines header (MIT or brand-asset), and
`mustContain` lists notice text the file must hold. ZIP contents have their own entries under
`zips`; a member that is a copy of a repository file points to that file (`map`) and inherits its
entry. Downloads built only in the browser are listed under `generated`.

**Fenwright or Fenholm.** The rename is a founder decision being prepared in parallel. Every
Fenwright entry is keyed on a path containing `fenwright`; after a rename, replace the slug
throughout the manifest. The check then fails on any file no rule covers and on any rule that no
longer matches a file, so nothing is left behind silently.

## 2. Counts

Counted by `node scripts/labs-licences.mjs --summary` on 15 Dec 2026, on the Labs branch at
`7f7e3cc` plus this lane's commits (the site ZIP regenerated as described in section 4). Rerun the command for current figures;
these tables are not updated automatically.

### 2.1 Files in scope: 440, by asset class

| Asset class | Files | MIT | Proposed kit terms | OFL 1.1 | OFL 1.1 with Reserved Font Name | Not licensed (promotional) | Not distributed (all rights reserved) | Licence or notice text | Archive (see 2.3) |
|---|---|---|---|---|---|---|---|---|---|
| Code | 335 | 129 | 0 | 0 | 0 | 0 | 206 | 0 | 0 |
| Font | 17 | 0 | 0 | 15 | 2 | 0 | 0 | 0 | 0 |
| Illustration | 3 | 0 | 3 | 0 | 0 | 0 | 0 | 0 | 0 |
| Brand asset | 16 | 0 | 16 | 0 | 0 | 0 | 0 | 0 | 0 |
| Photo and film (stills) | 39 | 0 | 0 | 0 | 0 | 39 | 0 | 0 | 0 |
| Document | 4 | 1 | 0 | 0 | 0 | 0 | 0 | 3 | 0 |
| Data | 24 | 20 | 0 | 0 | 0 | 0 | 4 | 0 | 0 |
| Archive | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |

Of the 206 code files not distributed, 196 are Labs page code without a licence header and 10 are
the component `example.tsx` files used only by the verification script. Labs page code with an
MIT header (25 files) counts as MIT.

### 2.2 By folder and status

| Folder | Files |
|---|---|
| `labs-static` | 63 |
| `src/labs` | 128 |
| `src/fonts` | 12 |
| `src/app/preview/labs` | 223 |
| `src/content/labs` | 14 |

| Status | Files |
|---|---|
| Settled | 355 |
| Proposed (counsel to confirm) | 61 |
| Open (counsel question outstanding) | 24 |

| Where files go (a file can go to several) | Files |
|---|---|
| Registry items | 35 |
| Single static downloads | 25 |
| Fenwright kit ZIP | 12 |
| Single kit files downloaded from the kit pages | 2 |
| Fenwright site ZIP | 41 |
| Labs pages (served, not offered for download) | 391 |
| Repository only | 31 |

### 2.3 Archives, member by member

| Archive | Members | By class and licence |
|---|---|---|
| Fenwright kit ZIP (`labs-static/kits/fenwright/fenwright-kit.zip`) | 29 | 17 brand assets and 4 illustrations (proposed kit terms); 3 fonts (OFL 1.1); 2 licence texts; 1 README (proposed kit terms); 1 CSS (MIT); 1 token file (MIT) |
| Fenwright site ZIP (`labs-static/sites/fenwright/fenwright-site.zip`) | 49 | 38 code (MIT); 3 brand assets and 1 illustration (proposed kit terms); 3 fonts (OFL 1.1); 2 READMEs (MIT); 2 licence texts |
| Halvarre kit ZIP (built in the browser; the check builds it with the default settings) | 25 | 16 brand assets, 3 illustrations, 2 documents and 1 settings file (proposed kit terms); 1 CSS (MIT); 1 token file (MIT); 1 licence text |

### 2.4 Downloads built in the browser and not stored

| Download | Proposed licence | Status | Checked by the script |
|---|---|---|---|
| Composer export (`ComposedHero.tsx`) | MIT-0, stated in its header | Proposed | Yes: every preset, with both font options (10 exports) |
| Tool exports (palette CSS, Tailwind and DTCG tokens, easing snippets, head tags, PNG social card) | MIT-0 for the snippets; the visitor's values are theirs | Proposed | No: documented only |
| Component page example file (`.tsx`) | MIT-0 | Proposed | No: documented only |
| Optical glass playground PNG | No statement | Open | No: documented only |
| Single kit files from the kit pages | As the kit ZIP members | Proposed | No: documented only (the same builders make the ZIPs, which are checked) |

## 3. What each class carries

- **Code.** Component, runtime, tool, kit-builder, site and Composer source is MIT (D2, approved),
  with the header `MIT licence · Copyright (c) 2026 Ascervon`. Registry items embed it verbatim.
  The open exception is the Fenwright site's page and component code: MIT-headed, but several
  of those files hold brand copy (L12).
  Labs page code is compiled into pages and not offered as source; without a header it stays
  all rights reserved. The copyright line names "Ascervon" as a placeholder until the legal entity
  name is decided.
- **Fonts.** Seven OFL 1.1 families, all third party: Archivo, Newsreader, Schibsted Grotesk,
  IBM Plex Mono, Inter, Instrument Serif and Geist Mono (holders and sources in the manifest).
  Only IBM Plex Mono declares a Reserved Font Name ("Plex"). The Fenwright kit and site ZIPs
  bundle Archivo and Newsreader with `OFL.txt` beside them. The Halvarre kit bundles no fonts.
- **Illustrations and brand assets.** All are original: marks drawn from geometry, procedural
  botanical plates and rooms, drawings generated from one building model, campaign applications.
  No stock imagery, traced artwork or generated images. Proposed kit terms, pending counsel.
- **Photo and film.** 37 preview stills and 2 homepage posters: captures of Labs itself. Proposed
  as not licensed for reuse; no statement is published yet.
- **Documents.** Licence texts, the site README and the font licence summary.
- **Data.** Kit tokens (MIT), the registry index (MIT), `item.json` manifests (MIT) and generated
  catalogue data for Labs pages (not distributed).
- **Third-party packages in downloads.** No download bundles npm code. The site ZIP's
  `package.json` declares, for the user to install: next 16.4.6, react 19.3.0 and react-dom 19.3.0
  (MIT), typescript 5.9.3 (Apache-2.0), and @types/node, @types/react and @types/react-dom (MIT);
  versions and licences read from this repository's `node_modules`. Registry items declare no
  dependencies. What third-party code reaches a compiled Labs page is not measured (doc 19, G1).

## 4. Gaps found

| # | Gap | State | Next step |
|---|---|---|---|
| L0 | The site ZIP's `LICENSE` excluded from MIT only the source files with the brand-asset header, so `public/mark.svg` (the Fenwright mark) read as MIT; the ZIP also shipped the packaging script's internal `.labs-package` marker | **Fixed** in `3c5bae8`: the packaging script names every `public/` file in the carve-out and leaves the marker out; the ZIP was regenerated with the repository's script | None |
| L1 | IBM Plex Mono: subset WOFF2 files still named "IBM Plex Mono" under a Reserved Font Name | Open | Counsel C9; options: unmodified upstream files, or another family |
| L2 | `src/fonts` holds a licence summary, not the full OFL text, beside the served webfonts | Open | Counsel C9b: whether embedded metadata meets OFL condition 2 for webfonts |
| L3 | Single-file downloads (the six static Fenwright mark SVGs, single kit files from the kit pages) carry the fictional notice but no licence statement; only the ZIPs include `LICENSE.txt` | Proposed fix | Add a one-line terms comment to the mark builders, as the Fenwright application SVGs already have, once counsel settles the wording |
| L4 | Tool exports, the component example file and the playground PNG state no licence | Proposed fix | Add an MIT-0 line to code exports after counsel (C19) |
| L5 | Halvarre `brand.ts` (palette names, products, the fictional line) and `guidelines.ts` (writes the guidelines the kit licence covers) carry the MIT header | Open | Counsel chooses among doc 18 §6.3 options; the kit lane changes headers |
| L6 | The kit `OFL.txt` and Fenwright kit `LICENSE.txt` call the Archivo and Newsreader subsets "unmodified"; the OFL FAQ treats subsetting as modification | Open | No Reserved Font Name is involved; counsel to confirm the wording (C9c). Changing it needs the kit ZIP rebuilt in the browser |
| L7 | `src/fonts/LICENSES.md` names Vercel as Geist Mono's copyright holder; the font's embedded name table says "The Geist Project Authors" | Found | Correct the summary when the fonts are next touched (shared with the site) |
| L8 | The ten component `example.tsx` files have no licence header | Not distributed today | Add the MIT header before any is distributed |
| L9 | The Fenwright kit `LICENSE.txt` lists brand-asset categories but not `README.txt` | Minor | Name it when the kit text is next revised |
| L10 | Doc 18 is out of date in two places: §1 says the Composer export states no licence for the file (the header now states MIT-0), and §8 says `marks.ts` and `content.ts` carry MIT headers (they carry the brand-asset header, and the package `LICENSE` names them) | Doc out of date | Counsel brief reflects the current state; doc 18 can be corrected with the next licensing edit |
| L11 | The repository is public, so un-headed page code and the brand-asset source files are readable by anyone | Founder action in progress (private visibility, E9, doc 33) | Counsel C21 |
| L12 | The Fenwright site's page and component files under the MIT header (19 files: `SiteLayout.tsx`, `components/*.tsx`, `pages/*.tsx`) include several that hold literal brand copy, for example the footer line "Drawn to be built" and the practice, contact and projects text. Under the headers as they stand, that copy reads as MIT, while the same kind of text in `content.ts` is under the proposed kit terms | Open (entry `fenwright-site-pages`) | Counsel C20; if the split by file is kept, the site lane moves the copy into `content.ts`, which also changes the site ZIP |

The Fenwright kit ZIP is built in the browser, so changing anything in it needs the dev server
and a fresh download from the kit page. It has its `LICENSE.txt` and `fonts/OFL.txt`; no notice
file is missing, so it was not regenerated.

## 5. Open questions

These are the counsel questions the manifest points to. The full list, with context, is in
`COUNSEL-BRIEF.md`: kit licence terms (C1, C2), separating assets from MIT code (C20), MIT
notices in compiled bundles (C3), IBM Plex Mono and webfont notices (C9), fictional names
(C13 to C15), Composer and tool exports (C5, C6, C19), commercial tiers (C7, C8, C18),
registration-gated downloads and consent records (C2, C17), the Fenwright site's brand copy in
MIT-headed files (C20, L12), and the public repository (C21).

## 6. How the check runs

```bash
node scripts/labs-licences.mjs --check     # fails on any gap; part of the commit checklist
node scripts/labs-licences.mjs --summary   # the counts in section 2, as Markdown
node scripts/labs-licences.mjs --list      # every file and archive member with its entry
```

It needs Node 22.18 or later (TypeScript type stripping) and no packages. `--check` fails when:

- a file in scope has no entry, an entry matches no file, or a path is a symlink;
- a code file's header differs from its entry (MIT or brand-asset; only the first comment block
  counts, so a sentence such as "not covered by the MIT licence" does not read as MIT), or a text
  file lacks a notice its entry requires;
- a registry item or `item.json` has no licence field, a registry item embeds a file whose entry
  does not list the registry, or an entry lists the registry for a file no item ships;
- a ZIP member has no entry or appears twice, a member copied from a repository file differs
  from it (unless listed as transformed) or carries a different header, a mapped member's source
  does not list that ZIP, an entry asks for notice text in a binary member, an entry lists a
  ZIP that does not contain the file, a ZIP lacks its `LICENSE`, a font lacks `OFL.txt` beside
  it, or the site `LICENSE` does not name a brand-asset file;
- a Composer export, for any preset and font option, does not state its licence.

ZIPs are read with a small reader in the script (central directory, stored and deflated entries).
The Halvarre kit ZIP and the Composer export exist only in the browser, so the script builds them
in Node with the same functions, resolving the `@/` alias itself. A ZIP member that differs from
its source usually means the ZIP needs regenerating.

When it fails: add or correct the entry in `licences.manifest.json` (a new file type, a new kit or
resource, a rename), or fix the file or ZIP. Regenerate the site ZIP with
`node scripts/labs-package-site.mjs fenwright <empty folder outside the repository> --zip labs-static/sites/fenwright/fenwright-site.zip`.
