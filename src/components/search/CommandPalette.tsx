"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { prepare, search, type Hit } from "./match";
import { useAppleKeys } from "./shortcut";
import s from "./palette.module.css";

export const OPEN_SEARCH = "open-search";

const SUGGESTED = ["/research", "/locations", "/services/seo", "/services/paid-media", "/industries/law-firms", "/start"];

/**
 * Site search as a command palette: ⌘K / Ctrl K (or the header button),
 * type, arrow through, Enter. Liquid glass over a dimmed page; the active
 * row is a lens that flows between results. On a phone it sits at the top
 * and fits the space above the keyboard.
 *
 * A form marked `data-site-search` anywhere on a page opens it too, with the
 * words already typed (see the missing page).
 */
export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [index, setIndex] = useState<ReturnType<typeof prepare> | null>(null);
  const [active, setActive] = useState(0);
  const appleKeys = useAppleKeys();
  const phone = useMediaQuery("(max-width: 599px)", false);
  const input = useRef<HTMLInputElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const router = useRouter();
  const id = useId();

  const ask = useCallback((words: string) => {
    setQ(words);
    setActive(0);
  }, []);
  const show = useCallback(() => {
    returnTo.current = document.activeElement as HTMLElement | null;
    setOpen(true);
  }, []);
  const hide = useCallback(() => {
    setOpen(false);
    ask("");
    returnTo.current?.focus?.();
  }, [ask]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) hide();
        else show();
      }
    };
    const onOpen = (e: Event) => {
      const q = (e as CustomEvent<{ q?: string }>).detail?.q;
      if (q) ask(q);
      show();
    };
    const onSubmit = (e: SubmitEvent) => {
      const form = e.target as HTMLFormElement;
      if (!form.hasAttribute("data-site-search")) return;
      e.preventDefault();
      ask(String(new FormData(form).get("q") ?? "").trim());
      show();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_SEARCH, onOpen);
    document.addEventListener("submit", onSubmit);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_SEARCH, onOpen);
      document.removeEventListener("submit", onSubmit);
    };
  }, [open, ask, show, hide]);

  useEffect(() => {
    if (!open || index) return;
    fetch("/search-index.json")
      .then((r) => r.json())
      .then((hits: Hit[]) => setIndex(prepare(hits)))
      .catch(() => setIndex([]));
  }, [open, index]);

  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => input.current?.focus());
    const root = document.documentElement;
    // The phone menu may be open underneath and hold the scroll itself.
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    const view = window.visualViewport;
    const fit = () => {
      scrim.current?.style.setProperty("--view-h", `${view!.height}px`);
      scrim.current?.style.setProperty("--view-top", `${view!.offsetTop}px`);
    };
    if (view) {
      fit();
      view.addEventListener("resize", fit);
      view.addEventListener("scroll", fit);
    }
    return () => {
      root.style.overflow = before;
      view?.removeEventListener("resize", fit);
      view?.removeEventListener("scroll", fit);
    };
  }, [open]);

  const { hits: results, close: nearly } = useMemo(() => {
    if (!index) return { hits: [], close: false };
    if (q.trim()) return search(index, q);
    return { hits: SUGGESTED.flatMap((p) => index.find((x) => x.hit.p === p)?.hit ?? []), close: false };
  }, [index, q]);

  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const go = (h: Hit | undefined) => {
    if (!h) return;
    hide();
    router.push(h.p);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(results[active]);
    }
  };
  // Escape and Tab belong to the palette while it is open, and go no further:
  // an open phone menu underneath listens for both. Focus has two stops, the
  // field and Close.
  const onPanelKey = (e: React.KeyboardEvent) => {
    if (e.key !== "Escape" && e.key !== "Tab") return;
    e.preventDefault();
    e.stopPropagation();
    if (e.key === "Escape") hide();
    else (document.activeElement === input.current ? close : input).current?.focus();
  };

  return (
    <MotionConfig reducedMotion="user">
    <AnimatePresence>
      {open && (
        <motion.div ref={scrim} className={s.scrim} data-lenis-prevent="" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} onMouseDown={(e) => e.target === e.currentTarget && hide()}>
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search the site"
            className={`glass ${s.panel}`}
            data-level="3"
            data-liquid="deep"
            onKeyDown={onPanelKey}
            initial={{ opacity: 0, y: -14, scale: 0.97, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -8, scale: 0.98, filter: "blur(6px)" }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
          >
            <div className={s.field}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.5" />
                <path d="m12.2 12.2 3.6 3.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <input
                ref={input}
                role="combobox"
                aria-expanded="true"
                aria-controls={`${id}-list`}
                aria-activedescendant={results[active] ? `${id}-${active}` : undefined}
                aria-autocomplete="list"
                aria-label="Search pages, reports, markets and services"
                placeholder={phone ? "Search the site" : "Search services, markets, research…"}
                value={q}
                onChange={(e) => ask(e.target.value)}
                onKeyDown={onKeyDown}
                autoComplete="off"
                spellCheck={false}
                enterKeyHint="go"
              />
              <button ref={close} type="button" className={s.close} onClick={hide} aria-label="Close search">
                <kbd aria-hidden="true">esc</kbd>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path d="m1.5 1.5 11 11m0-11-11 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <p className={s.label} role="status">
              {!q.trim() ? "Suggested" : nearly ? "Closest pages" : `${results.length} result${results.length === 1 ? "" : "s"}`}
            </p>
            <ul ref={list} id={`${id}-list`} role="listbox" className={s.list} aria-label="Results">
              {index === null && <li className={s.empty}>Loading…</li>}
              {index !== null && results.length === 0 && <li className={s.empty}>Nothing matches “{q}”. Try a service, an industry or a city.</li>}
              {results.map((h, i) => (
                <li
                  key={h.p}
                  id={`${id}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  data-i={i}
                  className={s.row}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(h)}
                >
                  {i === active && <motion.span layoutId="palette-lens" className={s.lens} transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
                  <span className={s.kind}>{h.k}</span>
                  <span className={s.title}>{h.t}</span>
                  <span className={s.summary}>{h.s}</span>
                  <span className={s.enter} aria-hidden="true">
                    ↵
                  </span>
                </li>
              ))}
            </ul>
            <div className={s.foot} aria-hidden="true">
              <span>
                <kbd>↑</kbd>
                <kbd>↓</kbd> to move
              </span>
              <span>
                <kbd>↵</kbd> to open
              </span>
              <span>
                <kbd>{appleKeys ? "⌘" : "Ctrl"}</kbd>
                <kbd>K</kbd> to toggle
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    </MotionConfig>
  );
}

/** Open the palette from anywhere — optionally with a query already typed. */
export function openSearch(q?: unknown) {
  window.dispatchEvent(new CustomEvent(OPEN_SEARCH, { detail: { q: typeof q === "string" ? q : undefined } }));
}
