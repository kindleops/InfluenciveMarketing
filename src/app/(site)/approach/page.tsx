import type { Metadata } from "next";
import { process } from "@/content/process";
import { manifesto, principles } from "@/content/principles";
import { Page } from "@/components/kit/Kit";
import { Band, Close, Head, Hero } from "@/components/company/Kit";
import { Sheet } from "@/components/company/Lower";
import { ProjectScene } from "@/components/company/approach/ProjectScene";
import { plainStage } from "@/components/company/approach/plain";
import s from "@/components/company/approach/approach.module.css";

export const metadata: Metadata = {
  title: "Approach",
  description: "Seven stages from diagnosis to scale — methodical by design, creative by nature.",
};

const working = [
  { title: "One shared scoreboard", detail: "Targets are agreed in Diagnose and measured against the baseline taken there, where both teams can see them." },
  { title: "Built to hand over", detail: "Documentation, systems and training so your team can run what we build — with or without us." },
];

/** /approach: one project through the seven stages, then each stage in detail and the point of view behind them. */
export default function ApproachPage() {
  const stages = process.map(plainStage);
  return (
    <Page>
      <Hero
        id="approach-title"
        label="Approach"
        title={["Methodical by design.", "Creative by nature."]}
        lead="Seven stages, each with defined outputs. The creativity lives in the work; the process is deliberately predictable — so leadership always knows what happens next."
        primary={{ label: "Start a project", href: "/start" }}
        secondary={{ label: "The stages in detail", href: "#process-stages" }}
      >
        <ProjectScene />
      </Hero>

      <Band id="stages" label="process-stages" light="silver" at="right">
        <Head id="process-stages" title={["The seven stages,", "and what each hands over."]} />
        <Sheet
          columns={["Stage", "What happens", "What it hands over"]}
          rows={stages.map((x) => ({ title: `${x.index} ${x.name}`, text: `${x.line} ${x.detail}`, more: x.outputs.join(" · ") }))}
        />
      </Band>

      <Band id="working" label="working-title">
        <Head id="working-title" title={["How it feels", "from the inside."]} lead="Rigor is only useful if it is visible." side />
        <ul role="list" className={s.working}>
          {working.map((w) => (
            <li key={w.title}>
              <p className={s.wTitle}>{w.title}</p>
              <p className={s.wText}>{w.detail}</p>
            </li>
          ))}
        </ul>
      </Band>

      <Band id="point-of-view" label="pov-title" tight>
        <h2 id="pov-title" className={s.manifesto}>
          {manifesto[0]} <span>{manifesto[1]}</span> <em>{manifesto[2]}</em>
        </h2>
        <ol role="list" className={s.principles}>
          {principles.map((p) => (
            <li key={p.index}>
              <span className={s.numeral}>{p.index}</span>
              <p className={s.pTitle}>
                {p.title} <span>{p.accent}</span>
              </p>
              <p className={s.pText}>{p.detail.replace("Judgement", "Judgment")}</p>
            </li>
          ))}
        </ol>
      </Band>

      <Close
        title="Start with Diagnose."
        lead="Tell us what you want to change. We reply with where we would start, and what we would need to see first."
        primary={{ label: "Start a project", href: "/start" }}
        secondary={{ label: "Plan with the Project Architect", href: "/architect" }}
      />
    </Page>
  );
}
