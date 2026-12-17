import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/blocks";
import { Onward } from "@/components/reading/Onward";
import { Masthead, ReadingClose, ReadingPage } from "@/components/reading/Parts";
import { fmtDate } from "@/components/reading/Prose";
import { Contents, Shelf } from "@/components/reading/Shelf";
import { coverFor } from "@/components/reading/plates";
import { breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { allEntries, published } from "@/seo/registry";
import { textOf, wordCount } from "@/seo/quality";
import { pageMetadata } from "@/seo/site";

const description = "Operational playbooks for running marketing systems: creative testing, speed to lead and topic cluster programs — phases, owners, cadences and decision rules.";
const lead = "The operating procedures behind the work: who does what, how often, and how decisions get made. Take them and run them yourself.";

export const metadata: Metadata = pageMetadata({ title: "Playbooks", description, path: "/playbooks" });

export default function PlaybooksHub() {
  const playbooks = published.playbooks;
  const updated = playbooks.map((p) => p.updated).sort().at(-1);
  const library = allEntries();
  const minutes = (p: (typeof playbooks)[number]) => Math.max(1, Math.round(wordCount(textOf(p.body)) / 230));
  return (
    <ReadingPage>
      <JsonLd data={collectionLd({ name: "Playbooks", description: lead, path: "/playbooks", items: playbooks.map((p) => ({ name: p.title, path: `/playbooks/${p.slug}` })) })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Playbooks", path: "/playbooks" }])} />
      <Masthead
        trail={[{ name: "Home", path: "/" }, { name: "Playbooks" }]}
        kicker={[<b key="k">Playbooks</b>]}
        title="How we run it, step by step."
        dek={lead}
        meta={[`${playbooks.length} playbooks`, ...(updated ? [`Updated ${fmtDate(updated)}`] : [])]}
        figure={<Contents title="In the playbooks" groups={[{ title: "Playbooks", items: playbooks.map((p) => ({ href: `/playbooks/${p.slug}`, title: p.title, meta: `${minutes(p)} min` })) }]} />}
      />
      <Shelf
        label="Every playbook"
        groups={[
          {
            id: "index",
            title: "Playbooks",
            note: "Each one sets out the phases, who is involved, the tools and what you end up with.",
            items: playbooks.map((p) => ({
              href: `/playbooks/${p.slug}`,
              title: p.title,
              dek: p.dek,
              meta: ["Playbook", `${minutes(p)} min read`],
              cover: coverFor("playbook", p.slug, true),
              cta: "Read the playbook",
            })),
          },
        ]}
      />
      <Onward title="Also in the library" id="library" entries={library.filter((e) => e.kind === "guide" || e.kind === "research")} />
      <ReadingClose title="Want one running in your business?" lead="Tell us which system matters most. We reply with how we would set it up for your team." />
    </ReadingPage>
  );
}
