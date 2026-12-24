import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { AmbientGlow } from "@/components/ui/Surface";
import styles from "@/app/not-found.module.css";

/** The 404's own title, for both not-found files (the layout appends the company name). */
export const NOT_FOUND_TITLE = "Page not found";

/** Where someone with an old link most likely wanted to go, in the header's order. */
const PLACES = [
  { href: "/services", label: "Services", line: "AI, automation, software, growth" },
  { href: "/industries", label: "Industries", line: "How the work changes by market" },
  { href: "/work", label: "Work", line: "Products, internal builds, concepts" },
  { href: "/research", label: "Research", line: "Reports, models and field guides" },
  { href: "/answers", label: "Answers", line: "Common questions, answered" },
];

/**
 * The 404 content. Wrapped in SiteChrome by app/not-found.tsx; app/(site)/not-found.tsx
 * gets the chrome from its layout. Next.js sends this markup along with every
 * page, so it stays small and brings no script of its own: the form is marked
 * `data-site-search`, and the search in SiteChrome answers it.
 */
export function NotFoundBody() {
  return (
    <section className={styles.page} aria-labelledby="nf-title">
      <AmbientGlow color="brand" size={1100} x="50%" y="30%" intensity={0.18} drift />
      <div className={`container ${styles.inner}`}>
        <div className={styles.main}>
          <p className={styles.code} aria-hidden="true">404</p>
          <h1 id="nf-title" className={styles.title}>
            This page is not part of <em className="t-accent">the system.</em>
          </h1>
          <p className={styles.lead}>The link may be outdated, or the page may have moved.</p>
          <form role="search" className={styles.search} data-site-search="">
            <input name="q" type="text" aria-label="Search the site" placeholder="What were you looking for?" autoComplete="off" enterKeyHint="search" />
            <button type="submit" aria-label="Search">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <path d="m12.2 12.2 3.6 3.6M13.5 8a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          </form>
          <div className={styles.actions}>
            <Button href="/" arrow>
              Back to home
            </Button>
            <Button href="/start" variant="secondary">
              Start a Project
            </Button>
          </div>
        </div>
        <nav aria-label="Places to start" className={styles.places}>
          {PLACES.map((p) => (
            <Link key={p.href} href={p.href}>
              <b>{p.label}</b> <span>{p.line}</span>
            </Link>
          ))}
        </nav>
      </div>
    </section>
  );
}
