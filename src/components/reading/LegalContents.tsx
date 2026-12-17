"use client";

import { useEffect, useState } from "react";
import { Toc } from "./Toc";

/**
 * The legal text's sections, read from the text itself once it is on the
 * page, so the text stays exactly as written. Each heading gets an anchor.
 */
export function LegalContents() {
  const [items, setItems] = useState<{ id: string; label: string }[]>([]);
  useEffect(() => {
    const heads = [...document.querySelectorAll<HTMLHeadingElement>("[data-legal] h2")];
    const found = heads.map((h) => {
      if (!h.id) h.id = (h.textContent ?? "").toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      return { id: h.id, label: h.textContent ?? "" };
    });
    // Read once from the server-rendered text; nothing on the page changes it after.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(found);
  }, []);
  if (items.length < 3) return null;
  return <Toc label="In this document" items={items} />;
}
