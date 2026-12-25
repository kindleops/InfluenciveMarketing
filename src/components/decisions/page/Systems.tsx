import Link from "next/link";
import { MANAGED, READINESS_LABEL, SYSTEMS } from "@/content/offerings";
import o from "@/components/optic/optic.module.css";
import { serviceBySlug } from "@/seo/registry";
import s from "./systems.module.css";

/*
 * The ten business systems on /solutions, grouped by what they do. Each is
 * a compact entry: the problem in the buyer's words, the parts in build
 * order, the services it is built from (each linked to its page), an
 * honest word on its readiness and the managed service that usually
 * follows. Anchored by slug (/solutions#customer-acquisition).
 */
const GROUPS = [
  { id: "build", label: "Build" },
  { id: "automate", label: "Automate" },
  { id: "grow", label: "Grow" },
] as const;

/** The content file is shared and partly in UK spelling; this page is in US spelling. */
const us = (t: string) => t.replace(/Enquir/g, "Inquir").replace(/enquir/g, "inquir").replace(/organis/g, "organiz").replace(/programme/g, "program").replace(/optimis/g, "optimiz");

export function Systems() {
  return (
    <div className={s.groups}>
      {GROUPS.map((g) => (
        <section key={g.id} className={s.group} aria-labelledby={`${g.id}-systems`}>
          <h3 id={`${g.id}-systems`} className={o.title}>
            {g.label}
          </h3>
          <div className={s.list}>
            {SYSTEMS.filter((x) => x.pillar === g.id).map((x) => {
              const next = MANAGED.find((m) => m.slug === x.followOn[0]);
              return (
                <article key={x.slug} id={x.slug} className={s.system} aria-labelledby={`${x.slug}-name`}>
                  <h4 id={`${x.slug}-name`} className={o.sub}>
                    {x.name}
                  </h4>
                  <p className={s.ready}>{READINESS_LABEL[x.readiness]}</p>
                  <p className={s.problem}>{us(x.problem)}</p>
                  {x.dependsOn && <p>{us(x.dependsOn)}</p>}
                  <p>
                    <span className="sr-only">Parts, in build order: </span>
                    {x.parts.map((p) => p.name).join(", ")}
                  </p>
                  <p className={s.linked}>
                    Built from{" "}
                    {x.services
                      .map((slug) => serviceBySlug(slug))
                      .filter((v) => v !== undefined)
                      .map((v, i, all) => (
                        <span key={v.slug}>
                          <Link href={`/services/${v.slug}`} className={o.link}>
                            {v.name}
                          </Link>
                          {i < all.length - 2 ? ", " : i === all.length - 2 ? " and " : ""}
                        </span>
                      ))}
                  </p>
                  {next && (
                    <p className={s.linked}>
                      Afterwards:{" "}
                      <Link href={`/managed-services#${next.slug}`} className={o.link}>
                        {us(next.name)}
                      </Link>
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
