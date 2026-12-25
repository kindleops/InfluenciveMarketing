import type { Metadata } from "next";
import { pageMetadata } from "@/seo/site";
import { ApproachHero } from "@/components/pages/ApproachHero";
import { process } from "@/content/process";
import { ProcessTimeline } from "@/components/home/ProcessTimeline";
import { ProjectCTA } from "@/components/home/ProjectCTA";
import { SectionHeading } from "@/components/ui/Typography";
import { Section } from "@/components/ui/Surface";
import styles from "./page.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Approach: How a Project Runs, in Seven Stages",
  description: "How a project runs: seven stages, what each one delivers, who does the work and when you see it.",
  path: "/approach",
});

const working = [
  { title: "One team, start to finish", detail: "The people who shape the strategy are the people who do the work. No bait-and-switch after the pitch." },
  { title: "Something to open every week", detail: "Each week ends with something you can look at: a decision, a design or a release." },
  { title: "One set of targets", detail: "What we agree in the first stage sits on one dashboard that both teams can see." },
  { title: "Handed over properly", detail: "Documentation, systems and training, so your team can run what we build with or without us." },
];

export default function ApproachPage() {
  return (
    <>
      <ApproachHero
        title={["How a project runs,", "in seven stages"]}
        lead="Each stage ends with something you can open, whether that is a report, a prototype or a release, so you always know where the work stands."
        stages={process}
        primary={{ label: "Start a project", href: "/start" }}
        secondary={{ label: "The stages in detail", href: "#process-stages" }}
      />

      <Section tone="dark" spacing="tight" labelledBy="process-stages">
        <h2 id="process-stages" className="sr-only">
          The seven stages
        </h2>
        <ProcessTimeline />
      </Section>

      <Section tone="raised" labelledBy="working-title">
        <SectionHeading id="working-title" layout="split" title={["Working with us, week by week"]} />
        <dl className={styles.working}>
          {working.map((w) => (
            <div key={w.title}>
              <dt>{w.title}</dt>
              <dd>{w.detail}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <ProjectCTA />
    </>
  );
}
