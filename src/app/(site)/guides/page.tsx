import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { Onward } from "@/components/reading/Onward";
import { Masthead, ReadingClose, ReadingPage } from "@/components/reading/Parts";
import { fmtDate } from "@/components/reading/Prose";
import { Contents, Shelf } from "@/components/reading/Shelf";
import { coverFor } from "@/components/reading/plates";
import { breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { allEntries, published } from "@/seo/registry";
import { textOf, wordCount } from "@/seo/quality";
import { pageMetadata } from "@/seo/site";

const description = "Practical guides to SEO, migrations, attribution, landing pages and choosing an agency — written by the people who do the work, with no filler.";
const lead = "Explanations of the mechanics behind modern marketing — what to do, in what order, and why — so you can make better decisions whether or not you work with us.";

export const metadata: Metadata = pageMetadata({ title: "Guides", description, path: "/guides" });

const LEVELS = [
  { level: "Foundational", note: "Where to start: the decisions that shape everything after them." },
  { level: "Intermediate", note: "The mechanics, for teams already doing the work." },
  { level: "Advanced", note: "For specialists running the system day to day." },
] as const;

export default function GuidesHub() {
  const guides = published.guides;
  const minutes = (body: Parameters<typeof textOf>[0]) => Math.max(1, Math.round(wordCount(textOf(body)) / 230));
  const updated = guides.map((g) => g.updated).sort().at(-1);
  const library = allEntries();
  const groups = LEVELS.map(({ level, note }) => ({
    id: level.toLowerCase(),
    title: level,
    note,
    items: guides
      .filter((g) => g.level === level)
      .map((g) => ({
        href: `/guides/${g.slug}`,
        title: g.title,
        dek: g.dek,
        minutes: minutes(g.body),
        meta: ["Guide", `${minutes(g.body)} min read`],
        cover: coverFor("guide", g.slug, true),
        cta: "Read the guide",
      })),
  }));
  return (
    <ReadingPage>
      <JsonLd data={collectionLd({ name: "Guides", description: lead, path: "/guides", items: guides.map((g) => ({ name: g.title, path: `/guides/${g.slug}` })) })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Guides", path: "/guides" }])} />
      <Masthead
        trail={[{ name: "Home", path: "/" }, { name: "Guides" }]}
        kicker={[<b key="k">Guides</b>]}
        title="Know how it actually works."
        dek={lead}
        meta={[`${guides.length} guides`, ...(updated ? [`Updated ${fmtDate(updated)}`] : [])]}
        figure={<Contents title="In the guides" groups={groups.map((g) => ({ title: g.title, items: g.items.map((i) => ({ href: i.href, title: i.title, meta: `${i.minutes} min` })) }))} />}
      />
      <Shelf
        label="Guides by level"
        groups={groups}
      />
      <Onward title="Also in the library" id="library" entries={library.filter((e) => e.kind === "playbook" || e.kind === "research")} />
      <ReadingClose title="Rather have it done for you?" lead="Tell us where things stand. We reply with what we would do first, and why." />
    </ReadingPage>
  );
}
