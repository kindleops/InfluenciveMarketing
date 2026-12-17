"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import catalog from "@/content/labs/catalog.generated.json";
import { COLLECTIONS } from "@/content/labs/collections";
import { DISCOVER } from "./discover";
import { CommandPalette, useCommandPaletteShortcut, type Command } from "@/labs/ui/command-palette/CommandPalette";
import { MegaMenu, type MegaLink, type MegaSection } from "@/labs/ui/mega-menu/MegaMenu";
import type { Division } from "./LabsChrome";
import { displayTitle, isExperimental, licenceOf, lineOf, metaLine, statusTag } from "./discovery/catalog";
import s from "./chrome.module.css";
import { Wordmark } from "@/components/brand/BrandMark";
import { labsFile } from "@/labs/static-path";

/* The Labs header: the Founding Collection's own mega-menu and search, fed by
   the generated catalogue, so every new resource appears in navigation and
   search without hand-editing. Every link carries one line at most; the
   preview pane shows the work's poster and the facts, never the same words
   again. Site search is wired in one place (useLabsSearch below), so it can be
   swapped for the site-wide palette at Phase II integration. */

export type CatalogEntry = (typeof catalog)[number];

const ENTRIES = catalog as CatalogEntry[];
const FAMILY_ORDER = ["Cinematic", "Motion", "Functional", "Intelligence", "Engineering"];
const KIND_LABEL: Record<string, string> = { component: "Component", tool: "Tool", playground: "Playground", kit: "Brand kit", site: "Example website" };
const KIND_GROUP: Record<string, string> = { component: "Components", tool: "Tools", playground: "Playgrounds", kit: "Brand kits", site: "Websites" };

/** Component links stay bare (the pane shows the work); other links carry one line. */
function linkOf(e: CatalogEntry): MegaLink {
  return {
    label: displayTitle(e),
    href: e.href,
    note: e.kind === "component" ? undefined : lineOf(e),
    badge: e.fictional ? "Fictional" : isExperimental(e) ? statusTag(e) : undefined,
  };
}

export const previewOf = (e: { kind: string; slug: string }) => labsFile(`previews/${e.kind}-${e.slug}.webp`);

export function buildSections(entries: CatalogEntry[]): MegaSection[] {
  const of = (k: string) => entries.filter((e) => e.kind === k);
  const families = FAMILY_ORDER.map((f) => ({ title: f, links: of("component").filter((e) => e.family === f).map(linkOf) })).filter((g) => g.links.length);
  return [
    {
      id: "explore",
      label: "Explore",
      href: "/preview/labs/explore",
      statement: "The whole collection, hung as an exhibition, with an index beside it for finding things fast.",
      groups: [
        { title: "Ways in", links: DISCOVER.map(({ label, href, note }) => ({ label, href, note })) },
        { title: "Collections", links: COLLECTIONS.map((c) => ({ label: c.title, href: `/preview/labs/collections/${c.slug}` })) },
      ],
    },
    { id: "ui", label: "UI", href: "/preview/labs/ui", statement: "Original components, by family, with source and install commands.", groups: families },
    { id: "brand", label: "Brand Studio", href: "/preview/labs/kits", statement: "Identity systems for fictional businesses.", groups: [{ title: "Brand kits", links: of("kit").map(linkOf) }] },
    { id: "tools", label: "Tools", href: "/preview/labs/tools", statement: "Utilities that run in your browser. Nothing uploaded, no account.", groups: [{ title: "Tools", links: of("tool").map(linkOf) }] },
    { id: "templates", label: "Websites", href: "/preview/labs/sites", statement: "Complete example websites with editable source.", groups: [{ title: "Example websites", links: of("site").map(linkOf) }] },
    { id: "playgrounds", label: "Playgrounds", href: "/preview/labs/playgrounds", statement: "Experiments you can steer, share and export.", groups: [{ title: "Playgrounds", links: of("playground").map(linkOf) }] },
  ].filter((sec) => sec.groups.some((g) => g.links.length));
}

const byHref = (href: string) => ENTRIES.find((x) => x.href === href);

/** For the Explore menu's own links: the piece that opens each way in, and a line about it. */
const WAY_IN: Record<string, { href: string; note: string }> = {
  "/preview/labs/explore": { href: "/preview/labs/ui/caustic-field", note: "Five rooms, most pieces running. The first room opens on the caustic field." },
  "/preview/labs/explore?view=index": { href: "/preview/labs/ui/trace-waterfall", note: "Every resource as text, with search, facets, versions and related pieces." },
  "/preview/labs/collections": { href: "/preview/labs/ui/citation-answer", note: "Five reading orders, each with a note on every piece." },
  "/preview/labs/collections/favourites": { href: "/preview/labs/kits/halvarre", note: "The pieces you mark, kept in this browser only." },
  "/preview/labs/releases": { href: "/preview/labs/ui/mega-menu", note: "What each release adds, piece by piece." },
};

function wayIn(link: MegaLink): { e: CatalogEntry; title: string; note: string } | null {
  const w = WAY_IN[link.href];
  if (w) {
    const e = byHref(w.href);
    return e ? { e, title: link.label, note: w.note } : null;
  }
  const c = COLLECTIONS.find((x) => link.href === `/preview/labs/collections/${x.slug}`);
  if (c) {
    const e = byHref(c.slug === "light-and-glass" ? "/preview/labs/ui/caustic-field" : c.items[0]?.href ?? "");
    return e ? { e, title: c.title, note: c.line } : null;
  }
  return null;
}

/** The menu's preview pane: the poster, then facts the link does not already say. */
function Preview({ link }: { link: MegaLink }) {
  const e = byHref(link.href);
  if (!e) {
    const w = wayIn(link);
    if (!w) return null;
    return (
      <div className={s.preview}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a local capture, already sized */}
        <img className={s.previewImg} src={previewOf(w.e)} alt="" width={800} height={500} loading="lazy" decoding="async" />
        <p className={s.previewTitle}>{w.title}</p>
        <p className={s.previewNote}>{w.note}</p>
      </div>
    );
  }
  return (
    <div className={s.preview}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a local capture, already sized */}
      <img className={s.previewImg} src={previewOf(e)} alt="" width={800} height={500} loading="lazy" decoding="async" />
      <p className={s.previewTitle}>{displayTitle(e)}</p>
      {e.kind === "component" ? <p className={s.previewText}>{lineOf(e)}</p> : null}
      <p className={s.previewMeta}>
        {metaLine(e)}
        <br />
        {e.fictional ? "Fictional brand · " : ""}
        {licenceOf(e)}
      </p>
    </div>
  );
}

/* Declared once at module level, so MegaMenu's links are not remounted on every render. */
const linkAs = ({ href, children, ...rest }: { href: string; className?: string; children: ReactNode; onClick?: () => void; onFocus?: () => void; onMouseEnter?: () => void }) => (
  <Link href={href} {...rest}>
    {children}
  </Link>
);

/* ---------- site search ---------- */

const ownsShortcut = () => !document.querySelector("[data-own-palette]");

function SearchPreview({ cmd }: { cmd: Command | undefined }) {
  const e = cmd?.href ? byHref(cmd.href) : undefined;
  if (!e) return <p className={s.searchHint}>Type to search every component, tool, kit, website and collection. Enter opens it.</p>;
  return (
    <div className={s.searchCard}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a local capture, already sized */}
      <img src={previewOf(e)} alt="" width={800} height={500} decoding="async" />
      <p className={s.searchCardTitle}>{displayTitle(e)}</p>
      <p className={s.searchCardLine}>{lineOf(e)}</p>
      <p className={s.searchCardMeta}>{metaLine(e)}</p>
    </div>
  );
}

/**
 * Labs site search: the trigger, Ctrl K / Cmd K, the commands and the dialog,
 * all here. The menu shows its utilities twice (bar and phone sheet), so the
 * trigger may render twice, but the dialog and the shortcut exist once.
 * Pages with their own palette (data-own-palette) keep Ctrl K.
 */
function useLabsSearch(sections: MegaSection[]) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  useCommandPaletteShortcut(setOpen, ownsShortcut);
  const commands = useMemo<Command[]>(
    () => [
      ...ENTRIES.map((e) => ({
        id: `${e.kind}-${e.slug}`,
        label: e.title,
        group: KIND_GROUP[e.kind] ?? KIND_LABEL[e.kind],
        hint: e.family ?? (e.fictional ? "Fictional" : undefined),
        keywords: [...e.tags, e.family ?? "", e.category ?? "", e.code ?? ""].filter(Boolean),
        href: e.href,
      })),
      ...sections.map((sec) => ({ id: `div-${sec.id}`, label: `All of ${sec.label}`, group: "Divisions", href: sec.href })),
      { id: "home", label: "Labs home", group: "Divisions", href: "/preview/labs" },
      ...DISCOVER.map((d) => ({ id: `discover-${d.href}`, label: d.label, group: "Discover", keywords: d.keywords, href: d.href })),
      ...COLLECTIONS.map((c) => ({ id: `collection-${c.slug}`, label: c.title, group: "Collections", keywords: ["collection"], href: `/preview/labs/collections/${c.slug}` })),
    ],
    [sections],
  );
  const trigger = (
    <button type="button" className={s.search} onClick={() => setOpen(true)} aria-keyshortcuts="Control+K Meta+K">
      <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
        <circle cx="7" cy="7" r="4.6" />
        <path d="M10.4 10.4 14 14" />
      </svg>
      <span>Search Labs</span>
      <kbd>Ctrl K</kbd>
    </button>
  );
  const dialog = (
    <CommandPalette
      open={open}
      onOpenChange={setOpen}
      commands={commands}
      label="Search Labs"
      placeholder="Search components, tools, kits and collections"
      navigate={(h) => router.push(h)}
      renderPreview={(cmd) => <SearchPreview cmd={cmd} />}
      className={s.siteSearch}
    />
  );
  return { trigger, dialog };
}

export function LabsHeader({ division }: { division: Division }) {
  const sections = useMemo(() => buildSections(ENTRIES), []);
  const search = useLabsSearch(sections);
  return (
    <header className={s.header} data-labs-chrome="">
      <a className={s.skip} href="#main">
        Skip to content
      </a>
      <MegaMenu
        label="Labs"
        brand={
          <Link href="/preview/labs" className={s.mark}>
            <Wordmark division="labs" size={22} />
          </Link>
        }
        sections={sections}
        currentId={division === "home" ? undefined : division}
        renderPreview={(l) => <Preview link={l} />}
        utilities={search.trigger}
        linkAs={linkAs}
      />
      {search.dialog}
    </header>
  );
}
