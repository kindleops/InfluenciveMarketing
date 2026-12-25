import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "@/config/brand";
import { principles } from "@/content/principles";
import { plan } from "@/components/optic/cases/parts";
import { Products } from "@/components/optic/company/Products";
import s from "@/components/optic/company/company.module.css";
import { FilmOpening } from "@/components/optic/FilmOpening";
import { Opening } from "@/components/optic/Opening";
import { Close, Optic, Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { photograph } from "@/components/optic/stills";
import { ProofSection } from "@/components/proof/Proof";
import { pageMetadata } from "@/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "About: Design, Engineering and AI in One Company",
  description: `${brand.name} designs and engineers AI agents, automations and software, and runs the marketing that brings people to them.`,
  path: "/about",
});

const disciplines = [
  { name: "Strategy", href: "/approach", detail: "What to build first and what to leave out: positioning, growth models, roadmaps and the business case. Every recommendation says what it rests on." },
  { name: "Brand and design", href: "/services/branding", detail: "Identity systems, art direction, interface and motion, designed by the people who will build them." },
  { name: "Product", href: "/services/web-app-development", detail: "Research, UX architecture and design systems for software." },
  { name: "Engineering", href: "/build", detail: "Web platforms, front end, data, integrations and internal tools, with the tests and documents your team needs to run them without us." },
  { name: "Growth", href: "/grow", detail: "Acquisition, lifecycle, SEO, content and experimentation." },
  { name: "Data and AI", href: "/automate", detail: "Measurement, attribution, agents and applied AI workflows." },
];

const fits = [
  { name: "Venture-backed software", detail: "Series A to C companies whose product has outgrown their brand and site." },
  { name: "Scaling consumer brands", detail: "Businesses where acquisition costs are rising faster than revenue." },
  { name: "Professional and services firms", detail: "Teams whose growth is capped by manual operations." },
  { name: "Established companies", detail: "Organizations modernizing their digital core without pausing the business." },
];

/**
 * /about: the "and" between design and engineering, our own products from
 * both sides as the evidence for it, then the disciplines, the rules and
 * where we fit, in type.
 */
export default function AboutPage() {
  const photo = photograph("about-ampersand");
  const words = {
    title: "Design and engineering in one company",
    lead: `${brand.name} builds AI agents, automations and software, designs the brands around them, and runs the marketing that brings people in.`,
    trail: [
      { name: "Home", path: "/" },
      { name: "About", path: "/about" },
    ],
    href: "/start",
    aside: { label: "How we work", href: "/approach" },
  };
  return (
    <Optic>
      {photo ? <Opening {...photo} {...words} place="high" measure={11} className={s.open} /> : <FilmOpening {...words}>{null}</FilmOpening>}

      <Products />

      <Room ground="porcelain" aria-labelledby="nature-title">
        <div className={o.wrap}>
          <div className={s.team}>
            <h2 id="nature-title" className={o.headline}>
              Strategy, design and engineering on one project team
            </h2>
            <p className={o.lede}>The people who shape the plan do the work. A project uses the disciplines it needs, with one person accountable for the whole of it.</p>
          </div>
          <dl className={s.six}>
            {disciplines.map((d) => (
              <div key={d.name}>
                <dt className={`${o.headline} ${s.name}`}>
                  <Link href={d.href}>{d.name}</Link>
                </dt>
                <dd className={o.body}>{d.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Room>

      <Room aria-labelledby="pov-title">
        <div className={o.wrap}>
          <h2 id="pov-title" className={o.title}>
            Four rules we work by
          </h2>
          <dl className={s.rules}>
            {principles.map((p) => (
              <div key={p.title}>
                <dt className={`${o.headline} ${s.rule}`}>{p.title}</dt>
                <dd className={o.body}>{p.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Room>

      <Room ground="porcelain" aria-labelledby="fits-title">
        <div className={`${o.wrap} ${s.fit}`}>
          <div className={s.say}>
            <h2 id="fits-title" className={o.headline}>
              Where we fit best
            </h2>
            <p className={o.lede}>With companies whose growth has overtaken something: a brand, an advertising budget, a manual process or an older system.</p>
          </div>
          <dl className={s.four}>
            {fits.map((c) => (
              <div key={c.name}>
                <dt className={o.title}>{c.name}</dt>
                <dd className={o.body}>{c.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Room>

      <ProofSection />
      <Close title="Bring us the whole problem" lead="The design, the software and the way people find it. One team will read it and answer." href="/start?from=about">
        {plan}
      </Close>
    </Optic>
  );
}
