"use client";

import { useEffect } from "react";

/** A link to a closed row (/solutions#ai-workforce) finds it open. */
export function OpenNamed() {
  useEffect(() => {
    const open = () => {
      const row = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
      row?.querySelector(":scope > details")?.setAttribute("open", "");
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);
  return null;
}
