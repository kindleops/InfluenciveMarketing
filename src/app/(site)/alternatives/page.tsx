import type { Metadata } from "next";
import { ALTERNATIVES_HUB } from "@/components/decisions/defs/hubs";
import { DecisionsHub } from "@/components/decisions/page/Hub";
import { allEntries } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Alternatives",
  description: "Realistic alternatives to hiring an in-house team, a traditional agency, DIY website builders and freelance marketplaces, with the trade-offs of each.",
  path: "/alternatives",
});

/* The Alternatives index: its own film (the four arrangements, each in its own tool), then every page. */
export default function AlternativesHub() {
  const entries = allEntries().filter((e) => e.kind === "alternative");
  return (
    <DecisionsHub
      path="/alternatives"
      name="Alternatives"
      title={["Other ways", "to get it done."]}
      lead="If what you have isn’t working, these set out the realistic options, ours included, and how to choose between them."
      entries={entries}
      demo={ALTERNATIVES_HUB}
      film="One week of marketing, handled four ways"
      still={(path) => `alternatives-${path.split("/").pop()}`}
      close={{ title: "Not sure which route fits?", body: "Tell us what you have today and what isn’t working, and we’ll say which route we’d take in your position, even when it isn’t us.", href: "/start?need=unsure&from=/alternatives", cta: "Get a straight answer" }}
    />
  );
}
