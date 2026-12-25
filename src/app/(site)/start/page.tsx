import type { Metadata } from "next";
import { pageMetadata } from "@/seo/site";
import Link from "next/link";
import { Suspense } from "react";
import { brand } from "@/config/brand";
import { IntakeFlow, IntakeWaiting, type IntakeService } from "@/components/intake/IntakeFlow";
import { Optic, Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { needs } from "@/content/intake";
import { PILLARS } from "@/content/pillars";
import { DISCIPLINE_NEED } from "@/seo/accents";
import { published } from "@/seo/registry";
import styles from "./page.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Start a Project",
  description: "Tell us what you are building. The short consultation intake takes about three minutes.",
  path: "/start",
});

/** /services slugs the intake can recognise in ?service=, with the need and
    pillar each one pre-selects. Computed here so the client gets a small list. */
const SERVICES: IntakeService[] = published.services.map((s) => {
  const need = DISCIPLINE_NEED[s.discipline];
  const pillar = PILLARS.find((p) => p.services.some((x) => x.href === `/services/${s.slug}`))?.id ?? needs.find((n) => n.id === need)?.pillar ?? null;
  return { slug: s.slug, name: s.name, need, pillar };
});

export default function StartPage() {
  const head = (
    <header className={styles.head}>
      <h1 id="start-title">Start a project</h1>
      <p>
        About three minutes. One step is optional.{" "}
        {brand.email && (
          <>
            Prefer email? Write to{" "}
            <a href={`mailto:${brand.email}`} className={o.link}>
              {brand.email}
            </a>
            .{" "}
          </>
        )}
        Not sure what to ask for? Try the{" "}
        <Link href="/architect" className={o.link}>
          Project Architect
        </Link>
        .
      </p>
    </header>
  );
  return (
    <Optic>
      <Room bleed ground="porcelain" className={styles.page} aria-labelledby="start-title" data-page-close="" data-daylight="">
        <div className={o.wrap}>
          <Suspense fallback={<IntakeWaiting head={head} />}>
            <IntakeFlow services={SERVICES} head={head} />
          </Suspense>
        </div>
      </Room>
    </Optic>
  );
}
