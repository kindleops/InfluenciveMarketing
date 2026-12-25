import type { IndustryPage as Entry } from "@/content/commercial/types";
import { notFound } from "next/navigation";
import { answersForIndustry, combosFor, comboTitle, industryBySlug, published, resolveRelated, sentence, type Kind } from "@/seo/registry";
import type { Ground, LinkGroup } from "../Optic";
import { INDUSTRY_STILL, photograph } from "../stills";

/*
 * What an industry page reads from its entry in the registry, whatever the
 * page looks like: nothing here is worded twice.
 */

/** "A lead is a phone call." + "A case is a signed agreement." is one sentence in two lines, without its periods; a line that only ran on stays whole. */
const linesOf = ([a, b]: readonly [string, string]) => (/\.$/.test(a) ? [a.replace(/\.$/, ","), `${b.charAt(0).toLowerCase()}${b.slice(1)}`] : [`${a} ${b}`]).map((x) => x.replace(/\.$/, ""));

const PARTS = /(?<=[.?!])\s+(?=[A-Z])/;
/** What the people an industry page is for are called, in the middle of a sentence. */
const WHO: Record<string, string> = {
  "law-firms": "law firms",
  "dental-medical-practices": "practices",
  ecommerce: "online stores",
  healthcare: "clinics",
  "home-services": "contractors",
  "b2b-saas": "software companies",
  fintech: "fintech companies",
  "multi-location": "multi-location brands",
  "professional-services": "professional firms",
  "real-estate": "brokerages",
};

/** The first n sentences of a text, and the rest of it. */
export function begin(text: string, n = 1) {
  const all = text.split(PARTS);
  return { first: all.slice(0, n).join(" "), rest: all.slice(n).join(" ") };
}

/** "Weeks 1–3: Follow a lead to a signature" as weeks and words. */
export function weeksOf(title: string) {
  const m = title.match(/^Weeks?\s+(\d+)(?:\s*[–-]\s*(\d+))?:\s*(.+)$/);
  return m ? { from: +m[1], to: +(m[2] ?? m[1]), name: m[3] } : { from: 1, to: 13, name: title };
}

/** The grounds of the rooms in order: each call gives the one the room before it did not have. */
export function turns(first: Ground) {
  let at = first;
  return (): Ground => (at = at === "void" ? "porcelain" : "void");
}

/* The links each industry page owes the rest of the site. */
function linksOf(p: Entry, path: string): LinkGroup[] {
  const related = resolveRelated(p.related, path);
  const of = (...kinds: Kind[]) => related.filter((e) => kinds.includes(e.kind)).map((e) => ({ label: e.title, href: e.path }));
  const name = sentence(p.name);
  return [
    { label: `Services for ${name}`, links: combosFor({ industry: p.slug }).map((c) => ({ label: comboTitle(c), href: `/services/${c.service}/${c.industry}` })) },
    { label: "Services and industries", links: [...of("service", "industry"), { label: "All industries", href: "/industries" }] },
    { label: "Reading and tools", links: [...of("solution", "use-case", "compare", "alternative", "guide", "playbook", "research", "insight", "work", "answer"), { label: "All answers", href: "/answers" }, { label: "Ask Intelligence", href: "/intelligence" }] },
    { label: `Key markets for ${name}`, links: published.locations.filter((m) => m.sectors.some((x) => x.industry === p.slug)).map((m) => ({ label: m.city, href: `/locations/${m.slug}` })) },
  ];
}

/** Everything an industry page needs, read once. */
export function readIndustry(slug: string) {
  const p = industryBySlug(slug);
  if (!p) notFound();
  const path = `/industries/${p.slug}`;
  return {
    p,
    path,
    name: sentence(p.name),
    who: WHO[p.slug] ?? sentence(p.name),
    title: linesOf(p.hero.title),
    /** The picture of its opening, once it is taken. */
    still: photograph(INDUSTRY_STILL[p.slug]),
    trail: [
      { name: "Home", path: "/" },
      { name: "Industries", path: "/industries" },
      { name: p.name, path },
    ],
    start: `/start?from=${path}`,
    answers: answersForIndustry(p.slug).slice(0, 6),
    links: linksOf(p, path),
  };
}
export type Industry = ReturnType<typeof readIndustry>;
