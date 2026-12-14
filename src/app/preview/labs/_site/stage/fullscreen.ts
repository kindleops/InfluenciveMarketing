"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

/* Full screen for a page region (the preview stage, the Experience frame).
   The Fullscreen API on the region where the browser allows it, otherwise a
   fixed overlay (iPhone Safari has no element full screen). Either way the
   rest of the page is inert while it lasts, Escape leaves, focus never stays
   on something hidden, and the caller announces what happened. */

export type FullscreenMode = "off" | "native" | "overlay";

/** Every sibling along the path from `el` to <body> becomes inert; returns the undo. */
export function inertOutside(el: HTMLElement): () => void {
  const done: Element[] = [];
  let node: HTMLElement | null = el;
  while (node && node !== document.body) {
    const parent: HTMLElement | null = node.parentElement;
    if (!parent) break;
    for (const sib of Array.from(parent.children)) {
      if (sib === node || sib.hasAttribute("inert") || sib.tagName === "SCRIPT" || sib.tagName === "STYLE") continue;
      sib.setAttribute("inert", "");
      done.push(sib);
    }
    node = parent;
  }
  return () => done.forEach((n) => n.removeAttribute("inert"));
}

type Options = {
  /** The region that goes full screen. */
  frame: RefObject<HTMLElement | null>;
  /** The toggle: focus returns to it when full screen ends. */
  toggle: RefObject<HTMLElement | null>;
  /** Where focus goes while full screen, when the toggle is outside the region. Defaults to the toggle. */
  focusIn?: RefObject<HTMLElement | null>;
  /** Announces a sentence in the caller's live region. */
  say: (text: string) => void;
  /** What is shown, for the announcement ("Optical glass"). */
  name: string;
  /** Return true while Escape belongs to something inside (an open menu). */
  escapeTaken?: () => boolean;
};

export function useFullscreen({ frame, toggle, focusIn, say, name, escapeTaken }: Options) {
  const [mode, setMode] = useState<FullscreenMode>("off");
  const taken = useRef(escapeTaken);
  useEffect(() => {
    taken.current = escapeTaken;
  });

  const enter = async () => {
    const el = frame.current;
    if (!el) return;
    let next: FullscreenMode = "overlay";
    if (document.fullscreenEnabled && typeof el.requestFullscreen === "function") {
      try {
        await el.requestFullscreen({ navigationUI: "hide" });
        next = "native";
      } catch {
        next = "overlay";
      }
    }
    setMode(next);
    say(`Full-screen view of ${name}. Press Escape or the full-screen button to return to the page.`);
  };

  const leave = useCallback(
    (announce = true) => {
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
      setMode("off");
      if (announce) say("Left full screen.");
    },
    [say],
  );

  // The browser leaves native full screen on Escape by itself: follow it.
  useEffect(() => {
    const sync = () => {
      if (!document.fullscreenElement && mode === "native") {
        setMode("off");
        say("Left full screen.");
      }
    };
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, [mode, say]);

  // While full screen: the page behind is inert, the overlay listens for
  // Escape, and focus never stays on something that is no longer shown.
  useEffect(() => {
    const el = frame.current;
    const button = toggle.current;
    if (mode === "off" || !el) return;
    const undo = inertOutside(el);
    const overflow = document.documentElement.style.overflow;
    if (mode === "overlay") document.documentElement.style.overflow = "hidden";
    if (!el.contains(document.activeElement)) requestAnimationFrame(() => (focusIn?.current ?? button)?.focus());
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || mode !== "overlay") return;
      // A dialog, or a menu the visitor is in, closes first.
      if (el.querySelector("dialog[open]")) return;
      if (taken.current?.()) return;
      leave();
    };
    document.addEventListener("keydown", esc);
    return () => {
      undo();
      document.documentElement.style.overflow = overflow;
      document.removeEventListener("keydown", esc);
      // Back on the page: keep focus on the toggle if it was lost. While the
      // browser is still leaving native full screen it refuses focus outside
      // the region, so try again once it has left.
      const restore = () => {
        if (!document.activeElement || document.activeElement === document.body) button?.focus({ preventScroll: true });
      };
      restore();
      if (document.fullscreenElement) document.addEventListener("fullscreenchange", restore, { once: true });
    };
  }, [mode, leave, frame, toggle, focusIn]);

  // Leaving the page while in full screen.
  useEffect(() => () => void (document.fullscreenElement && document.exitFullscreen().catch(() => undefined)), []);

  const flip = () => (mode === "off" ? void enter() : leave());
  return { mode, full: mode !== "off", enter, leave, flip };
}
