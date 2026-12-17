import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { brand } from "@/config/brand";
import { IntakeFlow, type IntakeService } from "@/components/intake/IntakeFlow";
import { Page } from "@/components/kit/Kit";
import { Hero } from "@/components/company/Kit";
import { needs } from "@/content/intake";
import { PILLARS } from "@/content/pillars";
import { DISCIPLINE_NEED } from "@/seo/accents";
import { published } from "@/seo/registry";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Start a Project",
  description: "Tell us what you are building. A short consultation intake — about three minutes.",
};

/** /services slugs the intake can recognise in ?service=, with the need and
    pillar each one pre-selects. Computed here so the client gets a small list. */
const SERVICES: IntakeService[] = published.services.map((s) => {
  const need = DISCIPLINE_NEED[s.discipline];
  const pillar = PILLARS.find((p) => p.services.some((x) => x.href === `/services/${s.slug}`))?.id ?? needs.find((n) => n.id === need)?.pillar ?? null;
  return { slug: s.slug, name: s.name, need, pillar };
});

/** /start: the company hero, with the intake as the page's product. The intake itself is unchanged. */
export default function StartPage() {
  return (
    <Page>
      <Hero
        id="start-title"
        label="Start a project"
        title={["Let’s build what", "does the work."]}
        lead={
          <>
            Six short questions, plus optional detail.{" "}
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
          </>
        }
      >
        <div className={styles.intake}>
          <Suspense fallback={<div className={styles.fallback} />}>
            <IntakeFlow services={SERVICES} />
          </Suspense>
        </div>
      </Hero>
    </Page>
  );
}
