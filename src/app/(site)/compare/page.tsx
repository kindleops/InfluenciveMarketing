import type { Metadata } from "next";
import { COMPARE_DEMOS } from "@/components/decisions/defs/compare";
import { DecisionsHub } from "@/components/decisions/page/Hub";
import { allEntries } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Compare",
  description: "Honest comparisons of the choices behind marketing investment: SEO or PPC, agency or in-house, freelancers, specialists, retainers and fractional leaders.",
  path: "/compare",
});

/* The Compare index: one tab per page in the hero's film, then every page with its summary. */
export default function CompareHub() {
  const entries = allEntries().filter((e) => e.kind === "compare");
  return (
    <DecisionsHub
      path="/compare"
      name="Compare"
      title={["Choices,", "compared honestly."]}
      lead="Side-by-side comparisons of the decisions companies make about how to grow, including the ones where the answer isn’t an agency."
      entries={entries}
      demos={COMPARE_DEMOS}
      label="Comparison demonstrations: the opening scene of each comparison"
      short={(e) => e.title.replace(/^Marketing agency/i, "Agency")}
      close={{ title: "Still weighing it up?", body: "Tell us what you’re deciding between. We’ll give you our honest read, including when the answer isn’t us.", href: "/start?need=unsure&from=/compare", cta: "Get a straight answer" }}
    />
  );
}
