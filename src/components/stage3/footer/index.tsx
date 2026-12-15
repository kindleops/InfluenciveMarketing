/* Stage 3 footer. Every flagship imports it from here with this signature.
   No call-to-action block (each page closes its own story); the footer is the
   complete index, the legal line, and the name set in type as the last
   architectural element of the page, debossed like the verbs that open the
   homepage. */
import Link from "next/link";
import { brand } from "@/config/brand";
import { NAV, UTILITIES } from "@/components/stage3/nav/data";
import { FooterFold } from "./FooterFold";
import s from "./footer.module.css";

export type Stage3FooterProps = { tone?: "dark" | "light" };

const capabilities = NAV.find((n) => n.id === "capabilities")!;
/* The capabilities section has no column of its own (Build, Automate and Grow
   each get one), so its index, /services, heads the first of them. */
const COLUMNS: { title: string; href?: string; index?: { label: string; href: string }; links: { label: string; href: string }[] }[] = [
  ...capabilities.groups.map((g, i) => ({
    title: g.title,
    href: g.href,
    index: i === 0 ? { label: "All services", href: capabilities.href } : undefined,
    links: g.links,
  })),
  ...NAV.filter((n) => n.id !== "capabilities").map((n) => ({
    title: n.label,
    href: n.href,
    links: n.groups.flatMap((g) => g.links).filter((l, i, all) => all.findIndex((x) => x.href === l.href) === i),
  })),
];

export function Stage3Footer({ tone = "dark" }: Stage3FooterProps) {
  const year = new Date().getFullYear();
  return (
    <footer className={s.footer} data-tone={tone} aria-labelledby="s3-footer-title">
      <h2 id="s3-footer-title" className="sr-only">
        Site index
      </h2>
      <div className={s.top}>
        <div className={s.lead}>
          <p className={s.statement}>Software, AI and growth, engineered as one system.</p>
          <ul role="list" className={s.utils}>
            <li>
              <Link href={UTILITIES.start.href} className={s.start}>
                {UTILITIES.start.label} <span aria-hidden="true">→</span>
              </Link>
            </li>
            <li>
              <Link href={UTILITIES.intelligence.href}>
                <span className={s.orb} aria-hidden="true" />
                Ask {brand.name} Intelligence
              </Link>
            </li>
            <li>
              <Link href="/architect">Project Architect</Link>
            </li>
            <li>
              <Link href={UTILITIES.signIn.href}>Client sign in</Link>
            </li>
          </ul>
        </div>
        <div className={s.cols}>
          {COLUMNS.map((c) => (
            <nav key={c.title} aria-label={c.title} className={s.col}>
              {/* Open by default (desktop, no script). On phones FooterFold
                  folds every column so the index is a short list of headings. */}
              <details open data-fold="">
                <summary className={s.colTitle}>{c.title}</summary>
                <ul role="list">
                  {c.index ? (
                    <li>
                      <Link href={c.index.href}>{c.index.label}</Link>
                    </li>
                  ) : null}
                  {c.href ? (
                    <li>
                      <Link href={c.href}>{c.title} overview</Link>
                    </li>
                  ) : null}
                  {c.links.map((l) => (
                    <li key={l.href + l.label}>
                      <Link href={l.href}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </details>
            </nav>
          ))}
        </div>
      </div>
      <div className={s.base}>
        <p>
          © {year} {brand.legalName}
        </p>
        <ul role="list">
          <li>
            <Link href="/privacy">Privacy</Link>
          </li>
          <li>
            <Link href="/terms">Terms</Link>
          </li>
          <li>
            <a href="#">Back to top</a>
          </li>
        </ul>
      </div>
      {/* Decoration only: drawn from data-name by CSS so it is not read as
          low-contrast text (the name is announced in the legal row). */}
      <p className={s.name} aria-hidden="true" data-name={brand.name} />
      <FooterFold />
    </footer>
  );
}
