import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { Library, Masthead, ReadingClose, ReadingPage } from "@/components/reading/Parts";
import { Pieces } from "@/components/reading/Pieces";
import { fmtDate } from "@/components/reading/Prose";
import { plateFor } from "@/components/reading/plates";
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
      <Masthead trail={trail} title="The playbooks we work from, free to run yourself" dek={lead} meta={[`${playbooks.length} playbooks`, ...(updated ? [`Updated ${fmtDate(updated)}`] : [])]} />
      <Pieces
        label="Every playbook"
        figure={playbooks[0] && plateFor("playbook", playbooks[0].slug, true)}
        groups={[
          {
            id: "index",
            title: "Playbooks",
            note: "Each one sets out the phases, who is involved, the tools and what you end up with.",
            items: playbooks.map((p) => ({ href: `/playbooks/${p.slug}`, title: p.title, dek: p.dek, meta: [`${minutes(p)} min read`, `Updated ${fmtDate(p.updated)}`] })),
          },
        ]}
      />
      <Library entries={library.filter((e) => e.kind === "guide" || e.kind === "research")} />
      <ReadingClose title="Have one running in your business" lead="Tell us which system matters most. We reply with how we would set it up for your team." />
    </ReadingPage>
  );
}
