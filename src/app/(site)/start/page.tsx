import type { Metadata } from "next";
import { pageMetadata } from "@/seo/site";
import Link from "next/link";
import { Suspense } from "react";
import { brand } from "@/config/brand";
import { IntakeFlow, type IntakeService } from "@/components/intake/IntakeFlow";
import { AmbientGlow } from "@/components/ui/Surface";
import { HEAD_FACE } from "@/components/ui/Typography";
import { needs } from "@/content/intake";
import { PILLARS } from "@/content/pillars";
import { DISCIPLINE_NEED } from "@/seo/accents";
import { published } from "@/seo/registry";
import styles from "./page.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Start a Project",
  description: "Tell us what you are building. A short consultation intake — about three minutes.",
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
  return (
    <section className={styles.page} aria-labelledby="start-title" data-page-close="">
      <AmbientGlow color="brand" size={1300} x="70%" y="0%" intensity={0.2} drift />
      <AmbientGlow color="violet" size={700} x="5%" y="80%" intensity={0.06} />
      <div className="container">
        <header className={styles.head}>
          <p className={styles.eyebrow}>
            <span aria-hidden="true" />
            Start a project
          </p>
          {/* The statement voice (t-statement, Archivo) in solid ink: no lit
              fill and no grey second tone; the second line is carried by
              weight. */}
          <h1 id="start-title" className={`t-display-2 t-statement ${HEAD_FACE} ${styles.title}`}>
            Let’s build what <em>does the work.</em>
          </h1>
          <p className={styles.lead}>
            About three minutes. One step is optional.{" "}
            {brand.email && (
              <>
                Prefer email? Write to{" "}
                <a href={`mailto:${brand.email}`} className={styles.mail}>
                  {brand.email}
                </a>
                .{" "}
              </>
            )}
            Not sure what to ask for? Try the{" "}
            <Link href="/architect" className={styles.mail}>
              Project Architect
            </Link>
            .
          </p>
        </header>
        <Suspense fallback={<div className={styles.fallback} />}>
          <IntakeFlow services={SERVICES} />
        </Suspense>
      </div>
    </section>
  );
}
