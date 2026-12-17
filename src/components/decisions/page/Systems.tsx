import Link from "next/link";
import { MANAGED, READINESS_LABEL, SYSTEMS } from "@/content/offerings";
import { serviceBySlug } from "@/seo/registry";
import s from "./lower.module.css";

/*
 * The ten business systems on /solutions, grouped by what they do. Each is
 * a compact entry: the problem in the buyer's words, the parts in build
 * order, the services it is built from (each linked to its page), an
 * honest readiness label and the managed service that usually follows. Anchored by slug (/solutions#customer-acquisition).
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
    <div className={s.sysGroups}>
      {GROUPS.map((g) => (
        <div key={g.id} className={s.sysGroup}>
          <p className={s.sysGroupLabel}>{g.label}</p>
          <div className={s.sysList}>
            {SYSTEMS.filter((x) => x.pillar === g.id).map((x) => {
              const next = MANAGED.find((m) => m.slug === x.followOn[0]);
              return (
                <article key={x.slug} id={x.slug} className={s.sys} aria-labelledby={`${x.slug}-name`}>
                  <header className={s.sysHead}>
                    <h3 id={`${x.slug}-name`}>{x.name}</h3>
                    <span className={s.sysReady} data-r={x.readiness}>
                      {READINESS_LABEL[x.readiness]}
                    </span>
                  </header>
                  <p className={s.sysProblem}>{us(x.problem)}</p>
                  {x.dependsOn && <p className={s.sysDepends}>{us(x.dependsOn)}</p>}
                  <p className={s.sysParts}>
                    <span className="sr-only">Parts, in build order: </span>
                    {x.parts.map((p) => p.name).join(" · ")}
                  </p>
                  <p className={s.sysBuilt}>
                    Built from{" "}
                    {x.services
                      .map((slug) => serviceBySlug(slug))
                      .filter((v) => v !== undefined)
                      .map((v, i, all) => (
                        <span key={v.slug}>
                          <Link href={`/services/${v.slug}`}>{v.name}</Link>
                          {i < all.length - 2 ? ", " : i === all.length - 2 ? " and " : ""}
                        </span>
                      ))}
                  </p>
                  {next && (
                    <p className={s.sysNext}>
                      Afterwards: <Link href={`/managed-services#${next.slug}`}>{us(next.name)}</Link>
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
