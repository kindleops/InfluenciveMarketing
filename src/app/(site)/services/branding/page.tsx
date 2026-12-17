import { BrandDemo } from "@/components/growth-b/brand/BrandDemo";
import { Positioning } from "@/components/growth-b/brand/Positioning";
import { GrowthShell, Middle, growthMetadata } from "@/components/growth-b/kit/Shell";

/*
 * /services/branding on the /services/seo benchmark's pattern
 * (docs/creative/VISUAL-SYSTEM.md, docs/handoff/PHASE-II-DIRECTIVE.md §L, §M):
 *   - the hero: a fictional mill's identity in the guidelines product (the
 *     mark and its rules, type and color with contrast checked, the system
 *     applied to packaging, signage and the web);
 *   - the messaging framework the identity expresses, by audience;
 *   - what the work covers, on one sheet, with who it is not for;
 *   - the questions, the onward links and the close.
 * The registry entry still supplies the metadata, JSON-LD, FAQs and links
 * (src/components/growth-b/kit/Shell.tsx). The static segment takes precedence
 * over services/[slug]; its [industry] child keeps the nested pages.
 */

const SLUG = "branding";

export function generateMetadata() {
  return growthMetadata(SLUG);
}

export default function BrandingPage() {
  return (
    <GrowthShell
      page={{
        slug: SLUG,
        title: ["Know what you stand for.", "Look like it everywhere."],
        lead: "We decide the position first, then build the identity as a system of marks, type, color and templates your team can apply to every surface without us.",
        second: { label: "See the messaging", href: "#positioning" },
        product: <BrandDemo id="demo-brand" />,
        middle: (
          <Middle id="positioning" title="Positioning before pixels." lead="An identity can only express decisions already made: who the brand is for and why they choose it. One position, said three ways. Pick an audience.">
            <Positioning />
          </Middle>
        ),
        scope: {
          title: "What the work covers",
          lead: "Six parts of one system, from the argument to the files your team works in.",
          label: "Brand system",
          variant: "specimen",
          areas: [
            { title: "Strategy", text: "Who the brand is for and the role it plays in the business plan.", items: ["Customer interviews", "Lost-deal reviews", "Competitor audit"] },
            { title: "Positioning", text: "The category, the real alternatives and why buyers should choose you.", items: ["Positioning statement", "Audience priorities", "Trade-offs"] },
            { title: "Naming support", text: "Criteria, candidates and first screening, with clearance by your counsel.", items: ["Criteria", "Candidates", "Domain checks"] },
            { title: "Visual identity", text: "A mark, type and color that work at every size and inside the product.", items: ["Logo", "Typography", "Color", "Imagery", "Motion"] },
            { title: "Messaging", text: "What to say to each audience, the proof behind it and the voice to say it in.", items: ["Value propositions", "Key messages", "Voice"] },
            { title: "Living guidelines", text: "Published where your team works, with tokens, templates and a named owner.", items: ["Guidelines site", "Design tokens", "Templates", "Rollout plan"] },
          ],
        },
        fit: [
          { text: "A logo refresh on a two-week deadline." },
          { text: "A new identity to fix a product-market fit problem." },
          { text: "Teams without a senior sponsor who can make the final call." },
        ],
        close: { title: "Say one thing, everywhere.", lead: "Tell us what is changing in your company and where the brand falls short today. We reply with where we would start." },
      }}
    />
  );
}
