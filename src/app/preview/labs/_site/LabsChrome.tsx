import type { ReactNode } from "react";
import Link from "next/link";
import { brand } from "@/config/brand";
import { LabsHeader } from "./LabsHeader";
import { DISCOVER } from "./discover";
import s from "./chrome.module.css";

/* The Labs shell for every Labs page: the Labs header (mega-menu and search)
   and the Labs footer section. The site's main header joins above it when
   the Stage 3 navigation is approved (doc 08); until then Labs stands alone. */

export type Division = "home" | "explore" | "ui" | "tools" | "brand" | "templates" | "playgrounds" | "academy";

export const DIVISIONS: { id: Exclude<Division, "home">; label: string; href: string; line: string }[] = [
  { id: "ui", label: "UI", href: "/preview/labs/ui", line: "Original components with source, install and measured budgets" },
  { id: "brand", label: "Brand Studio", href: "/preview/labs/kits", line: "Fictional identity systems to study, customise and export" },
  { id: "tools", label: "Tools", href: "/preview/labs/tools", line: "Browser-only utilities. Nothing uploaded, no account" },
  { id: "templates", label: "Templates", href: "/preview/labs/sites", line: "Complete example websites with editable source" },
  { id: "playgrounds", label: "Playgrounds", href: "/preview/labs/playgrounds", line: "Experiments you can steer and export" },
  { id: "academy", label: "Academy", href: "/preview/labs#tutorials", line: "A tutorial beside every resource" },
];

export function LabsChrome({ division, children }: { division: Division; children: ReactNode }) {
  return (
    <div className={s.shell} data-division={division}>
      <LabsHeader division={division} />
      {children}
      <footer className={s.footer}>
        <div className={s.footInner}>
          <p className={s.footName} aria-hidden="true">
            {brand.name} Labs
          </p>
          <nav aria-label="Labs divisions" className={s.footCols}>
            {DIVISIONS.map((d) => (
              <Link key={d.id} href={d.href} className={s.footLink}>
                <span>{d.label}</span>
                <span className={s.footLine}>{d.line}</span>
              </Link>
            ))}
          </nav>
          <nav aria-label="Discover Labs" className={s.footDiscover}>
            {DISCOVER.map((d) => (
              <Link key={d.href} href={d.href} className={s.footSmall}>
                {d.label}
              </Link>
            ))}
          </nav>
          <p className={s.legal}>
            Free to use. No account, no email, no payment. Code under MIT unless a resource says otherwise. Every brand in Labs is fictional. Local preview: nothing here is published.
          </p>
        </div>
      </footer>
    </div>
  );
}
