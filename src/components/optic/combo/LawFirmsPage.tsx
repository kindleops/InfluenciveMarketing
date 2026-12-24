import type { Metadata } from "next";
import { preload } from "react-dom";
import { Gradient } from "@/components/decisions/gradient/Gradient";
import { Page as SitePage } from "@/components/decisions/flagship/web/Page";
import { Wall } from "@/components/decisions/flagship/web/Wall";
import wall from "@/components/decisions/flagship/web/web.module.css";
import env from "@/components/decisions/material/environments.module.css";
import { JsonLd } from "@/components/seo/JsonLd";
import { CHAPTERS } from "@/content/commercial/chapters";
import type { AnnotateVisual, CompareVisual, RouteVisual, Run } from "@/content/commercial/chapters/types";
import { DISCIPLINE_NEED } from "@/seo/accents";
import { breadcrumbLd, faqLd, serviceLd } from "@/seo/jsonld";
import { combosFor, comboTitle, industryBySlug, publishedCombos, resolveRelated, serviceBySlug } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";
import { Close, Onward, Optic, Questions, Room, type LinkGroup } from "../Optic";
import o from "../optic.module.css";
import { Findings, type Finding, type FormWords, type IntakeWords, type StatementWords } from "./Findings";
import { Morning } from "./Morning";
import { Opening } from "./Opening";
import { Pleading } from "./Pleading";
import { edition, en, es, type Edition } from "./site";
import open from "./opening.module.css";
import w from "./wall.module.css";

/*
 * /services/web-design/law-firms. One firm's website, at life size and in
 * use: its clients read it and write to it at night, the firm runs it by
 * day. The words come from the published entry; the firm is an example.
 */

const SERVICE = "web-design";
const INDUSTRY = "law-firms";
const PATH = `/services/${SERVICE}/${INDUSTRY}`;

const combo = () => publishedCombos.find((c) => c.service === SERVICE && c.industry === INDUSTRY)!;

export function lawFirmsMetadata(): Metadata {
  const c = combo();
  return pageMetadata({ title: c.metaTitle, description: c.metaDescription, path: PATH });
}

const NONE = new Set<string>();
/** One page of the example site, drawn by the site's own template. */
function Drawn({ of, id }: { of: Edition; id: string }) {
  return <SitePage page={of.page(id)} site={of.site} tk={of.tk} hot={NONE} phone={false} />;
}

const said = (r: Run) => (typeof r === "string" ? r : "del" in r ? r.del : "ins" in r ? r.ins : r.hi);

/** The words on the three objects, from the page's own entry. */
function wordsOf() {
  const chapters = CHAPTERS[`${SERVICE}/${INDUSTRY}`];
  const [a, b, c] = chapters.map((x) => x.visual) as [CompareVisual, RouteVisual, AnnotateVisual];
  const after = a.after.runs.map(said).filter((x) => x.trim());
  const form: FormWords = { of: a.artifact, oldTitle: a.before.title!, oldTo: a.before.runs.map(said).join(""), title: a.after.title!, ask: after[0], legal: after[1], later: a.note! };
  const intake: IntakeWords = { of: b.title!, labels: b.labels!, doors: b.sources, against: b.decision.label, before: b.decision.line!, queue: b.outcomes[0], mailbox: b.outcomes[1], details: b.outcomes[2] };
  const lines = c.excerpt.map((x) => x.runs.map(said).join(""));
  const statement: StatementWords = { of: c.doc, line: { en: lines[0], es: lines[1] }, results: lines[2], notes: c.notes.map(({ who, text }) => ({ who, text })) };
  const findings = chapters.map(({ kicker, title, body }) => ({ kicker, title, body })) as [Finding, Finding, Finding];
  return { findings, words: { form, intake, statement } };
}

/** Three pages the template makes: two the firm has, and one it has not written yet. */
const LEAVES = [
  { name: "Home", en: { title: en.home.title, lead: en.home.lead }, es: { title: es.home.title, lead: es.home.lead } },
  {
    name: "Work permits",
    en: { title: en.list.entries[0].name, lead: en.list.entries[0].line },
    es: { title: es.list.entries[0].name, lead: es.list.entries[0].line },
  },
  {
    name: "Next year’s page",
    en: { title: "I lost my green card", lead: "How to replace it, and what to carry until the new one comes." },
    es: { title: "Perdí mi tarjeta de residencia", lead: "Cómo reemplazarla, y qué llevar hasta que llegue la nueva." },
  },
];

/** What each measure tells the firm, in the order of the entry's own list. */
const TELLS = ["show which pages bring people in.", "show whether the form asks for enough.", "show how long a reader waits and who is shut out.", "shows whether the templates do their job."];

/** Names in running text: words in capitals or with a figure (SEO, SaaS, B2B) keep them. */
const lower = (name: string) =>
  name
    .split(" ")
    .map((x) => (/[A-Z].*[A-Z]|\d/.test(x) ? x : x.toLowerCase()))
    .join(" ");
const sentence = (name: string) => name[0].toUpperCase() + lower(name).slice(1);

export function LawFirmsPage() {
  const c = combo();
  const service = serviceBySlug(SERVICE)!;
  const ind = industryBySlug(INDUSTRY)!;
  const start = `/start?need=${DISCIPLINE_NEED[service.discipline]}&from=${PATH}`;
  const trail = [
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
    { name: service.name, path: `/services/${service.slug}` },
    { name: ind.name, path: PATH },
  ];
  const english = edition(en);
  const spanish = edition(es);
  const note = en.jobs.fact;
  const { findings, words } = wordsOf();
  // The photograph on the firm's home page, in the first screen.
  preload("/services/web/office-wide.webp", { as: "image", fetchPriority: "high" });

  // Each link once. The heading says what a group has in common, and a link only what is its own.
  const work = combosFor({ industry: ind.slug }).filter((x) => x.service !== service.slug);
  const trades = combosFor({ service: service.slug }).filter((x) => x.industry !== ind.slug);
  const reading = ({ guides, playbooks }: { guides?: string[]; playbooks?: string[] }) => resolveRelated({ guides, playbooks }, PATH).map((e) => ({ label: sentence(e.title.split(": ")[0].replace(/^The /, "")), href: e.path }));
  const groups: LinkGroup[] = [
    {
      label: `More for ${lower(ind.name)}`,
      links: [
        { label: `Marketing for ${lower(ind.name)}`, href: `/industries/${ind.slug}` },
        ...work.map((x) => ({ label: sentence(serviceBySlug(x.service)!.name), href: `/services/${x.service}/${x.industry}` })),
        ...reading(ind.related),
      ],
    },
    {
      label: "More web design",
      links: [
        { label: "The full service", href: `/services/${service.slug}` },
        ...trades.map((x) => ({ label: sentence(industryBySlug(x.industry)!.name), href: `/services/${x.service}/${x.industry}` })),
        ...reading(service.related),
      ],
    },
  ];

  return (
    <>
      <JsonLd data={serviceLd({ name: comboTitle(c), description: c.metaDescription, path: PATH, serviceType: service.name, audience: ind.name })} />
      <JsonLd data={breadcrumbLd(trail)} />
      <JsonLd data={faqLd(c.faqs)} />
      <Optic>
        <Opening
          trail={trail}
          start={start}
          note={{ from: note.from, day: note.day, text: note.note }}
          en={[<Drawn key="work-permits" of={english} id="work-permits" />, <Drawn key="home" of={english} id="home" />]}
          es={[<Drawn key="work-permits" of={spanish} id="work-permits" />, <Drawn key="home" of={spanish} id="home" />]}
        />

        <section id="wall" className={`${env.daybreak} ${wall.root} ${w.root}`} aria-labelledby="wall-title">
          <Gradient seed={0.47} className={wall.light} />
          <h2 id="wall-title" className={o.headline}>
            <span>When an attorney goes on leave,</span> <span>every page knows</span>
          </h2>
          <Wall site={en} />
          <p className={`${o.fine} ${w.stated}`}>Example business · simulated site</p>
        </section>

        <Findings
          title={`What changes about ${lower(service.name.replace(/ & .*/, ""))} for ${lower(ind.name)}`}
          findings={findings}
          measures={c.measures.map((what, i) => ({ what, tells: TELLS[i], pause: what.includes(",") }))}
          matters={{ en: en.list.entries.map((x) => x.name), es: es.list.entries.map((x) => x.name) }}
          words={words}
          leaves={LEAVES}
        />

        {/* The form and the template, the entry's first two steps, are shown working above. */}
        <Pleading starts={c.priorities.slice(2)} faults={[c.pitfalls[2], c.pitfalls[1]]} />

        <Room ground="void" className={w.quiet} aria-labelledby="faq-title">
          <Questions faqs={c.faqs} />
          <div className={w.onward}>
            <Onward groups={groups} />
          </div>
        </Room>

        <Close
          title="Show us what a new client sees first"
          lead="Send the address of your site and the practice page that matters most to you. Leave out anything about a client."
          href={start}
          className={`${open.place} ${open.close}`}
          object={<Morning sheets={[<Drawn key="work-permits" of={english} id="work-permits" />, <Drawn key="home" of={english} id="home" />]} note={{ by: `${note.from}, ${note.day}`, text: note.note }} />}
        />
      </Optic>
    </>
  );
}
