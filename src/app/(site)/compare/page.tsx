import type { Metadata } from "next";
import { COMPARE_HUB } from "@/components/decisions/defs/hubs";
import { DecisionsHub } from "@/components/decisions/page/Hub";
import { allEntries } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Compare",
  description: "Honest comparisons of the choices behind marketing investment: SEO or PPC, agency or in-house, freelancers, specialists, retainers and fractional leaders.",
  path: "/compare",
});

/* The Compare index: its own film (a weighted decision sheet, then the decision posted), then every page. */
export default function CompareHub() {
  const entries = allEntries().filter((e) => e.kind === "compare");
  return (
    <DecisionsHub
      path="/compare"
      name="Compare"
      title={["Choices,", "compared honestly."]}
      lead="Side-by-side comparisons of the decisions companies make about how to grow, including the ones where the answer isn’t an agency."
      entries={entries}
      hour="nightfall"
      demo={COMPARE_HUB}
      film="Give each point its weight, then add it up"
      still={(path) => `compare-${path.split("/").pop()}`}
      close={{ title: "Still weighing it up?", body: "Tell us what you’re deciding between and what matters most to you. The honest answer is sometimes not an agency.", href: "/start?need=unsure&from=/compare", cta: "Get a straight answer" }}
    />
  );
}
