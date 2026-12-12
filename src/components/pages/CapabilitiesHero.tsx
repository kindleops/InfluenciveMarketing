import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Button } from "@/components/ui/Button";
import type { CapabilityLayer } from "@/content/capabilities";
import s from "./CapabilitiesHero.module.css";

type Link2 = { label: string; href: string };

/**
 * Capabilities: the twelve set as specimens in their six layers, each a link
 * to its entry in the index below. A reading line crosses the sheet layer by
 * layer; the title sits in the sheet's title block.
 */
export function CapabilitiesHero({
  title,
  lead,
  layers,
  primary,
  secondary,
}: {
  title: [string, string];
  lead: string;
  layers: CapabilityLayer[];
  primary: Link2;
  secondary?: Link2;
}) {
  const count = layers.reduce((n, l) => n + l.capabilities.length, 0);
  return (
    <section aria-labelledby="page-title" className={s.hero}>
      <div className={`container ${s.sheet}`}>
        <div className={s.top}>
          <HeroCrumbs crumbs={[{ name: "Capabilities", path: "/capabilities" }]} className={s.crumbs} />
          <span className={s.mark} aria-hidden="true">
            Specimen sheet · <b>{String(layers.length).padStart(2, "0")}</b> layers · <b>{count}</b> capabilities
          </span>
        </div>

        <div className={s.block}>
          <div>
            <h1 id="page-title" className={s.title}>
              <span>{title[0]}</span> <span>{title[1]}</span>
            </h1>
          </div>
          <p className={s.leadM}>{lead}</p>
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

        <div className={s.spec}>
          {layers.map((l) => (
            <div key={l.id} className={s.layer} role="group" aria-label={`Layer ${l.index}: ${l.layer}`}>
              <p className={s.layerHead} aria-hidden="true">
                <b>{l.index}</b>
                <span>{l.layer}</span>
              </p>
              {l.capabilities.map((c, j) => (
                <a key={c.name} href={`#idx-${l.id}`} className={s.cell}>
                  <span className={s.code} aria-hidden="true">
                    {l.index}.{j + 1}
                  </span>
                  <span className={s.capName}>{c.name}</span>
                  <span className={s.capLine}>{c.line}</span>
                </a>
              ))}
            </div>
          ))}
        </div>

        <div className={s.legend}>
          <small>Legend</small>
          <p>{lead}</p>
        </div>
      </div>
    </section>
  );
}
