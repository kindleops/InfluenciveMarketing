import Link from "next/link";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Button } from "@/components/ui/Button";
import type { CapabilityLayer } from "@/content/capabilities";
import s from "./CapabilitiesHero.module.css";

type Link2 = { label: string; href: string };

/** Capabilities: the twelve under the six questions they answer, each a link to the page that goes into it. */
export function CapabilitiesHero({ title, lead, layers, primary, secondary }: { title: [string, string]; lead: string; layers: CapabilityLayer[]; primary: Link2; secondary?: Link2 }) {
  return (
    <section aria-labelledby="page-title" className={s.hero}>
      <div className="container">
        <HeroCrumbs crumbs={[{ name: "Capabilities", path: "/capabilities" }]} className={s.crumbs} />
        <div className={s.block}>
          <h1 id="page-title" className={s.title}>
            <span>{title[0]}</span> <span>{title[1]}</span>
          </h1>
          <div className={s.side}>
            <p className={s.lead}>{lead}</p>
            <div className={s.ctas}>
              <Button href={primary.href} arrow>
                {primary.label}
              </Button>
              {secondary && (
                <Button href={secondary.href} variant="secondary" className={s.ghost}>
                  {secondary.label}
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className={s.spec}>
          {layers.map((l) => (
            <div key={l.id} className={s.layer} role="group" aria-labelledby={`ask-${l.id}`}>
              <p id={`ask-${l.id}`} className={s.ask}>
                {l.question}
              </p>
              {l.capabilities.map((c) => (
                <Link key={c.name} href={c.href} className={s.cell}>
                  <span className={s.capName}>{c.name}</span>
                  <span className={s.scope}>{c.scope.map((x, i) => (i ? x.replace(/^[A-Z](?=[a-z])/, (m) => m.toLowerCase()) : x)).join(", ")}</span>
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
