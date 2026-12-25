import type { Metadata } from "next";
import { pageMetadata } from "@/seo/site";
import { brand } from "@/config/brand";
import { AboutHero } from "@/components/pages/AboutHero";
import { PointOfView } from "@/components/home/PointOfView";
import { ProjectCTA } from "@/components/home/ProjectCTA";
import { ProofSection } from "@/components/proof/Proof";
import { SectionHeading } from "@/components/ui/Typography";
import { AmbientGlow, Section } from "@/components/ui/Surface";
import styles from "./page.module.css";

export const metadata: Metadata = pageMetadata({
  title: "About: Design, Engineering and AI in One Company",
  description: `${brand.name} designs and engineers AI agents, automations and software, and runs the marketing that brings people to them.`,
  path: "/about",
});

const crafts = [
  { name: "Strategy", detail: "What to build first and what to leave out. Every recommendation says what it rests on." },
  { name: "Design", detail: "Identity, interface and motion, designed by the people who will build them." },
  { name: "Engineering", detail: "Front end, data and automation, with the tests and documents your team needs to run them without us." },
];

const disciplines = [
  { name: "Strategy", detail: "Positioning, growth models, roadmaps and the business case behind them." },
  { name: "Brand and design", detail: "Identity systems, art direction, interface and motion design." },
  { name: "Product", detail: "Research, UX architecture and design systems for software." },
  { name: "Engineering", detail: "Web platforms, front end, integrations and internal tools." },
  { name: "Growth", detail: "Acquisition, lifecycle, SEO, content and experimentation." },
  { name: "Data and AI", detail: "Measurement, attribution, agents and applied AI workflows." },
];

const fits = [
  { name: "Venture-backed software", detail: "Series A to C companies whose product has outgrown their brand and site." },
  { name: "Scaling consumer brands", detail: "Businesses where acquisition costs are rising faster than revenue." },
  { name: "Professional and services firms", detail: "Teams whose growth is capped by manual operations." },
  { name: "Established companies", detail: "Organizations modernizing their digital core without pausing the business." },
];

export default function AboutPage() {
  return (
    <>
      <AboutHero
        title={["Design and engineering", "in one company"]}
        lead={`${brand.name} builds AI agents, automations and software, designs the brands and websites around them, and runs the marketing that brings people to them.`}
        primary={{ label: "Start a project", href: "/start" }}
        secondary={{ label: "How we work", href: "/approach" }}
      />

      <Section tone="void" labelledBy="nature-title">
        <AmbientGlow color="brand" size={1000} x="50%" y="50%" intensity={0.07} />
        <SectionHeading
          id="nature-title"
          layout="split"
          title={["Strategy, design and engineering on one project team"]}
          lead="The people who shape the plan are the people who do the work."
        />
        <dl className={styles.crafts}>
          {crafts.map((n) => (
            <div key={n.name}>
              <dt>{n.name}</dt>
              <dd>{n.detail}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section tone="dark" labelledBy="disciplines-title">
        <SectionHeading
          id="disciplines-title"
          layout="split"
          title={["The six disciplines on a project"]}
          lead="A project uses the ones it needs, with one person accountable for the whole of it."
        />
        <dl className={styles.disciplines}>
          {disciplines.map((d) => (
            <div key={d.name}>
              <dt>{d.name}</dt>
              <dd>{d.detail}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section tone="raised" labelledBy="fits-title">
        <SectionHeading id="fits-title" layout="split" title={["Where we fit best"]} />
        <dl className={styles.fits}>
          {fits.map((c) => (
            <div key={c.name}>
              <dt>{c.name}</dt>
              <dd>{c.detail}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <ProofSection />
      <PointOfView />
      <ProjectCTA />
    </>
  );
}
