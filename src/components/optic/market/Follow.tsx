"use client";

import { useEffect } from "react";

/** Marks on the sheet the places named by the passage in the middle of the screen. The sheet is the server's; only its marks change. */
export function Follow({ room }: { room: string }) {
  useEffect(() => {
    const root = document.getElementById(room);
    if (!root) return;
    const marks = [...root.querySelectorAll<HTMLElement>("[data-place]")];
    const inside = new Set<Element>();
    const eye = new IntersectionObserver(
      (seen) => {
        seen.forEach((s) => (s.isIntersecting ? inside.add(s.target) : inside.delete(s.target)));
        const now = new Set([...inside].flatMap((t) => (t.getAttribute("data-names") ?? "").split(" ")));
        marks.forEach((m) => m.toggleAttribute("data-on", now.has(m.dataset.place!)));
      },
      { rootMargin: "-44% 0px -50% 0px" },
    );
    root.querySelectorAll("[data-names]").forEach((t) => eye.observe(t));
    return () => eye.disconnect();
  }, [room]);
  return null;
}
