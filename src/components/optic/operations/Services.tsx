"use client";

import { useEffect, useState } from "react";
import { MANAGED, READINESS_LABEL, type ManagedService } from "@/content/offerings";
import o from "../optic.module.css";
import { Plus } from "../Plus";
import s from "./services.module.css";

/*
 * Fourteen services as one large table in three groups: the service, what is
 * watched and what it includes. The rhythm is the same for all of them, so it
 * is said once, above. On a phone a service is its name and a sentence, and
 * the rest opens under it; a link to a service finds it open, and without
 * script they all stand open.
 */

type Group = { id: string; title: string; services: string[] };

const GROUPS: Group[] = [
  {
    id: "build",
    title: "Software that stays current and secure",
    services: ["edge-operations", "application-care", "security-care"],
  },
  {
    id: "automate",
    title: "Automations and AI that keep working",
    services: ["automation-operations", "ai-operations", "managed-agents"],
  },
  {
    id: "grow",
    title: "Growth channels, worked every month",
    services: ["seo-program", "ai-visibility-monitoring", "local-listings", "paid-media-management", "conversion-program", "lifecycle-program", "content-social", "analytics-reporting"],
  },
];

const HEADS = ["What we watch", "What it includes"];

/** What the common rhythm does not say. */
const TERMS: Record<string, string> = {
  "seo-program": "Starts with a fixed-scope audit.",
  "paid-media-management": "A monthly retainer.",
  "conversion-program": "A monthly retainer.",
};

function Service({ m }: { m: ManagedService }) {
  const [open, setOpen] = useState<boolean>();
  useEffect(() => {
    const named = () => window.location.hash === `#${m.slug}` && setOpen(true);
    const raf = requestAnimationFrame(named);
    window.addEventListener("hashchange", named);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", named);
    };
  }, [m.slug]);
  const byArrangement = m.readiness !== "available";
  return (
    <article className={s.service} id={m.slug} aria-labelledby={`${m.slug}-name`} data-open={open}>
      <div className={s.name}>
        <h3 id={`${m.slug}-name`} className={o.title}>
          {m.name}
        </h3>
        <p className={o.body}>{m.summary}</p>
        {TERMS[m.slug] && <p className={o.body}>{TERMS[m.slug]}</p>}
        {byArrangement && (
          <p className={s.terms}>
            {READINESS_LABEL[m.readiness]}. {m.dependsOn}
          </p>
        )}
        <button type="button" aria-expanded={!!open} aria-controls={`${m.slug}-more`} aria-labelledby={`${m.slug}-name`} onClick={() => setOpen(!open)}>
          <Plus />
        </button>
      </div>
      <dl id={`${m.slug}-more`} className={s.more}>
        <div>
          <dt>
            <span>{HEADS[0]}</span>
          </dt>
          <dd>{m.watch}</dd>
        </div>
        <div>
          <dt>
            <span>{HEADS[1]}</span>
          </dt>
          {m.includes.map((x) => (
            <dd key={x}>{x}</dd>
          ))}
        </div>
      </dl>
    </article>
  );
}

export function Services() {
  return (
    <div className={o.wrap}>
      <p className={`${o.title} ${s.rhythm}`}>Automatic checks run all month and alert a named person when one fails. The work follows a monthly schedule, and every month ends with a written report.</p>
      {GROUPS.map((g) => (
        <section key={g.id} id={g.id} className={s.group} aria-labelledby={`${g.id}-title`}>
          <h2 id={`${g.id}-title`} className={o.headline}>
            {g.title}
          </h2>
          <p className={s.heads} aria-hidden="true">
            {HEADS.map((h) => (
              <span key={h}>{h}</span>
            ))}
          </p>
          {g.services.map((slug) => {
            const m = MANAGED.find((x) => x.slug === slug);
            return m ? <Service key={slug} m={m} /> : null;
          })}
        </section>
      ))}
    </div>
  );
}
