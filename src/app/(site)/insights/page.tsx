import type { Metadata } from "next";
import { pageMetadata } from "@/seo/site";
import { insights } from "@/content/insights";
import { JsonLd } from "@/components/seo/JsonLd";
import { Onward } from "@/components/reading/Onward";
import { Masthead, ReadingClose, ReadingPage } from "@/components/reading/Parts";
import { fmtDate } from "@/components/reading/Prose";
import { Contents, Shelf } from "@/components/reading/Shelf";
import { coverFor } from "@/components/reading/plates";
import { breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { allEntries } from "@/seo/registry";

export const metadata: Metadata = pageMetadata({
  title: "Essays on AI, Automation and the Web",
  description: "Essays on AI in daily operations, disconnected marketing stacks, and what a company website should do.",
  path: "/insights",
});

const lead = "Written for the people who decide what to automate, which tools to keep, and what the company’s website is for.";

export default function InsightsPage() {
  const sorted = [...insights].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <ReadingPage>
      <JsonLd data={collectionLd({ name: "Insights", description: lead, path: "/insights", items: sorted.map((a) => ({ name: a.title, path: `/insights/${a.slug}` })) })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Insights", path: "/insights" }])} />
      <Masthead
        trail={[{ name: "Home", path: "/" }, { name: "Insights" }]}
        title="Essays on AI, marketing stacks and the web"
        dek={lead}
        meta={[`${sorted.length} essays`]}
        figure={<Contents title="The essays" groups={[{ title: "Newest first", items: sorted.map((a) => ({ href: `/insights/${a.slug}`, title: a.title, meta: a.category })) }]} />}
      />
      <Shelf
        label="Every essay"
        groups={[
          {
            id: "essays",
            title: "Essays",
            note: "Where the library shows the method, the essays argue the point of view behind it.",
            items: sorted.map((a) => ({
              href: `/insights/${a.slug}`,
              title: a.title,
              dek: a.dek,
              meta: [a.category, `${a.readingTime} read`, fmtDate(a.date)],
              cover: coverFor("insight", a.slug, true),
              cta: "Read the essay",
            })),
          },
        ]}
      />
      <Onward title="Guides and playbooks" id="library" entries={allEntries().filter((e) => e.kind === "guide" || e.kind === "playbook")} />
      <ReadingClose title="Want to talk it through?" lead="Tell us what you are weighing. We reply with how we would think about it for your business." />
    </ReadingPage>
  );
}
