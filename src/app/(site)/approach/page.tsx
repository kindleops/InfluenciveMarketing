import type { Metadata } from "next";
import { pageMetadata } from "@/seo/site";
import type { CSSProperties } from "react";
import { ApproachHero } from "@/components/pages/ApproachHero";
import { process } from "@/content/process";
import { ProcessTimeline } from "@/components/home/ProcessTimeline";
import { PointOfView } from "@/components/home/PointOfView";
import { ProjectCTA } from "@/components/home/ProjectCTA";
import { SectionHeading } from "@/components/ui/Typography";
import { Section } from "@/components/ui/Surface";
import styles from "./page.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Approach",
  description: "Seven stages from diagnosis to scale — methodical by design, creative by nature.",
  path: "/approach",
});

const working = [
  { title: "One team, start to finish", detail: "The people who shape the strategy are the people who do the work. No bait-and-switch after the pitch." },
  { title: "Weekly increments", detail: "We plan for something real each week — a decision, a design, a release — so progress is visible, not promised." },
  { title: "One shared scoreboard", detail: "Targets agreed in Diagnose are tracked on one dashboard we set up for both teams to see." },
  { title: "Built to hand over", detail: "Documentation, systems and training so your team can run what we build — with or without us." },
];

export default function ApproachPage() {
  return (
    <>
      <ApproachHero
        title={["Methodical by design.", "Creative by nature."]}
        lead="Seven stages, each with defined outputs. The creativity lives in the work; the process is deliberately predictable — so leadership always knows what happens next."
        stages={process}
        meta={[
          { label: "Stages", value: "07" },
          { label: "Cadence", value: "Weekly" },
          { label: "Measured by", value: "Agreed outcomes" },
        ]}
        primary={{ label: "Start a project", href: "/start" }}
        secondary={{ label: "The stages in detail", href: "#process-stages" }}
      />

      <Section tone="dark" spacing="tight" labelledBy="process-stages">
        <h2 id="process-stages" className="sr-only">
          The seven stages
        </h2>
        <ProcessTimeline showHeading={false} />
      </Section>

      <Section tone="raised" labelledBy="working-title">
        <SectionHeading
          id="working-title"
          eyebrow="Working together"
          layout="split"
          title={["How it feels", <em key="a" className="t-accent">from the inside.</em>]}
          lead="Rigor is only useful if it is visible. These are the commitments that shape every engagement."
        />
        <ol className={styles.working} role="list">
          {working.map((w, i) => (
            <li key={w.title} data-reveal="up" style={{ "--reveal-delay": `${i * 70}ms` } as CSSProperties}>
              <span className={styles.idx}>{String(i + 1).padStart(2, "0")}</span>
              <p className={styles.title}>{w.title}</p>
              <p className={styles.detail}>{w.detail}</p>
            </li>
          ))}
        </ol>
      </Section>

      <PointOfView />
      <ProjectCTA />
    </>
  );
}
