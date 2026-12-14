"use client";
/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Site header: the lettered wordmark, four sections, and a menu button on
 * small screens. The current section is marked with the survey red pointer
 * and aria-current. The phone menu closes on Escape (focus returns to the
 * button) and when focus moves out of the header. */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV } from "../nav";
import { sitePath, to } from "../paths";
import { Mark, Wordmark } from "./Wordmark";
import s from "../site.module.css";


export function Header() {
  const path = sitePath(usePathname() ?? "/") ?? "/";
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <header
      className={s.header}
      data-open={open || undefined}
      onBlur={(e) => {
        // The open menu covers the page below it, so close it when focus moves
        // on past it; nothing focused is ever hidden behind the panel.
        const next = e.relatedTarget as Node | null;
        if (open && next && !e.currentTarget.contains(next)) setOpen(false);
      }}
    >
      <Link href={to("/")} className={s.brand} aria-label="Fenwright, home" onClick={() => setOpen(false)}>
        <Mark size={30} className={s.brandMark} />
        <Wordmark height={15} className={s.brandWord} />
      </Link>
      <button ref={button} type="button" className={s.menuButton} aria-expanded={open} aria-controls="fw-nav" onClick={() => setOpen((v) => !v)}>
        {open ? "Close" : "Menu"}
      </button>
      <nav id="fw-nav" aria-label="Main" className={s.nav}>
        <ul>
          {NAV.map((n) => {
            const current = path === n.href || path.startsWith(`${n.href}/`);
            return (
              <li key={n.href}>
                <Link href={to(n.href)} aria-current={current ? "page" : undefined} onClick={() => setOpen(false)}>
                  {n.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
