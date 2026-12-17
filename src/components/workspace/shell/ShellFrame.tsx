"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { BrandMark } from "@/components/brand/BrandMark";
import { Icon } from "@/components/portal/ui/Icon";
import { Menu } from "@/components/portal/ui/Menu";
import { Dialog } from "@/components/portal/ui/Dialog";
import { signOut } from "@/app/workspace/auth-actions";
import type { NavGroup, NavItem, QuickItem } from "./nav";
import { SUBPAGE_LABEL } from "./nav";
import { Palette } from "./Palette";
import { Bell } from "./Bell";
import { Shortcuts } from "./Shortcuts";
import s from "../shell.module.css";

type User = { name: string; role: string; email: string };

const COOKIE = "asx_nav";

/** Is this nav item the current page? Clients (companies?status=client) and Companies share a path. */
export function isActive(item: NavItem, path: string, params: URLSearchParams | null, all: NavItem[]) {
  const base = item.href.split("?")[0];
  if (item.exact) return path === base;
  const on = path === base || path.startsWith(`${base}/`);
  if (!on) return false;
  if (item.query) return params?.get(item.query[0]) === item.query[1] && path === base;
  // A sibling with a query match takes precedence on the list page.
  const sibling = all.find((i) => i !== item && i.query && i.href.split("?")[0] === base);
  if (sibling && path === base && params?.get(sibling.query![0]) === sibling.query![1]) return false;
  return true;
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

const typing = (t: EventTarget | null) => {
  const el = t as HTMLElement | null;
  if (!el) return false;
  return el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName);
};

export function ShellFrame({
  nav,
  mobile,
  quick,
  user,
  org,
  unread,
  initialCollapsed,
  children,
}: {
  nav: NavGroup[];
  mobile: NavItem[];
  quick: QuickItem[];
  user: User;
  org: string;
  unread: number;
  initialCollapsed: boolean;
  children: ReactNode;
}) {
  const path = usePathname();
  const params = useSearchParams();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  const [palette, setPalette] = useState(false);
  const [help, setHelp] = useState(false);
  const [more, setMore] = useState(false);
  const [count, setCount] = useState(unread);
  const flat = useMemo(() => nav.flatMap((g) => g.items), [nav]);
  const gPending = useRef<number | null>(null);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((c) => {
      const next = !c;
      try {
        document.cookie = `${COOKIE}=${next ? "collapsed" : "open"}; path=/workspace; max-age=31536000; samesite=lax`;
      } catch {
        // Cookie writes can be blocked; the state still applies to this visit.
      }
      return next;
    });
  }, []);

  // Close the phone sheet on navigation.
  useEffect(() => setMore(false), [path]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((p) => !p);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey || typing(e.target) || e.defaultPrevented) return;
      if (document.querySelector("dialog[open]")) return;
      if (gPending.current) {
        window.clearTimeout(gPending.current);
        gPending.current = null;
        const item = flat.find((i) => i.key === e.key.toLowerCase());
        if (item) {
          e.preventDefault();
          router.push(item.href);
        }
        return;
      }
      if (e.key === "/") {
        e.preventDefault();
        setPalette(true);
      } else if (e.key === "?") {
        e.preventDefault();
        setHelp(true);
      } else if (e.key === "[") {
        e.preventDefault();
        toggleCollapsed();
      } else if (e.key === "g") {
        gPending.current = window.setTimeout(() => (gPending.current = null), 1200);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flat, router, toggleCollapsed]);

  // Breadcrumbs from the navigation: group / section / record / sub-page.
  const crumbs = useMemo<{ label: string; href?: string }[]>(() => {
    const current = flat.filter((i) => isActive(i, path, params, flat)).sort((a, b) => b.href.length - a.href.length)[0];
    if (!current) {
      const seg = path.split("/").filter(Boolean).slice(1);
      return [{ label: "Workspace", href: "/workspace" }, ...seg.map((x) => ({ label: SUBPAGE_LABEL[x] ?? x.replace(/[-_]/g, " ").replace(/^\w/, (c) => c.toUpperCase()) }))];
    }
    const group = nav.find((g) => g.items.includes(current))!.group;
    const base = current.href.split("?")[0];
    const rest = path.slice(base.length).split("/").filter(Boolean);
    const out: { label: string; href?: string }[] = [{ label: group }, { label: current.label, href: rest.length ? current.href : undefined }];
    if (rest.length) out.push({ label: "Record", href: rest.length > 1 ? `${base}/${rest[0]}` : undefined });
    for (const r of rest.slice(1)) if (SUBPAGE_LABEL[r]) out.push({ label: SUBPAGE_LABEL[r] });
    return out;
  }, [flat, nav, path, params]);

  const navList = (compact: boolean, onPick?: () => void) => (
    <nav className={s.nav} aria-label="Workspace sections">
      {nav.map((g) => (
        <div key={g.group} className={s.group}>
          <p className={s.groupLabel} aria-hidden={compact || undefined}>
            {g.group}
          </p>
          <ul role="list" aria-label={g.group}>
            {g.items.map((i) => {
              const active = isActive(i, path, params, flat);
              const badge = i.badge === "notifications" && count > 0 ? count : 0;
              return (
                <li key={i.href}>
                  <Link href={i.href} className={s.link} aria-current={active ? "page" : undefined} title={compact ? i.label : undefined} onClick={onPick}>
                    <Icon name={i.icon} size={16} />
                    <span className={s.linkLabel}>{i.label}</span>
                    {badge > 0 && (
                      <b className={s.badge}>
                        {badge > 99 ? "99+" : badge}
                        <span className="sr-only"> unread</span>
                      </b>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const userMenu = (
    <Menu
      label="Account menu"
      triggerClassName={s.avatarBtn}
      trigger={
        <span className={s.avatar} aria-hidden="true">
          {initials(user.name)}
        </span>
      }
      width={260}
    >
      {() => (
        <div className={s.menuBody}>
          <div className={s.menuUser}>
            <b>{user.name}</b>
            <small>
              {user.role} · {org}
            </small>
            {user.email && <small>{user.email}</small>}
          </div>
          <Link href="/workspace/account/security" className={s.menuItem}>
            <Icon name="lock" size={15} /> Account security
          </Link>
          <Link href="/workspace/notifications#preferences" className={s.menuItem}>
            <Icon name="bell" size={15} /> Notification preferences
          </Link>
          <button type="button" className={s.menuItem} onClick={() => setHelp(true)}>
            <Icon name="help" size={15} /> Keyboard shortcuts <kbd className={s.kbd}>?</kbd>
          </button>
          <form action={signOut} className={s.menuSep}>
            <button type="submit" className={s.menuItem}>
              <Icon name="logout" size={15} /> Sign out
            </button>
          </form>
        </div>
      )}
    </Menu>
  );

  const quickMenu = quick.length ? (
    <Menu
      label="Create new"
      triggerClassName={s.newBtn}
      trigger={
        <>
          <Icon name="plus" size={15} />
          <span className={s.newLabel}>New</span>
        </>
      }
      width={280}
    >
      {() => (
        <div className={s.menuBody}>
          <p className={s.menuHead}>Create</p>
          {quick.map((q) => (
            <Link key={q.label} href={q.href} className={s.menuItem}>
              <Icon name={q.icon} size={15} />
              <span className={s.menuText}>
                {q.label}
                <small>{q.hint}</small>
              </span>
            </Link>
          ))}
        </div>
      )}
    </Menu>
  ) : null;

  return (
    <div className={s.shell} data-collapsed={collapsed ? "" : undefined}>
      <a href="#main" className={s.skip}>
        Skip to content
      </a>

      <aside className={s.side} aria-label="Workspace">
        <div className={s.sideHead}>
          <Link href="/workspace" className={s.brand} aria-label={`${org} workspace home`}>
            <BrandMark size={22} className={s.mark} />
            <span className={s.brandText}>
              {org}
              <small>Workspace</small>
            </span>
          </Link>
        </div>
        <button type="button" className={s.searchBtn} onClick={() => setPalette(true)} title={collapsed ? "Search (⌘K)" : undefined}>
          <Icon name="search" size={15} />
          <span className={s.searchLabel}>Search or jump to…</span>
          <kbd className={s.kbd} aria-hidden="true">
            ⌘K
          </kbd>
        </button>
        {navList(collapsed)}
        <div className={s.sideFoot}>
          <button type="button" className={s.collapseBtn} onClick={toggleCollapsed} aria-pressed={collapsed} title="Toggle sidebar ([)">
            <Icon name={collapsed ? "chevronRight" : "chevronLeft"} size={15} />
            <span className={s.linkLabel}>{collapsed ? "Expand sidebar" : "Collapse sidebar"}</span>
          </button>
        </div>
      </aside>

      <div className={s.frame}>
        <header className={s.top}>
          <Link href="/workspace" className={s.topBrand} aria-label={`${org} workspace home`}>
            <BrandMark size={22} className={s.topMark} />
          </Link>
          <nav aria-label="Breadcrumb" className={s.crumbs}>
            <ol role="list">
              {crumbs.map((c, i) => (
                <li key={i} data-last={i === crumbs.length - 1 ? "" : undefined}>
                  {c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current={i === crumbs.length - 1 ? "page" : undefined}>{c.label}</span>}
                </li>
              ))}
            </ol>
          </nav>
          <div className={s.topActions}>
            <button type="button" className={s.iconBtn} data-phone="" onClick={() => setPalette(true)} aria-label="Search">
              <Icon name="search" size={17} />
            </button>
            <div className={s.desktopOnly}>{quickMenu}</div>
            <Bell initialUnread={unread} onCount={setCount} />
            <div className={s.desktopOnly}>{userMenu}</div>
          </div>
        </header>
        <main id="main" className={s.main} tabIndex={-1}>
          {children}
        </main>
      </div>

      {/* Phones: four primary destinations and a sheet with everything else. */}
      <nav className={s.bottom} aria-label="Quick navigation">
        <ul role="list">
          {mobile.map((i) => (
            <li key={i.href}>
              <Link href={i.href} aria-current={isActive(i, path, params, flat) ? "page" : undefined}>
                <Icon name={i.icon} size={19} />
                <span>{i.label === "Command center" ? "Command" : i.label}</span>
              </Link>
            </li>
          ))}
          <li>
            <button type="button" onClick={() => setMore(true)} aria-haspopup="dialog" aria-expanded={more}>
              <Icon name="more" size={19} />
              <span>More</span>
              {count > 0 && (
                <b className={s.dotBadge}>
                  <span className="sr-only">, {count} unread notifications</span>
                </b>
              )}
            </button>
          </li>
        </ul>
      </nav>
      <Dialog open={more} onClose={() => setMore(false)} label="All workspace sections">
        <div className={s.sheet}>
          <div className={s.sheetUser}>
            <span className={s.avatar} aria-hidden="true">
              {initials(user.name)}
            </span>
            <span>
              <b>{user.name}</b>
              <small>
                {user.role} · {org}
              </small>
            </span>
          </div>
          {navList(false, () => setMore(false))}
          {quick.length > 0 && (
            <div className={s.group}>
              <p className={s.groupLabel}>Create</p>
              <ul role="list" aria-label="Create">
                {quick.map((q) => (
                  <li key={q.label}>
                    <Link href={q.href} className={s.link} onClick={() => setMore(false)}>
                      <Icon name={q.icon} size={16} />
                      <span className={s.linkLabel}>
                        {q.label} <small className={s.linkHint}>{q.hint}</small>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <form action={signOut} className={s.sheetFoot}>
            <button type="submit" className={s.link}>
              <Icon name="logout" size={16} />
              <span className={s.linkLabel}>Sign out</span>
            </button>
          </form>
        </div>
      </Dialog>

      <Palette open={palette} onClose={() => setPalette(false)} nav={flat} onToggleSidebar={toggleCollapsed} onHelp={() => setHelp(true)} />
      <Shortcuts open={help} onClose={() => setHelp(false)} nav={flat} />
    </div>
  );
}
