import Link from "next/link";
import { brand } from "@/config/brand";
import { footerNav, legalNav } from "@/config/navigation";
import { Wordmark } from "@/components/brand/BrandMark";
import { Button } from "@/components/ui/Button";
import { SplitText } from "@/components/ui/Typography";
import { AmbientGlow } from "@/components/ui/Surface";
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
        <p className="t-label">{title}</p>
        <ul role="list">{children}</ul>
      </details>
    </nav>
  );
}

export function SiteFooter() {
  const social = brand.social.filter((s) => s.href);
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer} aria-labelledby="footer-statement">
      <AmbientGlow color="brand" size={1300} x="50%" y="0%" intensity={0.12} />
      <AmbientGlow color="gold" size={900} x="85%" y="100%" intensity={0.07} />

      <div className="container">
        <div className={styles.lead}>
          <SplitText
            as="h2"
            id="footer-statement"
            lines={["Tell us what", <em key="a" className="t-accent">to automate.</em>]}
            className={`t-display-1 t-lit ${styles.statement}`}
          />
          <div className={styles.leadSide} data-reveal="up">
            <p className="t-lead">
              Describe the work that eats your team’s week. We’ll show you what an agent, an automation or a piece of software would take off it.
            </p>
            <div className={styles.leadActions}>
              <Button href="/start" size="lg" arrow magnetic>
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

        <div className="hairline" data-reveal="line" />

        <div className={styles.grid}>
          <div className={styles.brandCol}>
            <Link href="/" aria-label={`${brand.name} — home`} className={styles.brandLink}>
              <Wordmark />
            </Link>
            <p className="t-small">{brand.description}</p>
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
          <p className="t-micro">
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

      {/* Closing brand moment: the positioning, set as architecture. */}
      <div className={styles.horizon} aria-hidden="true">
        <div className={styles.horizonTrack}>
          {[0, 1].map((k) => (
            <span key={k} className={styles.horizonSet}>
              <span>Agents</span>
              <i />
              <span>Automation</span>
              <i />
              <span>Software</span>
              <i />
              <span>Growth</span>
              <i />
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}
