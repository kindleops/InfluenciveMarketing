"use client";

import { useEffect } from "react";

/**
 * Marks each homepage section that is off screen with `data-offscreen`, so the
 * page's few looping animations (the stack marquee, the signals on the
 * pillars, workflow and integrations drawings) stop while nobody can see them.
 * The styles that read the attribute are in home.module.css. Renders nothing.
 */
export function PauseOffscreen() {
  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>("main section");
    if (!sections.length || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) e.target.toggleAttribute("data-offscreen", !e.isIntersecting);
    });
    sections.forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      sections.forEach((el) => el.removeAttribute("data-offscreen"));
    };
  }, []);
  return null;
}
