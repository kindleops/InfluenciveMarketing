import type { Metadata } from "next";
import { ALTERNATIVE_DEMOS } from "@/components/decisions/defs/compare";
import { DecisionsHub } from "@/components/decisions/page/Hub";
import { allEntries } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Alternatives",
  description: "Realistic alternatives to hiring an in-house team, a traditional agency, DIY website builders and freelance marketplaces — with the trade-offs of each.",
  path: "/alternatives",
});

/* The Alternatives index: one tab per page in the hero's film, then every page with its summary. */
export default function AlternativesHub() {
  const entries = allEntries().filter((e) => e.kind === "alternative");
  return (
    <DecisionsHub
      path="/alternatives"
      name="Alternatives"
      title={["Other ways", "to get it done."]}
      lead="If what you have isn’t working, these set out the realistic options, ours included, and how to choose between them."
      entries={entries}
      demos={ALTERNATIVE_DEMOS}
      label="Alternatives demonstrations: the opening scene of each alternatives page"
      short={(e) => e.title.replace(/^Alternatives to (hiring )?(an? )?/i, "")}
      close={{ title: "Not sure which route fits?", body: "Tell us what you have today and what isn’t working. We’ll tell you which route we’d take in your position, even when it isn’t us.", href: "/start?need=unsure&from=/alternatives", cta: "Get a straight answer" }}
    />
  );
}
