"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Wordmark } from "@/components/brand/BrandMark";
import { Button } from "@/components/ui/Button";
import { mobileExtraNav, primaryCta, primaryNav, servicesMenu, signInLink } from "@/config/navigation";
import { brand } from "@/config/brand";
import { getLenis } from "@/components/system/SmoothScroll";
import { openSearch } from "@/components/search/CommandPalette";
import { useAppleKeys } from "@/components/search/shortcut";
import { openConsultant } from "@/components/consultant/ConsultantHost";
import { MenuPeek } from "./MenuPeek";
import styles from "./SiteHeader.module.css";

function PersonIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="5.5" r="2.75" stroke="currentColor" strokeWidth="1.4" />
      <path d="M2.75 13.5c.9-2.3 2.9-3.5 5.25-3.5s4.35 1.2 5.25 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  // The services flyout is CSS hover/focus driven; after a choice, or Escape,
  // it stays shut until the pointer or the focus comes back to it, so it never
  // lingers over the page it just opened.
  const [megaOff, setMegaOff] = useState(false);
  // The two facts the CSS reads, kept here so the link can say whether its
  // panel is open.
  const [megaAt, setMegaAt] = useState({ pointer: false, focus: false });
  const megaOpen = (megaAt.pointer || megaAt.focus) && !megaOff;
  // The photograph beside the names: of the one pointed at last, first of the page on screen. Nothing is fetched before the panel is wanted.
  const [peek, setPeek] = useState<string>();
  const windowLeft = useRef(false);
  const [hl, setHl] = useState<{ x: number; w: number; on: boolean }>({ x: 0, w: 0, on: false });
  const appleKeys = useAppleKeys();
  const headerRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const megaRef = useRef<HTMLLIElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Material elevates after the first scroll; bar yields on scroll-down and
  // returns on scroll-up so it never competes with content. Where it would
  // land on a control of the page (a switch at the top of an instrument that
  // fills the screen), it waits until the reader really goes back up.
  useEffect(() => {
    let last = window.scrollY;
    let up = 0;
    let raf = 0;
    const inUse = () =>
      [0.3, 0.4, 0.5, 0.6, 0.7].some((x) =>
        [28, 58].some((y) =>
          document
            .elementFromPoint(window.innerWidth * x, y)
            ?.closest("main :is(button, input, select, label, [role=tab], [role=radio], [role=slider])"),
        ),
      );
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        setScrolled(y > 16);
        const delta = y - last;
        if (Math.abs(delta) > 6) {
          up = delta < 0 ? up - delta : 0;
          if (delta > 0 || y <= 480) setHidden(delta > 0 && y > 480);
          else if (up > 260 || !inUse()) setHidden(false);
          last = y;
        }
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const close = useCallback(() => setOpen(false), []);

  // A new page puts both menus away. Only a new one: on arrival there is
  // nothing to close, and a menu opened that early used to shut again.
  const lastPath = useRef(pathname);
  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    close();
    setMegaOff(true);
  }, [pathname, close]);

  // Once the pointer moves anywhere outside the flyout, it may open again.
  useEffect(() => {
    if (!megaOff) return;
    // Real movement only: hiding the panel makes the browser re-hit-test
    // under a still pointer, which must not count as leaving. And not while
    // the link still has the focus (it was clicked, or Escape returned to it):
    // the panel would open by itself over the page.
    const onMove = (e: PointerEvent) => {
      if (!e.movementX && !e.movementY) return;
      const item = megaRef.current;
      if (!item?.contains(e.target as Node) && !item?.contains(document.activeElement)) setMegaOff(false);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [megaOff]);

  // Escape shuts the flyout. From inside it, focus returns to Services, and
  // the next Tab moves on to the next link instead of through the panel.
  useEffect(() => {
    if (!megaOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMegaOff(true);
      if (megaRef.current?.contains(document.activeElement)) megaRef.current.querySelector("a")?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [megaOpen]);

  // Menu: lock scroll, keep the page behind out of reach, close on Escape.
  useEffect(() => {
    const lenis = getLenis();
    if (!open) {
      lenis?.start();
      document.documentElement.style.removeProperty("overflow");
      return;
    }
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    // The bar stays in use above the menu, so the two make one round of stops:
    // logo, search, Close, then the menu from top to bottom.
    const parts = [headerRef.current, menuRef.current];
    const stops = () =>
      parts
        .flatMap((el) => Array.from(el?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []))
        .filter((el) => el.getClientRects().length > 0);
    const behind = Array.from(headerRef.current?.parentElement?.children ?? []).filter(
      (el): el is HTMLElement => el instanceof HTMLElement && el.matches("main, footer, .skip-link"),
    );
    behind.forEach((el) => (el.inert = true));
    menuRef.current?.querySelector<HTMLElement>("a[href]")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
      if (e.key === "Tab") {
        const items = stops();
        const at = items.indexOf(document.activeElement as HTMLElement);
        const past = e.shiftKey ? at <= 0 : at === items.length - 1;
        if (!past) return;
        e.preventDefault();
        items[e.shiftKey ? items.length - 1 : 0]?.focus();
      }
    };
    // A link to the page already on screen brings no new page to close the menu.
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element).closest?.("a")?.pathname === window.location.pathname) close();
    };
    // A tablet turned on its side gets the wide bar, which has no menu.
    const wide = window.matchMedia("(min-width: 67.5625em)");
    window.addEventListener("keydown", onKey);
    window.addEventListener("click", onClick);
    wide.addEventListener("change", close);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", onClick);
      wide.removeEventListener("change", close);
      behind.forEach((el) => (el.inert = false));
      document.documentElement.style.removeProperty("overflow");
      lenis?.start();
    };
  }, [open, close]);

  const moveHighlight = (el: HTMLElement) => {
    const list = listRef.current;
    if (!list) return;
    const a = el.getBoundingClientRect();
    const b = list.getBoundingClientRect();
    setHl({ x: a.left - b.left, w: a.width, on: true });
  };

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  const first = () => {
    const item = megaRef.current;
    const bar = item?.closest(`.${styles.bar}`)?.getBoundingClientRect();
    const list = listRef.current?.getBoundingClientRect();
    if (item && bar && list) {
      item.style.setProperty("--mega-x", `${bar.left - list.left}px`);
      item.style.setProperty("--mega-w", `${bar.width}px`);
      item.style.setProperty("--mega-shift", "0px");
    }
    setPeek((p) => p ?? (servicesMenu.flatMap((g) => g.items).find((x) => isActive(x.href)) ?? servicesMenu[0].items[0]).still);
  };

  const flyout = {
    ref: megaRef,
    "data-off": megaOff || undefined,
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType === "touch") return;
      setMegaAt((v) => ({ ...v, pointer: true }));
      setMegaOff(false);
      first();
    },
    onPointerLeave: () => setMegaAt((v) => ({ ...v, pointer: false })),
    onFocus: (e: React.FocusEvent<HTMLLIElement>) => {
      // Coming back to this window is not arriving at the link.
      const back = windowLeft.current;
      windowLeft.current = false;
      if (back || e.currentTarget.contains(e.relatedTarget as Node)) return;
      setMegaAt((v) => ({ ...v, focus: true }));
      setMegaOff(false);
      first();
    },
    onBlur: (e: React.FocusEvent<HTMLLIElement>) => {
      windowLeft.current = e.target === document.activeElement;
      if (windowLeft.current || e.currentTarget.contains(e.relatedTarget as Node)) return;
      setMegaAt((v) => ({ ...v, focus: false }));
      setMegaOff(false);
    },
    onClick: (e: React.MouseEvent) => {
      const link = (e.target as HTMLElement).closest("a");
      if (!link) return;
      setMegaOff(true);
      // A link in the panel loses the focus as the panel goes.
      if (link.closest("#services-menu")) setMegaAt((v) => ({ ...v, focus: false }));
    },
  };

  return (
    <>
      <header
        ref={headerRef}
        className={styles.header}
        data-scrolled={scrolled || undefined}
        data-hidden={(hidden && !open) || undefined}
        data-open={open || undefined}
        // Focus is never on something out of sight: a Tab into the hidden bar brings it back.
        onFocus={() => setHidden(false)}
      >
        <div className={styles.bar}>
          <span className={styles.material} aria-hidden="true" />
          <Link href="/" className={styles.brand} aria-label={`${brand.name} — home`}>
            <Wordmark animate />
          </Link>

          <nav aria-label="Primary" className={styles.nav}>
            <ul
              ref={listRef}
              role="list"
              className={styles.links}
              onPointerLeave={() => setHl((h) => ({ ...h, on: false }))}
              style={{ "--hl-x": `${hl.x}px`, "--hl-w": `${hl.w}px` } as CSSProperties}
            >
              <li className={styles.highlight} data-on={hl.on || undefined} aria-hidden="true" role="presentation" />
              {primaryNav.map((item) => (
                <li
                  key={item.href}
                  className={item.href === "/services" ? styles.hasMenu : undefined}
                  {...(item.href === "/services" ? flyout : {})}
                >
                  <Link
                    href={item.href}
                    className={styles.link}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    {...(item.href === "/services" ? { "aria-expanded": megaOpen, "aria-controls": "services-menu" } : {})}
                    onPointerEnter={(e) => moveHighlight(e.currentTarget)}
                    onFocus={(e) => moveHighlight(e.currentTarget)}
                    onBlur={() => setHl((h) => ({ ...h, on: false }))}
                  >
                    {item.label}
                    {item.href === "/services" && (
                      <svg className={styles.chev} width="9" height="9" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                        <path d="m2.5 4 2.5 2.5L7.5 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </Link>
                  {item.href === "/services" && (
                    <div id="services-menu" className={styles.mega}>
                      <div className={styles.megaInner}>
                        {servicesMenu.map((g) => (
                          <div key={g.title} className={styles.megaCol} data-group={g.title}>
                            <Link href={g.href} className={styles.megaTitle}>
                              {g.title}
                              <span aria-hidden="true"> →</span>
                            </Link>
                            <ul role="list">
                              {g.items.map((x) => (
                                <li key={x.href}>
                                  <Link
                                    href={x.href}
                                    className={styles.megaLink}
                                    aria-current={pathname === x.href ? "page" : undefined}
                                    onPointerEnter={() => setPeek(x.still)}
                                    onFocus={() => setPeek(x.still)}
                                  >
                                    {x.label}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                      <Link href="/services" className={styles.megaFoot}>
                        All services
                        <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                          <path d="M2 6h8M6.5 2.5 10 6 6.5 9.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </Link>
                      {peek && <MenuPeek still={peek} />}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.search}
              onClick={openSearch}
              aria-label="Search the site"
              aria-keyshortcuts="Meta+K Control+K"
            >
              <svg width="15" height="15" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.6" />
                <path d="m12.2 12.2 3.6 3.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <span className={styles.searchLabel} aria-hidden="true">
                Search
              </span>
              <kbd className={styles.searchKey} data-ctrl={!appleKeys || undefined} aria-hidden="true">
                ⌘K
              </kbd>
            </button>
            <button type="button" className={styles.ask} onClick={() => openConsultant()} aria-haspopup="dialog">
              Ask
            </button>
            <Link href={signInLink.href} className={styles.signIn} aria-current={isActive(signInLink.href) ? "page" : undefined}>
              <PersonIcon />
              <span className={styles.signInLabel}>{signInLink.label}</span>
            </Link>
            <Button href={primaryCta.href} size="md" arrow magnetic className={styles.cta}>
              {primaryCta.label}
            </Button>
            <button
              ref={toggleRef}
              type="button"
              className={styles.toggle}
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => setOpen((o) => !o)}
            >
              <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
              <span className={styles.toggleLabel} aria-hidden="true">
                {open ? "Close" : "Menu"}
              </span>
              <span className={styles.toggleIcon} aria-hidden="true">
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div
        id="site-menu"
        ref={menuRef}
        className={styles.menu}
        data-open={open || undefined}
        aria-hidden={!open}
        inert={!open}
        role="dialog"
        aria-label="Site menu"
      >
        <div className={styles.menuLight} aria-hidden="true" />
        <nav aria-label="Mobile" className={styles.menuInner}>
          <div className={styles.menuScroll} data-lenis-prevent="">
            <ul role="list" className={styles.menuList}>
              {[...primaryNav, ...mobileExtraNav].map((item, i) => (
                <li key={item.href} style={{ "--i": i } as CSSProperties}>
                  <Link href={item.href} className={styles.menuLink} aria-current={isActive(item.href) ? "page" : undefined}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            {brand.email && (
              <a href={`mailto:${brand.email}`} className={styles.menuEmail}>
                {brand.email}
              </a>
            )}
          </div>
          <div className={styles.menuFoot} style={{ "--i": primaryNav.length + mobileExtraNav.length } as CSSProperties}>
            <Button href={primaryCta.href} size="lg" arrow className={styles.menuCta}>
              {primaryCta.label}
            </Button>
            <button
              type="button"
              className={styles.menuPill}
              aria-haspopup="dialog"
              onClick={() => {
                setOpen(false);
                // The panel gives focus back to whatever opened it, and this
                // button is about to leave with the menu.
                toggleRef.current?.focus();
                openConsultant();
              }}
            >
              Ask Intelligence
            </button>
            <Link href={signInLink.href} className={styles.menuPill} aria-current={isActive(signInLink.href) ? "page" : undefined}>
              <PersonIcon />
              {signInLink.label}
            </Link>
          </div>
        </nav>
      </div>
    </>
  );
}
