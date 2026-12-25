import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { Library, ReadingClose, ReadingPage } from "@/components/reading/Parts";
import { Contents, Extract } from "@/components/reading/Pieces";
import { fmtDate } from "@/components/reading/Prose";
import { plateFor } from "@/components/reading/plates";
import { breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { allEntries, published } from "@/seo/registry";
import { textOf, wordCount } from "@/seo/quality";
import { pageMetadata } from "@/seo/site";

const description = "Practical guides to SEO audits, site migrations, attribution, landing pages and choosing an agency, with the checks and questions worth keeping.";
const lead = "What to do, in what order, and why, so you can make better decisions whether or not you work with us.";

export const metadata: Metadata = pageMetadata({ title: "Guides to SEO, Landing Pages and Attribution", description, path: "/guides" });

const LEVELS = [
  { level: "Foundational", note: "Where to start: the decisions that shape everything after them." },
  { level: "Intermediate", note: "The mechanics, for teams already doing the work." },
  { level: "Advanced", note: "For specialists running the system day to day." },
] as const;

/** Stands first, and lends the page its figure. A guide that opens on an instrument can't: on a contents page it would be a control that does nothing. */
const FIRST = "landing-page-optimization";

export default function GuidesHub() {
  const guides = [...published.guides].sort((a, b) => Number(b.slug === FIRST) - Number(a.slug === FIRST));
  const minutes = (body: Parameters<typeof textOf>[0]) => Math.max(1, Math.round(wordCount(textOf(body)) / 230));
  const updated = guides
    .map((g) => g.updated)
    .sort()
    .at(-1);
  const library = allEntries();
  const trail = [
    { name: "Home", path: "/" },
    { name: "Guides", path: "/guides" },
  ];
  const groups = LEVELS.map(({ level, note }) => ({
    id: level.toLowerCase(),
    title: level,
    note,
    items: guides.filter((g) => g.level === level).map((g) => ({ slug: g.slug, href: `/guides/${g.slug}`, title: g.title, dek: g.dek, meta: [`${minutes(g.body)} min read`, `Updated ${fmtDate(g.updated)}`] })),
  }));
  const first = groups.flatMap((g) => g.items)[0];
  return (
    <ReadingPage>
      <JsonLd data={collectionLd({ name: "Guides", description: lead, path: "/guides", items: published.guides.map((g) => ({ name: g.title, path: `/guides/${g.slug}` })) })} />
      <JsonLd data={breadcrumbLd(trail)} />
      <Contents trail={trail} title="Guides to SEO, landing pages, attribution and choosing an agency" about={[lead]} meta={[`${guides.length} guides`, ...(updated ? [`Updated ${fmtDate(updated)}`] : [])]} groups={groups} />
      {first && (
        <Extract from={first}>{plateFor("guide", first.slug, true)}</Extract>
      )}
      <Library pictured entries={library.filter((e) => e.kind === "playbook" || e.kind === "research")} />
      <ReadingClose day title="Rather have it done for you" lead="Tell us what you would hand over. We reply with what we would do first, and why." />
    </ReadingPage>
  );
}
