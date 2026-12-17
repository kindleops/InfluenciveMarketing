import type { ReactNode } from "react";
import Link from "next/link";
import { LabsHeader } from "./LabsHeader";
import { DISCOVER } from "./discover";
import { RandomExperiment } from "./discovery/RandomExperiment";
import s from "./chrome.module.css";
import { Wordmark } from "@/components/brand/BrandMark";

/* The Labs shell for every Labs page: the Labs header (mega-menu and search)
   and the Labs footer. The site's main header joins above it when the
   Stage 3 navigation is approved (doc 08); until then Labs stands alone.
   Workspaces (the Composer, a playground) can ask for the compact footer,
   one line that does not compete with the work. */

export type Division = "home" | "explore" | "ui" | "tools" | "brand" | "templates" | "playgrounds" | "academy" | "pro";

export const DIVISIONS: { id: Exclude<Division, "home">; label: string; href: string; line: string }[] = [
  { id: "ui", label: "UI", href: "/preview/labs/ui", line: "Components by family, with source" },
  { id: "brand", label: "Brand Studio", href: "/preview/labs/kits", line: "Identity systems for fictional businesses" },
  { id: "tools", label: "Tools", href: "/preview/labs/tools", line: "Run in the browser, nothing uploaded" },
  { id: "templates", label: "Websites", href: "/preview/labs/sites", line: "Complete example websites" },
  { id: "playgrounds", label: "Playgrounds", href: "/preview/labs/playgrounds", line: "Experiments to steer and export" },
  { id: "academy", label: "Academy", href: "/preview/labs/ui", line: "A tutorial on each component's page" },
];

function FullFooter() {
  return (
    <footer className={s.footer}>
      <div className={s.footInner}>
        <div className={s.footLead}>
          <p className={s.footMark}>
            <Wordmark division="labs" size={32} />
          </p>
          <p className={s.footSay}>Original components, tools and brand studies. Free to use, with no account, no email and no payment.</p>
          <RandomExperiment className={s.footRandom} label="Open a random experiment" />
        </div>
        <nav aria-labelledby="foot-divisions" className={s.footCol}>
          <h2 id="foot-divisions" className={s.footHead}>
            Divisions
          </h2>
          <ul>
            {DIVISIONS.map((d) => (
              <li key={d.id}>
                <Link href={d.href} className={s.footLink}>
                  <span className={s.footName}>{d.label}</span>
                  <span className={s.footLine}>{d.line}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-labelledby="foot-discover" className={s.footCol}>
          <h2 id="foot-discover" className={s.footHead}>
            Discover
          </h2>
          <ul>
            {DISCOVER.map((d) => (
              <li key={d.href}>
                <Link href={d.href} className={s.footLink}>
                  <span className={s.footName}>{d.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className={s.footCol}>
          <h2 className={s.footHead}>Colophon</h2>
          <p className={s.footText}>Set in Archivo, Newsreader, Schibsted Grotesk and IBM Plex Mono; some example applications add Inter, Instrument Serif and Geist Mono. All seven are under the SIL Open Font Licence.</p>
          <p className={s.footText}>Code under MIT unless a resource says otherwise. Every brand in Labs is fictional.</p>
        </div>
      </div>
      <p className={s.footBase}>Local preview. Nothing on these pages is published.</p>
    </footer>
  );
}

function CompactFooter() {
  return (
    <footer className={s.footCompact}>
      <Link href="/preview/labs" className={s.footMark}>
        <Wordmark division="labs" size={20} />
      </Link>
      <nav aria-label="Labs divisions">
        <ul>
          {DIVISIONS.map((d) => (
            <li key={d.id}>
              <Link href={d.href}>{d.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <p>Local preview. Nothing here is published.</p>
    </footer>
  );
}

export function LabsChrome({ division, children, footer = "full" }: { division: Division; children: ReactNode; footer?: "full" | "compact" }) {
  return (
    <div className={s.shell} data-division={division}>
      <LabsHeader division={division} />
      {children}
      {footer === "compact" ? <CompactFooter /> : <FullFooter />}
    </div>
  );
}
