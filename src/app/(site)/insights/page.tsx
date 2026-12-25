import type { Metadata } from "next";
import { pageMetadata } from "@/seo/site";
import { insights } from "@/content/insights";
import { JsonLd } from "@/components/seo/JsonLd";
import { Library, Masthead, ReadingClose, ReadingPage } from "@/components/reading/Parts";
import { Pieces } from "@/components/reading/Pieces";
import { fmtDate } from "@/components/reading/Prose";
import { plateFor } from "@/components/reading/plates";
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
  const trail = [
    { name: "Home", path: "/" },
    { name: "Insights", path: "/insights" },
  ];
  return (
    <ReadingPage>
      <JsonLd data={collectionLd({ name: "Insights", description: lead, path: "/insights", items: sorted.map((a) => ({ name: a.title, path: `/insights/${a.slug}` })) })} />
      <JsonLd data={breadcrumbLd(trail)} />
      <Masthead trail={trail} title="Essays on AI, marketing stacks and the web" dek={lead} meta={[`${sorted.length} essays`]} />
      <Pieces
        label="Every essay"
        figure={sorted[0] && plateFor("insight", sorted[0].slug, true)}
        groups={[
          {
            id: "essays",
            title: "Essays",
            note: "Where the library shows the method, the essays argue the point of view behind it.",
            items: sorted.map((a) => ({ href: `/insights/${a.slug}`, title: a.title, dek: a.dek, meta: [a.category, `${a.readingTime} read`, fmtDate(a.date)] })),
          },
        ]}
      />
      <Library title="Guides and playbooks" entries={allEntries().filter((e) => e.kind === "guide" || e.kind === "playbook")} />
      <ReadingClose title="Talk it through with us" lead="Tell us what you are weighing. We reply with how we would think about it for your business." />
    </ReadingPage>
  );
}
