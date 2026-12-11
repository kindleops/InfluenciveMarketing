import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/blocks";
import { breadcrumbLd } from "@/seo/jsonld";
import { Chapter, Convert, LandingHero, PillLinks } from "@/components/landing/Landing";
import { SectionDock } from "@/components/landing/SectionDock";
import { PillarMap, SystemRoute } from "@/components/offerings/Systems";
import s from "@/components/offerings/offerings.module.css";
import { SYSTEMS } from "@/content/offerings";
import { allEntries } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Solutions: business systems we build and run",
  description: "Ten business systems, each built from services you can inspect: customer acquisition, AI workforces, custom operating systems, process automation, search visibility and more.",
  path: "/solutions",
});

const GROUPS = [
  { id: "build", eyebrow: "Build", title: ["Software shaped", "to how you work."] as [string, string] },
  { id: "automate", eyebrow: "Automate", title: ["Work that runs", "without anyone pushing it."] as [string, string] },
  { id: "grow", eyebrow: "Grow", title: ["Demand you can", "measure and repeat."] as [string, string] },
] as const;

export default function SolutionsHub() {
  const outcomes = allEntries().filter((e) => e.kind === "solution");
  const start = { label: "Start a project", href: "/start" };
  let n = 0;
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Solutions", path: "/solutions" }])} />
      <LandingHero
        crumbs={[{ name: "Solutions", path: "/solutions" }]}
        eyebrow="Solutions"
        title={["Start from the system", "your business is missing."]}
        lead="Each system below is built from services you can inspect and demonstrations you can run. It says what it fixes, how it is built, who it fits, and what keeps it running afterwards. It also says plainly what is available now and what starts by arrangement."
        primary={start}
        secondary={{ label: "Managed services", href: "/managed-services" }}
        visual={<PillarMap systems={SYSTEMS} />}
      />
      {GROUPS.map((g) => (
        <Chapter key={g.id} id={g.id} eyebrow={g.eyebrow} title={g.title} tone={g.id === "build" ? "violet" : g.id === "automate" ? "teal" : "gold"}>
          <div className={s.systems}>
            {SYSTEMS.filter((x) => x.pillar === g.id).map((x) => (
              <SystemRoute key={x.slug} system={x} index={n++} />
            ))}
          </div>
        </Chapter>
      ))}
      <Chapter id="outcomes" eyebrow="By outcome" title={["Or start from", "a single result."]} light>
        <PillLinks label="Outcomes" items={outcomes.map((e) => ({ href: e.path, label: e.title }))} />
      </Chapter>
      <Convert title={["Not sure which system", "fits? Describe the problem."]} text="A senior person reads every brief and replies with a first view, before anyone talks scope or price." primary={start} secondary={{ label: "Ask Intelligence", href: "/intelligence" }} />
      <SectionDock
        items={[
          { id: "build", label: "Build" },
          { id: "automate", label: "Automate" },
          { id: "grow", label: "Grow" },
          { id: "outcomes", label: "Outcomes" },
        ]}
        cta={start}
      />
    </>
  );
}
