import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { curly } from "@/components/reading/typeset";
import { JsonLd } from "@/components/seo/JsonLd";
import { PILLAR_PAGES, PILLARS, pillar, type PillarId } from "@/content/pillars";
import { getWork } from "@/content/work";
import { breadcrumbLd, faqLd, serviceLd } from "@/seo/jsonld";
import { published, serviceBySlug } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";
import { Fold } from "../Fold";
import { FilmOpening } from "../FilmOpening";
import { Opening } from "../Opening";
import { Close } from "../Optic";
import { Plus } from "../Plus";
import o from "../optic.module.css";
import { Photograph } from "./Plate";
import { object, plate } from "./plates";
import s from "./pillar.module.css";

/*
 * What /build, /automate and /grow have in common: the facts, the way in and
 * the last word. How the rooms between are composed is each page's own.
 * The copy lives in src/content/pillars.ts.
 */

const SERVICE_TYPE = { build: "Software engineering", automate: "AI agents and workflow automation", grow: "Growth marketing" } as const;
const START_LABEL = { build: "Start building", automate: "Start automating", grow: "Start growing" } as const;

export const pillarMetadata = (id: PillarId) => pageMetadata({ title: PILLAR_PAGES[id].metaTitle, description: PILLAR_PAGES[id].metaDescription, path: `/${id}` });

const start = (id: PillarId) => `/start?pillar=${id}`;

/** Only pages that are live are linked. */
function isLive(href: string) {
  const [, kind, slug] = href.match(/^\/(services|work)\/([^/#?]+)$/) ?? [];
  return kind === "services" ? !!serviceBySlug(slug) : kind === "work" ? !!getWork(slug) : true;
}

export function PillarLd({ id }: { id: PillarId }) {
  const p = pillar(id);
  const path = `/${id}`;
  return (
    <>
      <JsonLd data={serviceLd({ name: `${p.name}: ${SERVICE_TYPE[id]}`, description: PILLAR_PAGES[id].metaDescription, path, serviceType: SERVICE_TYPE[id] })} />
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: p.name, path },
        ])}
      />
      <JsonLd data={faqLd(PILLAR_PAGES[id].faqs)} />
    </>
  );
}

/** The photograph, the pillar's name as large as the page allows, and its promise in the same breath. */
export function Way({ id, still, alt, note, place }: { id: PillarId; still: string; alt: string; note?: ReactNode; place?: "middle" | "low" }) {
  const p = pillar(id);
  const way = {
    id: "page-title",
    lead: p.plain.split(/(?<=\.)\s/)[0],
    trail: [
      { name: "Home", path: "/" },
      { name: p.name, path: `/${id}` },
    ],
    href: start(id),
    action: START_LABEL[id],
    aside: { label: "How a project runs", href: "#process" },
  };
  const promise = p.promise.replace(/\.$/, "");
  const picture = object(still, alt);
  if (!picture) return <FilmOpening {...way} title={[p.name, promise]} className={s.bare} stage={false}>{null}</FilmOpening>;
  return (
    <Opening
      {...way}
      {...picture}
      className={s.way}
      place={place}
      measure={30}
      note={note}
      title={
        <>
          <span className={s.name} data-long={p.name.length > 6 ? "" : undefined}>
            {p.name}
          </span>{" "}
          <span className={s.promise} data-narrow={id === "grow" ? "" : undefined}>
            {promise}
          </span>
        </>
      }
    />
  );
}

/** A service: its picture and its words, each placed by the page. */
export function service(id: PillarId, slug: string, still: string, more: string) {
  const href = `/services/${slug}`;
  const entry = pillar(id).services.find((x) => x.href === href);
  if (!entry || !isLive(href)) return undefined;
  return { href, name: entry.label, when: PILLAR_PAGES[id].serviceNotes[href], more, plate: plate(still) };
}
export type Service = NonNullable<ReturnType<typeof service>>;

/** One scene. The whole of it is the link. `heading`: h2 where it stands before its room's own heading. */
export function Scene({ of, className, tall, words, ground, heading: Heading = "h3" }: { of: Service | undefined; className?: string; tall?: string; words?: string; ground?: "void" | "porcelain"; heading?: "h2" | "h3" }) {
  if (!of) return null;
  return (
    <article className={[s.scene, className].filter(Boolean).join(" ")} data-ground={ground} data-bare={of.plate ? undefined : ""}>
      {of.plate && <Photograph plate={of.plate} tall={tall} className={s.photo} />}
      <div className={[s.words, words].filter(Boolean).join(" ")}>
        <Heading className={o.headline}>{of.name}</Heading>
        <p className={o.lede}>{of.when}</p>
        <Link href={of.href} className={`${o.link} ${s.more}`}>
          {of.more}
        </Link>
      </div>
    </article>
  );
}

/** What people tell us, and where we would start. Three settings of one conversation. */
export function Talk({ id, set, children }: { id: PillarId; set: "under" | "offset" | "beside"; children?: ReactNode }) {
  const answers = PILLAR_PAGES[id].questionAnswers;
  return (
    <div className={`${o.wrap} ${s.talk}`} data-set={set}>
      <h2 id="brought-title" className={o.title}>
        What people tell us, and where we would start
      </h2>
      <ul role="list" className={s.said}>
        {pillar(id).questions.map((q, i) => (
          <li key={q}>
            <h3 className={o.headline}>“{curly(q)}”</h3>
            <p className={o.lede}>{curly(answers[i])}</p>
          </li>
        ))}
      </ul>
      {children}
    </div>
  );
}

/** How the three pillars work together, with the two links. */
export function Together({ id, className }: { id: PillarId; className?: string }) {
  const others = PILLARS.filter((x) => x.id !== id);
  return (
    <div id="connects" className={[s.together, className].filter(Boolean).join(" ")}>
      <h2 className={o.sub}>{`How ${pillar(id).name} works with ${others.map((x) => x.name).join(" and ")}`}</h2>
      <p className={o.title}>
        {PILLAR_PAGES[id].together.split(/[{}]/).map((part) => {
          const to = others.find((x) => x.name === part);
          return to ? (
            <Link key={part} href={`/${to.id}`} className={o.link}>
              {part}
            </Link>
          ) : (
            part
          );
        })}
      </p>
    </div>
  );
}

/** What the pillar covers: a table on a desktop, one line to open on a phone, where the photographs above have named the services. */
export function Covers({ id, title, set }: { id: PillarId; title: string; set: "table" | "beside" }) {
  const { covers, footing } = PILLAR_PAGES[id];
  return (
    <div className={`${o.wrap} ${s.covers}`} data-set={set}>
      <Fold id="covers" title={title} className={o.headline} bare>
        <ul role="list" className={s.areas}>
          {covers.map((c) => (
            <li key={c.title}>
              <h3 className={o.title}>{c.title}</h3>
              <p className={o.body}>{c.text}</p>
            </li>
          ))}
        </ul>
        <p className={`${o.body} ${s.footing}`}>{footing}</p>
      </Fold>
    </div>
  );
}

export type Stage = { title: string; hold: string; detail: string };
export const stages = (id: PillarId): Stage[] => PILLAR_PAGES[id].process;

/** One stage on the drawn line: its name, what you hold when it ends, and what happens in it. */
export function StageText({ of }: { of: Stage }) {
  return (
    <>
      <h3 className={`${o.title} ${s.stage}`}>{of.title}</h3>
      <div className={s.told}>
        <p className={`${o.sub} ${s.hold}`}>{of.hold}</p>
        <p className={o.body}>{of.detail}</p>
      </div>
    </>
  );
}

/** The questions, the answers worth reading and where to go next, in one room. */
export function Asks({ id, set }: { id: PillarId; set: "left" | "right" | "under" }) {
  const p = pillar(id);
  const copy = PILLAR_PAGES[id];
  const answers = copy.answers.map((slug) => published.answers.find((a) => a.slug === slug)).filter((a) => a !== undefined);
  const groups = [
    { label: "Answers worth reading first", links: [...answers.map((a) => ({ label: a.question, href: `/answers/${a.slug}` })), { label: "All answers", href: "/answers" }] },
    { label: `More on ${p.name}`, links: copy.links.filter((x) => isLive(x.href)) },
  ];
  return (
    <div className={`${o.wrap} ${s.asks}`} data-set={set}>
      <h2 id="faq-title" className={o.headline}>
        What people ask about {p.name}
      </h2>
      <div className={s.faqs}>
        {copy.faqs.map((f, i) => (
          <details key={f.q} className={o.ask} open={i === 0}>
            <summary>
              {f.q}
              <Plus />
            </summary>
            <p>{f.a}</p>
          </details>
        ))}
        <p className={`${o.body} ${s.else}`}>
          A question of your own can go to{" "}
          <Link href="/intelligence" className={o.link}>
            Ask Intelligence
          </Link>{" "}
          or{" "}
          <Link href={`/start?from=${id}`} className={o.link}>
            straight to us
          </Link>
          .
        </p>
      </div>
      <div className={s.onward}>
        <Fold id="more" title="Keep reading" className={`${o.title} ${o.onwardTitle}`} bare>
          <div className={o.onward}>
            {groups.map((g) => (
              <nav key={g.label} aria-label={g.label}>
                <h3>{g.label}</h3>
                <ul role="list">
                  {g.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </Fold>
      </div>
    </div>
  );
}

export function Last({ id, title, sun }: { id: PillarId; title: string; sun: number }) {
  const { name } = pillar(id);
  return (
    <Close
      title={title}
      sun={sun}
      href={start(id)}
      action={START_LABEL[id]}
      className={s.last}
      lead={`Tell us what is slowing the business down. If ${name} is the right place to begin, we’ll say so, and if another pillar comes first, we’ll say that too.`}
    >
      <Link href="/architect" className={o.link}>
        Plan it with Project Architect
      </Link>
    </Close>
  );
}

export const step = (i: number, more?: CSSProperties) => ({ "--i": i, ...more }) as CSSProperties;
