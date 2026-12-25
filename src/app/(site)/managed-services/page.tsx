import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button } from "@/components/ui/Button";
import { Opening } from "@/components/optic/Opening";
import { Close, Crumbs, Optic, Room } from "@/components/optic/Optic";
import { photograph } from "@/components/optic/stills";
import { Round } from "@/components/optic/operations/Round";
import { Services } from "@/components/optic/operations/Services";
import o from "@/components/optic/optic.module.css";
import s from "@/components/optic/operations/managed.module.css";
import { breadcrumbLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Managed services: hosting, automation, AI and growth programs",
  description: "Fourteen managed services that keep delivered software, automations, AI features and growth channels working: what each includes, how often, and what we watch.",
  path: "/managed-services",
});

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "Managed services", path: "/managed-services" },
];
const TITLE = "Managed services for everything we build";
const LEAD = "Most of what we build keeps earning only if someone watches it. These fourteen services do the watching.";
const START = "/start?from=managed-services";

const RULES = [
  "Nothing changes in your systems outside the agreed process, and anything outbound or binding waits for a person.",
  "What is monitored, how fast a problem gets a response, the term and the price are written into your agreement before work starts.",
  "Every month ends with a short written report: what happened, what changed, what is next.",
  "Reports, approvals and invoices sit in your private client workspace.",
];

/** The round: a watchman's clock, one month of it on a dial, then every service it covers. */
export default function ManagedServices() {
  const photo = photograph("managed-watchclock");
  const aside = { label: "Business systems", href: "/solutions" };
  return (
    <Optic>
      <JsonLd data={breadcrumbLd(TRAIL)} />
      {photo ? (
        <Opening {...photo} title={TITLE} measure={10} long lead={LEAD} trail={TRAIL} href={START} aside={aside} />
      ) : (
        <section className={`${o.room} ${s.opening}`} data-ground="void" aria-labelledby="page-title">
          <div className={o.wrap}>
            <Crumbs trail={TRAIL} />
            <h1 id="page-title" className={o.display}>
              {TITLE}
            </h1>
            <p className={o.lede}>{LEAD}</p>
            <div className={`${o.actions} ${s.actions}`}>
              <Button href={START} size="lg" arrow>
                Start a project
              </Button>
              <Link href={aside.href} className={o.link}>
                {aside.label}
              </Link>
            </div>
          </div>
        </section>
      )}

      <Room ground="void" className={s.round} aria-labelledby="round-title">
        <Round />
      </Room>

      <Room as="div" ground="porcelain">
        <Services />
      </Room>

      <Room ground="void" id="how" aria-labelledby="how-title">
        <div className={`${o.wrap} ${s.rules}`}>
          <h2 id="how-title" className={o.headline}>
            The same rules for every service
          </h2>
          <ul role="list">
            {RULES.map((r) => (
              <li key={r} className={o.title}>
                {r}
              </li>
            ))}
          </ul>
        </div>
      </Room>

      <Close title="Something already built that needs looking after?" lead="Tell us what it is and how it runs today. We will say what we would watch first." href={START}>
        <Link href="/architect" className={o.link}>
          Plan it with Project Architect
        </Link>
      </Close>
    </Optic>
  );
}
