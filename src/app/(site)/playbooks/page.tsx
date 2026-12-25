import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { Library, ReadingClose, ReadingPage } from "@/components/reading/Parts";
import { Contents } from "@/components/reading/Pieces";
import { fmtDate } from "@/components/reading/Prose";
import { breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { allEntries, published } from "@/seo/registry";
import { textOf, wordCount } from "@/seo/quality";
import { pageMetadata } from "@/seo/site";

const description = "Operational playbooks for running marketing systems: creative testing, speed to lead and topic cluster programs, with phases, owners, cadences and decision rules.";
const lead = "The operating procedures behind the work: who does what, how often, and how decisions get made.";

export const metadata: Metadata = pageMetadata({ title: "Playbooks", description, path: "/playbooks" });

export default function PlaybooksHub() {
  const playbooks = published.playbooks;
  const updated = playbooks
    .map((p) => p.updated)
    .sort()
    .at(-1);
  const library = allEntries();
  const minutes = (p: (typeof playbooks)[number]) => Math.max(1, Math.round(wordCount(textOf(p.body)) / 230));
  const trail = [
    { name: "Home", path: "/" },
    { name: "Playbooks", path: "/playbooks" },
  ];
  return (
    <ReadingPage>
      <JsonLd data={collectionLd({ name: "Playbooks", description: lead, path: "/playbooks", items: playbooks.map((p) => ({ name: p.title, path: `/playbooks/${p.slug}` })) })} />
      <JsonLd data={breadcrumbLd(trail)} />
      <Contents
        trail={trail}
        title="The playbooks we work from, free to run yourself"
        about={[lead, "Each one sets out the phases, who is involved, the tools and what you end up with."]}
        meta={[`${playbooks.length} playbooks`, ...(updated ? [`Updated ${fmtDate(updated)}`] : [])]}
        groups={[
          {
            id: "index",
            title: "Playbooks",
            items: playbooks.map((p) => ({ href: `/playbooks/${p.slug}`, title: p.title, dek: p.dek, meta: [`${minutes(p)} min read`, `Updated ${fmtDate(p.updated)}`] })),
          },
        ]}
      />
      <Library pictured entries={library.filter((e) => e.kind === "guide" || e.kind === "research")} />
      <ReadingClose day title="Have one running in your business" lead="Tell us which system matters most. We reply with how we would set it up for your team." />
    </ReadingPage>
  );
}
