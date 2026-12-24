"use client";

import { useEffect } from "react";

/**
 * Opens the footer's link groups on wider screens and closes them on a phone.
 * The stylesheet already draws them that way; this keeps the elements' own
 * state in step, for a screen that changes width and for browsers that cannot
 * style the inside of a closed <details>.
 */
export function FooterFolds() {
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 720px)");
    const set = () => document.querySelectorAll<HTMLDetailsElement>("[data-footer-fold]").forEach((el) => (el.open = wide.matches));
    // A group opened on a phone before this ran stays open.
    if (wide.matches) set();
    wide.addEventListener("change", set);
    return () => wide.removeEventListener("change", set);
  }, []);
  return null;
}
