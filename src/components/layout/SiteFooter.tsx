import Link from "next/link";
import { brand } from "@/config/brand";
import { footerNav, legalNav } from "@/config/navigation";
import { Wordmark } from "@/components/brand/BrandMark";
import { Button } from "@/components/ui/Button";
import type { ReactNode } from "react";
import { BackToTop } from "./BackToTop";
import { FooterFolds } from "./FooterFolds";
import styles from "./SiteFooter.module.css";

/**
 * One group of links. On a phone it folds behind its title; from 720px up it
 * stands open under a plain label, and the fold has no control of its own.
 */
function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <nav aria-label={title} className={styles.col}>
      <details className={styles.fold} data-footer-fold="">
        <summary>{title}</summary>
        <p className={styles.label}>{title}</p>
        <ul role="list">{children}</ul>
      </details>
    </nav>
  );
}

/** The floor of the site: the index of the company, on plain black. */
export function SiteFooter() {
  const social = brand.social.filter((s) => s.href);
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer} aria-labelledby="footer-statement">
      <div className="container">
        <div className={styles.lead}>
          <h2 id="footer-statement" className={`t-statement ${styles.statement}`}>
            Tell us what to automate
          </h2>
          <div className={styles.leadSide}>
            <p>Describe the work that eats your team’s week. We’ll show you what an agent, an automation or a piece of software would take off it.</p>
            <div className={styles.leadActions}>
              <Button href="/start" size="lg" arrow>
                Start a Project
              </Button>
              {brand.email && (
                <a href={`mailto:${brand.email}`} className={styles.email}>
                  {brand.email}
                </a>
              )}
            </div>
          </div>
        </div>

        <div className={styles.grid}>
          <div className={styles.brandCol}>
            <Link href="/" aria-label={`${brand.name} — home`} className={styles.brandLink}>
              <Wordmark />
            </Link>
            <p>{brand.description}</p>
          </div>

          {footerNav.map((group) => (
            <Group key={group.title} title={group.title}>
              {group.items.map((item) => (
                <li key={item.href + item.label}>
                  <Link href={item.href} className={styles.link}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </Group>
          ))}

          {social.length > 0 && (
            <Group title="Social">
              {social.map((s) => (
                <li key={s.label}>
                  <a href={s.href} className={styles.link} target="_blank" rel="noreferrer noopener">
                    {s.label}
                  </a>
                </li>
              ))}
            </Group>
          )}
          <FooterFolds />
        </div>

        <div className={styles.base}>
          <p>
            © {year} {brand.legalName}. All rights reserved.
          </p>
          <ul role="list" className={styles.legal}>
            {legalNav.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={styles.link}>
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <BackToTop className={styles.link} />
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
