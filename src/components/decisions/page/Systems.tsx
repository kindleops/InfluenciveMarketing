import Link from "next/link";
import { MANAGED, READINESS_LABEL, SYSTEMS, type BusinessSystem } from "@/content/offerings";
import { Plus } from "@/components/optic/Plus";
import o from "@/components/optic/optic.module.css";
import { serviceBySlug } from "@/seo/registry";
import { OpenNamed } from "./OpenNamed";
import s from "./systems.module.css";

/*
 * The ten business systems on /solutions, in the two groups that matter to a
 * buyer: what can start now, and what is agreed first. A row is the system's
 * name and the problem it ends; it opens on the parts in build order, the
 * services it is built from (each linked to its page) and the managed
 * service that usually follows. Anchored by slug
 * (/solutions#customer-acquisition), which opens the row.
 */
const GROUPS = ["available", "by_arrangement"] as const;

/** The content file is shared and partly in UK spelling; this page is in US spelling. */
const us = (t: string) => t.replace(/Enquir/g, "Inquir").replace(/enquir/g, "inquir").replace(/organis/g, "organiz").replace(/programme/g, "program").replace(/optimis/g, "optimiz");

export function Systems() {
  return (
    <div className={s.groups}>
      <OpenNamed />
      {GROUPS.map((g) => (
        <section key={g} aria-labelledby={`systems-${g}`}>
          <h3 id={`systems-${g}`} className={o.lede}>
            {READINESS_LABEL[g]}
          </h3>
          <div className={s.list}>
            {SYSTEMS.filter((x) => x.readiness === g).map((x) => (
              <System key={x.slug} of={x} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function System({ of: x }: { of: BusinessSystem }) {
  const next = MANAGED.find((m) => m.slug === x.followOn[0]);
  const services = x.services.map((slug) => serviceBySlug(slug)).filter((v) => v !== undefined);
  return (
    <article id={x.slug} className={s.system} aria-labelledby={`${x.slug}-name`}>
      <details>
        <summary>
          <h4 id={`${x.slug}-name`} className={o.title}>
            {x.name}
          </h4>
          <p className={o.body}>{us(x.problem)}</p>
          <Plus />
        </summary>
        <div className={s.inside}>
          <ol role="list" className={s.parts}>
            {x.parts.map((p) => (
              <li key={p.name}>
                <b>{p.name}</b> {us(p.detail)}
              </li>
            ))}
          </ol>
          <div className={s.links}>
            {x.dependsOn && <p>{us(x.dependsOn)}</p>}
            <p>Built from</p>
            <ul role="list">
              {services.map((v) => (
                <li key={v.slug}>
                  <Link href={`/services/${v.slug}`} className={o.link}>
                    {v.name}
                  </Link>
                </li>
              ))}
            </ul>
            {next && (
              <>
                <p>Afterwards</p>
                <Link href={`/managed-services#${next.slug}`} className={o.link}>
                  {us(next.name)}
                </Link>
              </>
            )}
          </div>
        </div>
      </details>
    </article>
  );
}
