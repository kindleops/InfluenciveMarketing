"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent } from "react";
import { brand } from "@/config/brand";
import { CURRENT_MAP, LAUNCHES, NAV, UTILITIES, currentForPath, type NavSection } from "./data";
import { openSiteConsultant, openSiteSearch } from "./actions";
import type { Stage3NavProps } from "./index";
import s from "./nav.module.css";

/* The Stage 3 navigation.
   Desktop: a bar that condenses on scroll and yields on scroll-down; six
   sections open sophisticated panels (statement, typeset link columns and a
   live preview of whatever has focus). Disclosure pattern: triggers are
   buttons with aria-expanded, panels follow their trigger in the DOM so Tab
   order is natural; arrows move between triggers; Escape closes.
   Phone: a full-height sheet with the same index as an accordion and the
   utilities docked at the bottom, in thumb reach.
   On the live site (`site`) the bar also carries the search control and
   Intelligence opens the consultant in place; the link stays the fallback
   (no script, or a modified click opens the dedicated page). */

const CAP_PREVIEW: Record<string, string> = {
  Build: "/stage3/home/monolith-build-crop.webp",
  Automate: "/stage3/home/monolith-automate-crop.webp",
  Grow: "/stage3/home/monolith-grow-crop.webp",
};

type Focus = { group: number; link: number };

function Preview({ section, focus }: { section: NavSection; focus: Focus }) {
  const group = section.groups[focus.group] ?? section.groups[0];
  const link = group.links[focus.link];
  if (section.id === "work") {
    const l = LAUNCHES.find((x) => link && link.href === `/work/${x.slug}`) ?? LAUNCHES[0];
    return (
      <div className={s.preview} data-kind="work">
        <div className={s.previewShot}>
          {/* eslint-disable-next-line @next/next/no-img-element -- small published capture, decorative in the preview */}
          <img src={l.image} alt="" loading="lazy" decoding="async" />
        </div>
        <p className={s.previewTitle}>{l.title}</p>
        <p className={s.previewStatus}>
          <i aria-hidden="true" />
          {l.status}
        </p>
        <p className={s.previewLead}>{l.line}</p>
      </div>
    );
  }
  if (section.id === "capabilities") {
    return (
      <div className={s.preview} data-kind="capabilities">
        <div className={s.previewShot} data-dark="">
          {/* eslint-disable-next-line @next/next/no-img-element -- frame rendered from the homepage's own scene */}
          <img src={CAP_PREVIEW[group.title]} alt="" loading="lazy" decoding="async" />
          <span className={s.previewVerb}>{group.title}</span>
        </div>
        <p className={s.previewLead}>{group.lead}</p>
        {link?.note && (
          <p className={s.previewNote}>
            <b>{link.label}</b> · {link.note}
          </p>
        )}
      </div>
    );
  }
  return (
    <div className={s.preview} data-kind="text">
      <p className={s.previewKicker}>{group.title}</p>
      <p className={s.previewBig}>{link ? link.label : group.title}</p>
      {link?.note && <p className={s.previewNote}>{link.note}</p>}
      <p className={s.previewLead}>{group.lead}</p>
    </div>
  );
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true">
      <circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="m12.2 12.2 3.6 3.6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** A plain left click opens the consultant in place; anything else follows the link. */
function plainClick(e: ReactMouseEvent) {
  return !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}

export function NavClient({ tone = "dark", current, site = false }: Stage3NavProps) {
  const uid = useId();
  const [open, setOpen] = useState<number>(-1);
  const [focus, setFocus] = useState<Focus>({ group: 0, link: 0 });
  const [sheet, setSheet] = useState(false);
  const [sheetSection, setSheetSection] = useState<number>(-1);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const sheetRef = useRef<HTMLDivElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number>(0);
  const openTimer = useRef<number>(0);
  const pathname = usePathname();
  const cur = current ? CURRENT_MAP[current] : currentForPath(pathname);
  const isHome = current ? current === "home" : pathname === "/";

  // In the site chrome the nav outlives each page: a navigation closes
  // whatever was open (state adjusted while rendering, not in an effect).
  const [shownFor, setShownFor] = useState(pathname);
  if (shownFor !== pathname) {
    setShownFor(pathname);
    setOpen(-1);
    setSheet(false);
  }

  const onIntelligence = (e: ReactMouseEvent<HTMLAnchorElement>, fromSheet?: boolean) => {
    if (!site || !plainClick(e)) return;
    e.preventDefault();
    if (fromSheet) {
      setSheet(false);
      menuBtn.current?.focus();
    }
    openSiteConsultant();
  };

  // Condense after the first scroll; yield on scroll down, return on scroll up.
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const on = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        setScrolled(y > 24);
        const d = y - last;
        if (Math.abs(d) > 8) {
          setHidden(d > 0 && y > 420);
          last = y;
        }
      });
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      window.removeEventListener("scroll", on);
      cancelAnimationFrame(raf);
    };
  }, []);

  const close = useCallback((refocus?: boolean) => {
    setOpen((o) => {
      if (refocus && o >= 0) triggers.current[o]?.focus();
      return -1;
    });
  }, []);

  // Escape and outside clicks close the panel.
  useEffect(() => {
    if (open < 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(true);
    };
    const onDown = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) close();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open, close]);

  // Phone sheet: scroll lock, focus trap, Escape.
  useEffect(() => {
    if (!sheet) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    const root = sheetRef.current;
    const items = () => Array.from(root?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []).filter((el) => el.offsetParent !== null);
    items()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSheet(false);
        menuBtn.current?.focus();
      }
      if (e.key === "Tab") {
        const list = items();
        const first = list[0];
        const lastEl = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          lastEl?.focus();
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [sheet]);

  // Close the sheet when the viewport grows past the phone layout.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1180px)");
    const on = () => mq.matches && setSheet(false);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const openAt = (i: number, how: "hover" | "click" | "key") => {
    clearTimeout(closeTimer.current);
    clearTimeout(openTimer.current);
    const go = () => {
      setOpen(i);
      setFocus({ group: 0, link: -1 });
    };
    if (how === "hover" && open < 0) openTimer.current = window.setTimeout(go, 90);
    else go();
  };
  const scheduleClose = () => {
    clearTimeout(openTimer.current);
    clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(-1), 240);
  };

  const onTriggerKey = (e: ReactKeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = NAV.length;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const next = (i + (e.key === "ArrowRight" ? 1 : -1) + n) % n;
      triggers.current[next]?.focus();
      if (open >= 0) openAt(next, "key");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      openAt(i, "key");
      requestAnimationFrame(() => document.getElementById(`${uid}-panel-${i}`)?.querySelector<HTMLElement>("a[href]")?.focus());
    }
  };

  const onPanelKey = (e: ReactKeyboardEvent<HTMLDivElement>, i: number) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const links = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("a[href]"));
    const at = links.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    e.preventDefault();
    if (e.key === "ArrowUp" && at === 0) {
      triggers.current[i]?.focus();
      return;
    }
    links[Math.max(0, Math.min(links.length - 1, at + (e.key === "ArrowDown" ? 1 : -1)))]?.focus();
  };

  const isCurrentLink = (href: string) => !!cur?.href && cur.href === href;

  return (
    <header
      className={s.header}
      data-tone={tone}
      data-scrolled={scrolled || undefined}
      data-hidden={(hidden && open < 0 && !sheet) || undefined}
      data-open={open >= 0 || undefined}
      data-site={site || undefined}
    >
      <a href="#main" className={s.skip}>
        Skip to content
      </a>
      <nav ref={navRef} className={s.bar} aria-label="Primary" onPointerLeave={(e) => e.pointerType === "mouse" && open >= 0 && scheduleClose()} onPointerEnter={() => clearTimeout(closeTimer.current)} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && open >= 0 && setOpen(-1)}>
        <Link href="/" className={s.wordmark} aria-current={isHome ? "page" : undefined}>
          {brand.name}
        </Link>

        <ul className={s.items} role="list">
          {NAV.map((sec, i) => {
            const isOpen = open === i;
            const isCurrent = cur?.section === sec.id;
            return (
              <li key={sec.id} className={s.item}>
                <button
                  ref={(el) => {
                    triggers.current[i] = el;
                  }}
                  type="button"
                  className={s.trigger}
                  aria-expanded={isOpen}
                  aria-controls={`${uid}-panel-${i}`}
                  data-current={isCurrent || undefined}
                  onClick={() => (isOpen ? setOpen(-1) : openAt(i, "click"))}
                  onPointerEnter={(e) => e.pointerType === "mouse" && openAt(i, "hover")}
                  onKeyDown={(e) => onTriggerKey(e, i)}
                >
                  {sec.label}
                  <svg width="9" height="9" viewBox="0 0 10 10" aria-hidden="true" className={s.chev}>
                    <path d="m2.2 3.8 2.8 2.8 2.8-2.8" fill="none" stroke="currentColor" strokeWidth="1.4" />
                  </svg>
                </button>
                <div id={`${uid}-panel-${i}`} className={s.panel} hidden={!isOpen} onKeyDown={(e) => onPanelKey(e, i)}>
                  <div className={s.panelInner} style={{ "--cols": sec.groups.length } as CSSProperties}>
                    <div className={s.statement}>
                      <p className={s.statementLabel}>{sec.label}</p>
                      <p className={s.statementText}>{sec.statement}</p>
                      <Link href={sec.href} className={s.statementLink} onClick={() => setOpen(-1)}>
                        {sec.id === "capabilities" ? "All services" : sec.id === "company" ? "About us" : `All ${sec.label.toLowerCase()}`} <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                    <div className={s.groups}>
                      {sec.groups.map((g, gi) => (
                        <div key={g.title} className={s.group} onPointerEnter={() => setFocus((f) => (f.group === gi ? f : { group: gi, link: -1 }))}>
                          {g.href ? (
                            <Link href={g.href} className={s.groupTitle} onFocus={() => setFocus({ group: gi, link: -1 })} onClick={() => setOpen(-1)}>
                              {g.title}
                            </Link>
                          ) : (
                            <p className={s.groupTitle}>{g.title}</p>
                          )}
                          <ul role="list" data-dense={g.links.length > 6 || undefined}>
                            {g.links.map((l, li) => (
                              <li key={l.href + l.label}>
                                <Link
                                  href={l.href}
                                  className={s.link}
                                  aria-current={isCurrentLink(l.href) ? "page" : undefined}
                                  onPointerEnter={() => setFocus({ group: gi, link: li })}
                                  onFocus={() => setFocus({ group: gi, link: li })}
                                  onClick={() => setOpen(-1)}
                                >
                                  <span className={s.linkLabel}>{l.label}</span>
                                  {l.note && <span className={s.linkNote}>{l.note}</span>}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                    <Preview section={sec} focus={focus} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div className={s.utils}>
          {site && (
            <button type="button" className={s.search} onClick={openSiteSearch} aria-label="Search the site" aria-keyshortcuts="Meta+K Control+K" title="Search (⌘K)">
              <SearchIcon />
            </button>
          )}
          <Link href={UTILITIES.intelligence.href} className={s.intel} aria-haspopup={site ? "dialog" : undefined} onClick={(e) => onIntelligence(e)}>
            <span className={s.orb} aria-hidden="true" />
            {UTILITIES.intelligence.label}
          </Link>
          <Link href={UTILITIES.signIn.href} className={s.signin}>
            {UTILITIES.signIn.label}
          </Link>
          <Link href={UTILITIES.start.href} className={s.start}>
            {UTILITIES.start.label}
          </Link>
        </div>

        {site && (
          <button type="button" className={s.searchPhone} onClick={openSiteSearch} aria-label="Search the site">
            <SearchIcon />
          </button>
        )}
        <button ref={menuBtn} type="button" className={s.menuBtn} aria-expanded={sheet} aria-controls={`${uid}-sheet`} onClick={() => setSheet(true)}>
          <span>Menu</span>
          <i aria-hidden="true" />
        </button>
      </nav>
      <div className={s.scrim} aria-hidden="true" data-on={open >= 0 || undefined} onClick={() => setOpen(-1)} />

      <div id={`${uid}-sheet`} ref={sheetRef} className={s.sheet} hidden={!sheet} role="dialog" aria-modal="true" aria-label="Menu" data-lenis-prevent="">
        <div className={s.sheetTop}>
          <Link href="/" className={s.wordmark} onClick={() => setSheet(false)}>
            {brand.name}
          </Link>
          {/* Search stays reachable with the sheet open, where it sat on the
              bar. Focus moves to Menu first, so the palette returns it there. */}
          {site && (
            <button
              type="button"
              className={s.searchSheet}
              aria-label="Search the site"
              onClick={() => {
                setSheet(false);
                menuBtn.current?.focus();
                openSiteSearch();
              }}
            >
              <SearchIcon />
            </button>
          )}
          <button
            type="button"
            className={s.closeBtn}
            onClick={() => {
              setSheet(false);
              menuBtn.current?.focus();
            }}
          >
            Close
          </button>
        </div>
        <div className={s.sheetBody}>
          <ul role="list" className={s.acc}>
            {NAV.map((sec, i) => {
              const on = sheetSection === i;
              return (
                <li key={sec.id} data-on={on || undefined}>
                  <button type="button" className={s.accBtn} aria-expanded={on} aria-controls={`${uid}-acc-${i}`} onClick={() => setSheetSection(on ? -1 : i)}>
                    <span>{sec.label}</span>
                    <i aria-hidden="true" />
                  </button>
                  <div id={`${uid}-acc-${i}`} className={s.accBody} hidden={!on}>
                    <p className={s.accStatement}>{sec.statement}</p>
                    {sec.groups.map((g) => (
                      <div key={g.title} className={s.accGroup}>
                        {g.href ? (
                          <Link href={g.href} className={s.accGroupTitle} onClick={() => setSheet(false)}>
                            {g.title} <span aria-hidden="true">→</span>
                          </Link>
                        ) : (
                          <p className={s.accGroupTitle}>{g.title}</p>
                        )}
                        <ul role="list">
                          {g.links.map((l) => (
                            <li key={l.href + l.label}>
                              <Link href={l.href} onClick={() => setSheet(false)} aria-current={isCurrentLink(l.href) ? "page" : undefined}>
                                {l.label}
                                {sec.id === "work" && l.note && <small>{l.note}</small>}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>
          <section className={s.rail} aria-label="Our own products">
            <p className={s.railHead}>
              <span>Our own products</span>
              <Link href="/work" onClick={() => setSheet(false)}>
                All work <span aria-hidden="true">→</span>
              </Link>
            </p>
            <ul role="list">
              {LAUNCHES.map((p) => (
                <li key={p.slug}>
                  <Link href={`/work/${p.slug}`} onClick={() => setSheet(false)}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- small lazy thumbnails inside the menu dialog */}
                    <img src={p.image} alt="" loading="lazy" decoding="async" />
                    <b>{p.title}</b>
                    <small>{p.status}</small>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <div className={s.dock}>
          <div className={s.dockRow}>
            <Link
              href={UTILITIES.intelligence.href}
              className={s.dockIntel}
              aria-haspopup={site ? "dialog" : undefined}
              onClick={(e) => {
                onIntelligence(e, true);
                setSheet(false);
              }}
            >
              <span className={s.orb} aria-hidden="true" />
              Ask Intelligence
            </Link>
            <Link href={UTILITIES.signIn.href} className={s.dockSign} onClick={() => setSheet(false)}>
              {UTILITIES.signIn.label}
            </Link>
          </div>
          <Link href={UTILITIES.start.href} className={s.dockStart} onClick={() => setSheet(false)}>
            {UTILITIES.start.label}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
