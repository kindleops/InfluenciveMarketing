import type { Metadata } from "next";
import { process } from "@/content/process";
import { manifesto, principles } from "@/content/principles";
import { Page } from "@/components/kit/Kit";
import { Band, Close, Head, Hero } from "@/components/company/Kit";
import { Bench, BenchNote } from "@/components/company/Bench";
import { ProjectScene } from "@/components/company/approach/ProjectScene";
import { plainStage } from "@/components/company/approach/plain";
import s from "@/components/company/approach/approach.module.css";

export const metadata: Metadata = {
  title: "Approach",
  description: "Seven stages from diagnosis to scale — methodical by design, creative by nature.",
};


/** /approach: one project through the seven stages, then each stage on a bench to choose from, and the point of view behind them. */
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
        <Head
          id="process-stages"
          title={["Seven stages,", "and what each hands over."]}
          lead="Targets are agreed in Diagnose and measured against the baseline taken there. Everything is documented so your team can run it, with or without us."
          side
        />
        <Bench
          label="The seven stages"
          items={stages.map((x) => ({
            key: x.name,
            name: x.name,
            panel: (
              <>
                <h3>{x.line}</h3>
                <p>{x.detail}</p>
                <BenchNote label="What it hands over.">{x.outputs.join(" · ")}</BenchNote>
              </>
            ),
          }))}
        />
      </Band>

      <Band id="point-of-view" label="pov-title" tight>
        <div className={s.pov}>
          <h2 id="pov-title" className={s.manifesto}>
            {manifesto[0]} <span>{manifesto[1]}</span> <em>{manifesto[2]}</em>
          </h2>
          <ul role="list" className={s.principles}>
            {principles.map((p) => (
              <li key={p.index}>
                <p className={s.pTitle}>
                  {p.title} <span>{p.accent}</span>
                </p>
                <p className={s.pText}>{p.detail.replace("Judgement", "Judgment")}</p>
              </li>
            ))}
          </ul>
        </div>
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
