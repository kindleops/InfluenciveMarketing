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
import s from "./chrome.module.css";
import { labsFile } from "@/labs/static-path";

/* The Labs header: the Founding Collection's own mega-menu and command
   palette, fed by the generated catalogue, so every new resource appears in
   navigation and search without hand-editing. */

export type CatalogEntry = (typeof catalog)[number];

const FAMILY_ORDER = ["Cinematic", "Motion", "Functional", "Intelligence", "Engineering"];
const KIND_LABEL: Record<string, string> = { component: "Component", tool: "Tool", playground: "Playground", kit: "Brand kit", site: "Example website" };

/** Component links stay short (the preview pane shows the work); other links carry one line. */
function linkOf(e: CatalogEntry): MegaLink {
  return { label: e.title, href: e.href, note: e.kind === "component" ? undefined : e.description.split(/(?<=\.)\s/)[0], badge: e.fictional ? "Fictional" : undefined };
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
      statement: "Every resource in one place: a gallery of working previews, a searchable index, and curated reading orders.",
      groups: [
        { title: "Ways in", links: DISCOVER.map(({ label, href, note }) => ({ label, href, note })) },
        { title: "Collections", links: COLLECTIONS.map((c) => ({ label: c.title, href: `/preview/labs/collections/${c.slug}` })) },
      ],
    },
    { id: "ui", label: "UI", href: "/preview/labs/ui", statement: "Original components with source, install commands and measured budgets.", groups: families },
    { id: "brand", label: "Brand Studio", href: "/preview/labs/kits", statement: "Complete fictional identity systems to study, customise and export.", groups: [{ title: "Brand kits", links: of("kit").map(linkOf) }] },
    { id: "tools", label: "Tools", href: "/preview/labs/tools", statement: "Utilities that run in your browser. Nothing is uploaded and nothing needs an account.", groups: [{ title: "Tools", links: of("tool").map(linkOf) }] },
    { id: "templates", label: "Templates", href: "/preview/labs/sites", statement: "Complete example websites with editable source, tokens and instructions.", groups: [{ title: "Example websites", links: of("site").map(linkOf) }] },
    { id: "playgrounds", label: "Playgrounds", href: "/preview/labs/playgrounds", statement: "Experiments you can steer, share and export.", groups: [{ title: "Playgrounds", links: of("playground").map(linkOf) }] },
  ].filter((sec) => sec.groups.some((g) => g.links.length));
}

function Preview({ link }: { link: MegaLink }) {
  const e = (catalog as CatalogEntry[]).find((x) => x.href === link.href);
  if (!e) return null;
  return (
    <div className={s.preview}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a local capture, already sized */}
      <img className={s.previewImg} src={previewOf(e)} alt="" width={480} height={300} loading="lazy" decoding="async" />
      <p className={s.previewKind}>
        {KIND_LABEL[e.kind]}
        {e.family ? ` · ${e.family}` : ""} · v{e.version}
      </p>
      <p className={s.previewTitle}>{e.title}</p>
      <p className={s.previewText}>{e.description}</p>
      <p className={s.previewMeta}>
        {e.fictional ? "Fictional brand · " : ""}
        {e.license} · {e.status}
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

const ownsShortcut = () => !document.querySelector("[data-own-palette]");

export function LabsHeader({ division }: { division: Division }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  // Pages with their own palette (data-own-palette) keep Ctrl+K for themselves.
  useCommandPaletteShortcut(setOpen, ownsShortcut);
  const entries = catalog as CatalogEntry[];
  const sections = useMemo(() => buildSections(entries), [entries]);
  const commands = useMemo<Command[]>(
    () => [
      ...entries.map((e) => ({ id: `${e.kind}-${e.slug}`, label: e.title, group: `${KIND_LABEL[e.kind]}s`, hint: e.code ?? undefined, keywords: [...e.tags, e.family ?? "", e.category ?? ""].filter(Boolean), href: e.href })),
      ...sections.map((sec) => ({ id: `div-${sec.id}`, label: `All of ${sec.label}`, group: "Divisions", href: sec.href })),
      { id: "home", label: "Labs home", group: "Divisions", href: "/preview/labs" },
      ...DISCOVER.map((d) => ({ id: `discover-${d.href}`, label: d.label, group: "Discover", keywords: d.keywords, href: d.href })),
      ...COLLECTIONS.map((c) => ({ id: `collection-${c.slug}`, label: c.title, group: "Collections", keywords: ["collection"], href: `/preview/labs/collections/${c.slug}` })),
    ],
    [entries, sections],
  );

  const search = (
    <button type="button" className={s.search} onClick={() => setOpen(true)} aria-keyshortcuts="Control+K Meta+K">
      <span>Search Labs</span>
      <kbd>Ctrl K</kbd>
    </button>
  );

  return (
    <header className={s.header}>
      <a className={s.skip} href="#main">
        Skip to content
      </a>
      <MegaMenu
        label="Labs"
        brand={
          <Link href="/preview/labs" className={s.mark} aria-label="Ascervon Labs home">
            Ascervon <span>Labs</span>
          </Link>
        }
        sections={sections}
        currentId={division === "home" ? undefined : division}
        renderPreview={(l) => <Preview link={l} />}
        utilities={search}
        linkAs={linkAs}
      />
      <CommandPalette open={open} onOpenChange={setOpen} commands={commands} label="Search Labs" placeholder="Search components, tools, kits…" navigate={(h) => router.push(h)} />
    </header>
  );
}
