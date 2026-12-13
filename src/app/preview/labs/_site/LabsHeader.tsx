"use client";

import Link from "next/link";
import type { Division } from "./LabsChrome";
import s from "./chrome.module.css";

/* Labs header. The mega-menu and command palette (Founding Collection
   components) replace the plain links once they land. */
const LINKS: { id: Division; label: string; href: string }[] = [
  { id: "ui", label: "UI", href: "/preview/labs/ui" },
  { id: "brand", label: "Brand Studio", href: "/preview/labs/kits" },
  { id: "tools", label: "Tools", href: "/preview/labs/tools" },
  { id: "templates", label: "Templates", href: "/preview/labs/sites" },
  { id: "playgrounds", label: "Playgrounds", href: "/preview/labs/playgrounds" },
];

export function LabsHeader({ division }: { division: Division }) {
  return (
    <header className={s.header}>
      <Link href="/preview/labs" className={s.mark} aria-label="Ascervon Labs home">
        Ascervon <span>Labs</span>
      </Link>
      <nav aria-label="Labs" className={s.nav}>
        {LINKS.map((l) => (
          <Link key={l.id} href={l.href} className={s.navLink} aria-current={l.id === division ? "page" : undefined}>
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
