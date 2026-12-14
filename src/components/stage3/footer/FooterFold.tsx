"use client";

import { useEffect } from "react";

/* On phones the full index is folded into one heading per column; above the
   breakpoint every column stays open and cannot be folded. */
const MQ = "(max-width: 720px)";

export function FooterFold() {
  useEffect(() => {
    const m = matchMedia(MQ);
    const all = () => Array.from(document.querySelectorAll<HTMLDetailsElement>("footer details[data-fold]"));
    const apply = () => all().forEach((d) => (d.open = !m.matches));
    const keepOpen = (e: Event) => {
      const d = e.target as HTMLDetailsElement;
      if (!m.matches && !d.open) d.open = true;
    };
    apply();
    const list = all();
    list.forEach((d) => d.addEventListener("toggle", keepOpen));
    m.addEventListener("change", apply);
    return () => {
      list.forEach((d) => d.removeEventListener("toggle", keepOpen));
      m.removeEventListener("change", apply);
    };
  }, []);
  return null;
}
