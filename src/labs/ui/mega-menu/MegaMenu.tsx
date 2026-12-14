"use client";

/*
 * Mega-menu · Ascervon UI · MIT licence · Copyright (c) 2026 Ascervon
 *
 * Site navigation: a bar of section triggers that open large panels (a
 * statement, typeset link columns and a live preview of whatever link has
 * focus or hover, faded in as it changes). On narrow screens it becomes a
 * full-height sheet with the same sections as an accordion and utilities
 * docked at the bottom; the sheet can show the preview too (sheetPreview).
 *
 * Accessibility: the disclosure pattern (not ARIA menus, which are for
 * application menus). Triggers are buttons with aria-expanded and
 * aria-controls; each panel follows its trigger in the DOM, so Tab order is
 * natural. Left and Right move between triggers, Down enters the open panel,
 * Escape closes and returns focus to the trigger. Clicking outside closes.
 * Reduced motion: panels and the sheet appear without movement.
 */

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { rovingIndex } from "@/labs/lib/ascervon-motion";
import s from "./mega-menu.module.css";

export type MegaLink = { label: string; href: string; note?: string; badge?: string };
export type MegaGroup = { title: string; links: MegaLink[] };
export type MegaSection = {
  id: string;
  label: string;
  /** Optional overview link shown at the head of the panel. */
  href?: string;
  /** One or two sentences at the head of the panel. */
  statement?: string;
  groups: MegaGroup[];
};

export type MegaMenuProps = {
  /** Accessible name of the navigation landmark. */
  label: string;
  /** The brand or home link, rendered at the start of the bar. */
  brand: ReactNode;
  sections: MegaSection[];
  /** Renders the preview pane for the focused or hovered link. */
  renderPreview?: (link: MegaLink, section: MegaSection) => ReactNode;
  /** Utilities at the end of the bar (search, sign in) and docked in the phone sheet. */
  utilities?: ReactNode;
  /** The section to mark as current (aria-current on its trigger). */
  currentId?: string;
  /** A section to show open on first render (for demos and landing states). */
  defaultOpen?: string;
  /** Show the open section's preview inside the phone sheet as well. */
  sheetPreview?: boolean;
  /** Open the phone sheet on first render (for demos and phone landing states). */
  defaultSheetOpen?: boolean;
  /** The sheet section to show expanded on first render. */
  defaultSheetSection?: string;
  /** Stop the page behind from scrolling while the phone sheet is open (default true). Turn off when the menu sits inside a contained frame. */
  lockScroll?: boolean;
  /** Renders links. Defaults to <a>; pass Next's Link for client navigation. */
  linkAs?: (props: { href: string; className?: string; children: ReactNode; onClick?: () => void; onFocus?: () => void; onMouseEnter?: () => void; "aria-current"?: "page" }) => ReactNode;
};

/** The navigation switches to the phone sheet below this width (its own width, via a container query). */
const COLLAPSE = 900;

const DefaultLink: NonNullable<MegaMenuProps["linkAs"]> = ({ href, children, ...rest }) => (
  <a href={href} {...rest}>
    {children}
  </a>
);

export function MegaMenu({
  label,
  brand,
  sections,
  renderPreview,
  utilities,
  currentId,
  defaultOpen,
  sheetPreview = false,
  defaultSheetOpen = false,
  defaultSheetSection,
  lockScroll = true,
  linkAs = DefaultLink,
}: MegaMenuProps) {
  const id = useId();
  const [open, setOpen] = useState<string | null>(defaultOpen ?? null);
  const [focus, setFocus] = useState<{ section: string; link: MegaLink } | null>(null);
  const [sheet, setSheet] = useState(defaultSheetOpen);
  const [sheetSection, setSheetSection] = useState<string | null>(defaultSheetSection ?? null);
  const root = useRef<HTMLElement>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const sheetButton = useRef<HTMLButtonElement>(null);
  const Link = linkAs;

  const close = useCallback((returnFocus = false) => {
    setOpen((current) => {
      if (returnFocus && current) triggers.current[sections.findIndex((x) => x.id === current)]?.focus();
      return null;
    });
  }, [sections]);

  // Click outside and Escape anywhere close the open panel.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) close();
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") close(true);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  // The phone sheet: Escape closes, the page behind does not scroll.
  useEffect(() => {
    if (!sheet) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        setSheet(false);
        sheetButton.current?.focus();
        return;
      }
      // Keep Tab inside the open sheet (and its Close button), as for a dialog.
      if (e.key !== "Tab") return;
      const sheetEl = document.getElementById(`${id}-sheet`);
      if (!sheetEl || !sheetButton.current) return;
      const items = [sheetButton.current, ...sheetEl.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter(
        (el) => el.offsetParent !== null || el === sheetButton.current,
      );
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement as HTMLElement | null;
      // Only keep Tab in the sheet while focus is in the navigation: a sheet opened for a
      // landing state must not capture Tab from the rest of the page.
      if (!active || !root.current?.contains(active)) return;
      if (!items.includes(active)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const prev = document.documentElement.style.overflow;
    if (lockScroll) document.documentElement.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      if (lockScroll) document.documentElement.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [sheet, id, lockScroll]);

  // Growing past the phone width closes the sheet.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      if (e.contentRect.width >= COLLAPSE) setSheet(false);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const onTriggerKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    if (e.key === "ArrowDown" && open === sections[i].id) {
      e.preventDefault();
      document.getElementById(`${id}-panel-${sections[i].id}`)?.querySelector<HTMLElement>("a")?.focus();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(sections[i].id);
      requestAnimationFrame(() => document.getElementById(`${id}-panel-${sections[i].id}`)?.querySelector<HTMLElement>("a")?.focus());
      return;
    }
    const n = rovingIndex(e.key, i, sections.length, "horizontal");
    if (n < 0) return;
    e.preventDefault();
    triggers.current[n]?.focus();
    if (open) setOpen(sections[n].id);
  };

  const preview = (section: MegaSection, phone = false) => {
    if (!renderPreview) return null;
    const link = focus?.section === section.id ? focus.link : section.groups[0]?.links[0];
    if (!link) return null;
    return (
      <div className={phone ? `${s.preview} ${s.sheetPreview}` : s.preview} aria-hidden="true">
        <div key={link.href + link.label} className={s.previewFade}>
          {renderPreview(link, section)}
        </div>
      </div>
    );
  };

  const panelBody = (section: MegaSection, phone = false) => (
    <>
      {section.statement || section.href ? (
        <div className={s.statement}>
          {section.statement ? <p>{section.statement}</p> : null}
          {section.href ? (
            <Link href={section.href} className={s.overview} onClick={() => (phone ? setSheet(false) : close())}>
              {`All of ${section.label}`}
            </Link>
          ) : null}
        </div>
      ) : null}
      <div className={s.groups}>
        {section.groups.map((g) => (
          <div key={g.title} className={s.group}>
            <p className={s.groupTitle}>{g.title}</p>
            <ul>
              {g.links.map((l) => (
                <li key={l.href + l.label}>
                  <Link
                    href={l.href}
                    className={s.link}
                    onClick={() => (phone ? setSheet(false) : close())}
                    onFocus={() => setFocus({ section: section.id, link: l })}
                    onMouseEnter={() => setFocus({ section: section.id, link: l })}
                  >
                    <span className={s.linkLabel}>
                      {l.label}
                      {l.badge ? <span className={s.badge}>{l.badge}</span> : null}
                    </span>
                    {l.note ? <span className={s.note}>{l.note}</span> : null}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  );

  return (
    <nav
      ref={root}
      aria-label={label}
      onBlur={(e) => {
        // Close the open panel when focus moves out of the navigation (WCAG 2.4.11: nothing focused may hide behind it).
        if (open && !e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(null);
      }}
      className={s.root} data-open={open ? "" : undefined}>
      <div className={s.bar}>
        <div className={s.brand}>{brand}</div>

        <ul className={s.triggers}>
          {sections.map((sec, i) => {
            const expanded = open === sec.id;
            return (
              <li key={sec.id} className={s.item}>
                <button
                  ref={(el) => {
                    triggers.current[i] = el;
                  }}
                  type="button"
                  className={s.trigger}
                  aria-expanded={expanded}
                  aria-controls={`${id}-panel-${sec.id}`}
                  aria-current={currentId === sec.id ? "true" : undefined}
                  onClick={() => setOpen(expanded ? null : sec.id)}
                  onKeyDown={(e) => onTriggerKey(e, i)}
                >
                  {sec.label}
                  <svg className={s.chevron} viewBox="0 0 10 6" aria-hidden="true" focusable="false">
                    <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.4" />
                  </svg>
                </button>
                <div id={`${id}-panel-${sec.id}`} className={s.panel} hidden={!expanded}>
                  <div className={s.panelInner}>
                    {panelBody(sec)}
                    {preview(sec)}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {utilities ? <div className={s.utilities}>{utilities}</div> : null}

        <button ref={sheetButton} type="button" className={s.sheetButton} aria-expanded={sheet} aria-controls={`${id}-sheet`} onClick={() => setSheet((v) => !v)}>
          {sheet ? "Close" : "Menu"}
        </button>
      </div>

      <div id={`${id}-sheet`} className={s.sheet} hidden={!sheet}>
        <ul className={s.sheetSections}>
          {sections.map((sec) => {
            const expanded = sheetSection === sec.id;
            return (
              <li key={sec.id}>
                <button type="button" className={s.sheetTrigger} aria-expanded={expanded} aria-controls={`${id}-sheet-${sec.id}`} onClick={() => setSheetSection(expanded ? null : sec.id)}>
                  {sec.label}
                  <svg className={s.chevron} viewBox="0 0 10 6" aria-hidden="true" focusable="false">
                    <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.4" />
                  </svg>
                </button>
                <div id={`${id}-sheet-${sec.id}`} className={s.sheetPanel} hidden={!expanded}>
                  {sheetPreview ? preview(sec, true) : null}
                  {panelBody(sec, true)}
                </div>
              </li>
            );
          })}
        </ul>
        {utilities ? <div className={s.sheetUtilities}>{utilities}</div> : null}
      </div>
    </nav>
  );
}
