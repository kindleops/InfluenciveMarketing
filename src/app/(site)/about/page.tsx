import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { Page } from "@/components/kit/Kit";
import { Band, Close, Head, Hero } from "@/components/company/Kit";
import { Sheet } from "@/components/company/Lower";
import { DeskScene } from "@/components/company/about/DeskScene";
import { NATURE } from "@/components/company/about/nature";
import { ProofSection } from "@/components/proof/Proof";
import s from "@/components/company/about/about.module.css";

export const metadata: Metadata = {
  title: "About",
  description: `${brand.name} is a strategy, design and engineering company building connected growth systems.`,
};

const disciplines = [
  { title: "Strategy", text: "Positioning, growth models, roadmaps and the business case behind them." },
  { title: "Brand & Design", text: "Identity systems, art direction, interface and motion design." },
  { title: "Product", text: "Research, UX architecture and design systems for software." },
  { title: "Engineering", text: "Web platforms, front-end, integrations and internal tools." },
  { title: "Growth", text: "Acquisition, lifecycle, SEO, content and experimentation." },
  { title: "Data & AI", text: "Measurement, attribution, intelligence and applied AI workflows." },
];

const clients = [
  { name: "Venture-backed software", detail: "Series A to C companies whose product has outgrown their brand and site." },
  { name: "Scaling consumer brands", detail: "Businesses where acquisition costs are rising faster than revenue." },
  { name: "Professional & services firms", detail: "Teams whose growth is capped by manual operations." },
  { name: "Established companies", detail: "Organizations modernizing their digital core without pausing the business." },
];

/** /about: what the company is, shown on the one project it can show in full, then the disciplines and who it is for. */
export default function AboutPage() {
  return (
    <Page>
      <Hero
        id="about-title"
        label="About"
        title={["The company", "behind the machine."]}
        lead={`${brand.name} is a design and engineering company. We build the AI agents, automations and software that let ambitious companies operate faster, sell better and look the part, at the same time.`}
        primary={{ label: "Start a project", href: "/start" }}
        secondary={{ label: "How we work", href: "/approach" }}
      >
        <DeskScene />
      </Hero>

      <Band id="nature" label="nature-title" light="silver" at="right">
        <Head id="nature-title" title={["Three companies,", "one standard."]} lead="Most firms are great at one of these. The work only compounds when all three sit at the same table." side />
        <ul role="list" className={s.nature}>
          {NATURE.map((n) => (
            <li key={n.word}>
              <p className={s.word}>{n.word}</p>
              <p className={s.line}>{n.line}</p>
              <p className={s.detail}>{n.detail}</p>
            </li>
          ))}
        </ul>
      </Band>

      <Band id="disciplines" label="disciplines-title">
        <Head id="disciplines-title" title={["Six disciplines.", "One team."]} lead="Each engagement draws on the disciplines it needs." />
        <Sheet columns={["Discipline", "What it covers"]} rows={disciplines} />
      </Band>

      <Band id="who" label="clients-title" tight>
        <Head id="clients-title" title={["Built for companies", "with momentum."]} />
        <ul role="list" className={s.clients}>
          {clients.map((c) => (
            <li key={c.name}>
              <p className={s.cName}>{c.name}</p>
              <p className={s.detail}>{c.detail}</p>
            </li>
          ))}
        </ul>
      </Band>

      <ProofSection />

      <Close
        title="Tell us what you're building."
        lead="Describe the work and where it is stuck. We reply with where we would start."
        primary={{ label: "Start a project", href: "/start" }}
        secondary={{ label: "See the work", href: "/work" }}
      />
    </Page>
  );
}
