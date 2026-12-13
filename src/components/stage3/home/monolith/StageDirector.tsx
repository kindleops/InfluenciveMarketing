"use client";

import { useEffect, useSyncExternalStore } from "react";
import { chapterOf, clamp01, smooth, stage } from "./store";
import s from "./hud.module.css";

/* Scroll is the narrative axis, never hijacked: native scroll position is
   read once per frame and turned into chapter progress. The same values drive
   the WebGL object, the lit verb, the construction manifest, the pathway
   register and the product the lens shows. */

/* `at`: the chapter-local progress a rail jump lands on, where that
   chapter's state is fully shown and its copy is pinned beside the object. */
const CHAPTERS = [
  { id: "ch-build", n: "01", label: "Build", at: 0.5 },
  { id: "ch-automate", n: "02", label: "Automate", at: 0.45 },
  { id: "ch-grow", n: "03", label: "Grow", at: 0.42 },
] as const;

function local(el: HTMLElement | null, vh: number) {
  if (!el) return -1;
  const r = el.getBoundingClientRect();
  return (vh * 0.62 - r.top) / Math.max(1, r.height);
}

export function StageDirector({ sectionId }: { sectionId: string }) {
  useEffect(() => {
    const section = document.getElementById(sectionId);
    if (!section) return;
    const els = CHAPTERS.map((c) => document.getElementById(c.id));
    const buildSteps = Array.from(section.querySelectorAll<HTMLElement>("[data-build-step]"));
    const pathSteps = Array.from(section.querySelectorAll<HTMLElement>("[data-path-step]"));
    const workRows = Array.from(section.querySelectorAll<HTMLElement>("[data-work]"));
    let raf = 0;
    let hoverWork = -1;
    stage.reset(); // a fresh visit starts unpaused, on the title frame

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const [l1, l2, l3] = els.map((e) => local(e, vh));
      const intro = l1 < -0.05;
      const build = 0.38 + 0.62 * smooth(l1, 0.0, 0.75);
      const automate = smooth(l2, -0.06, 0.6);
      const grow = smooth(l3, 0.0, 0.5);
      const shift = smooth(window.scrollY / vh, 0.12, 0.8);
      // Once the lens is open, each product gets an equal share of the hold.
      const scrolled = hoverWork >= 0 ? hoverWork : Math.min(3, Math.floor(clamp01((l3 - 0.3) / 0.54) * 4));
      stage.set({ build, automate, grow, shift, work: scrolled });

      const ch = chapterOf({ automate, grow });
      section.dataset.chapter = intro ? "intro" : ch;
      section.style.setProperty("--shift", shift.toFixed(3));
      section.style.setProperty("--p-build", smooth(l1, 0, 0.75).toFixed(3));
      section.style.setProperty("--p-automate", automate.toFixed(3));
      section.style.setProperty("--p-grow", grow.toFixed(3));

      buildSteps.forEach((el, i) => {
        const at = 0.42 + i * 0.1;
        el.dataset.state = build >= at ? "set" : build >= at - 0.08 ? "placing" : "queued";
      });
      pathSteps.forEach((el, i) => {
        const at = 0.12 + i * 0.16;
        el.dataset.state = automate >= at ? "on" : "off";
      });
      workRows.forEach((el, i) => {
        if (i === scrolled) el.dataset.active = "";
        else delete el.dataset.active;
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const enter = (e: Event) => {
      const i = Number((e.currentTarget as HTMLElement).dataset.work);
      hoverWork = i;
      onScroll();
    };
    const leave = () => {
      hoverWork = -1;
      onScroll();
    };
    workRows.forEach((el) => {
      el.addEventListener("pointerenter", enter);
      el.addEventListener("focusin", enter);
      el.addEventListener("pointerleave", leave);
      el.addEventListener("focusout", leave);
    });
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      workRows.forEach((el) => {
        el.removeEventListener("pointerenter", enter);
        el.removeEventListener("focusin", enter);
        el.removeEventListener("pointerleave", leave);
        el.removeEventListener("focusout", leave);
      });
    };
  }, [sectionId]);
  return null;
}

const subscribe = (l: () => void) => stage.subscribe(l);
const getChapter = () => chapterOf(stage.get());
const getPaused = () => stage.get().paused;
const getServerChapter = () => "build" as const;
const getServerPaused = () => false;

/** The chapter index on the stage: jump to a chapter, pause ambient motion. */
export function StageHud() {
  const chapter = useSyncExternalStore(subscribe, getChapter, getServerChapter);
  const paused = useSyncExternalStore(subscribe, getPaused, getServerPaused);
  const go = (id: string, at: number) => {
    const el = document.getElementById(id);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Inverse of local(): land where this chapter's progress equals `at`.
    const r = el.getBoundingClientRect();
    const top = r.top + window.scrollY - window.innerHeight * 0.62 + at * r.height;
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  };
  return (
    <nav className={s.hud} aria-label="Chapters">
      <ol>
        {CHAPTERS.map((c) => (
          <li key={c.id}>
            <a
              href={`#${c.id}`}
              aria-current={chapter === c.label.toLowerCase() ? "step" : undefined}
              onClick={(e) => {
                e.preventDefault();
                go(c.id, c.at);
              }}
            >
              <span className={s.n}>{c.n}</span>
              <span className={s.l}>{c.label}</span>
              <i className={s.bar} style={{ ["--v" as string]: `var(--p-${c.label.toLowerCase()}, 0)` }} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ol>
      <button type="button" className={s.pause} aria-pressed={paused} onClick={() => stage.set({ paused: !paused })}>
        <span aria-hidden="true" className={s.pauseIcon} data-paused={paused || undefined} />
        {paused ? "Resume motion" : "Pause motion"}
      </button>
    </nav>
  );
}
