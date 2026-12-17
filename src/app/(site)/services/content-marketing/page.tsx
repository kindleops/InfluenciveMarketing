import { ContentDemo } from "@/components/growth-b/content/ContentDemo";
import { Interview } from "@/components/growth-b/content/Interview";
import { GrowthShell, Middle, growthMetadata } from "@/components/growth-b/kit/Shell";

/*
 * /services/content-marketing on the /services/seo benchmark's pattern
 * (docs/creative/VISUAL-SYSTEM.md, docs/handoff/PHASE-II-DIRECTIVE.md §L, §M):
 *   - the hero: one guide followed through the content studio (board and
 *     brief, the sourced draft and the expert's review, the channels it
 *     goes out on and the pipeline that read it);
 *   - one expert interview beside the pieces written from it;
 *   - what the work covers, on one sheet, with who it is not for;
 *   - the questions, the onward links and the close.
 * The registry entry still supplies the metadata, JSON-LD, FAQs and links
 * (src/components/growth-b/kit/Shell.tsx). The static segment takes precedence
 * over services/[slug]; its [industry] child keeps the nested pages.
 */

const SLUG = "content-marketing";

export function generateMetadata() {
  return growthMetadata(SLUG);
}

export default function ContentMarketingPage() {
  return (
    <GrowthShell
      page={{
        slug: SLUG,
        title: ["Say something", "worth reading."],
        lead: "Then make sure it gets read. We build content from what your experts know, put each piece in front of the right buyers on purpose, and follow it into the deals it touches.",
        second: { label: "See one interview at work", href: "#interview" },
        product: <ContentDemo id="demo-content" />,
        middle: (
          <Middle id="interview" stack title="One interview, many pieces." lead="Your experts talk for forty minutes; we do the writing. Pick a piece to see the lines it came from.">
            <Interview />
          </Middle>
        ),
        scope: {
          title: "What the work covers",
          lead: "Six parts of one program, from what to say to whether it reached the people who buy.",
          label: "The program",
          variant: "contents",
          areas: [
            { title: "Editorial strategy", text: "Audiences, themes and the positions you want to own, as a plan.", items: ["Audit", "Themes", "Editorial calendar"] },
            { title: "Expert interviews", text: "Your specialists recorded and turned into drafts, so they review rather than write.", items: ["Interview guides", "Transcripts", "Accuracy review"] },
            { title: "Writing and editing", text: "Writers who can hold a technical conversation, held to standards for evidence and voice.", items: ["Briefs", "Drafts", "Sourcing", "Editing"] },
            { title: "Formats", text: "Chosen by where your buyers learn, not by habit.", items: ["Guides", "Original analysis", "Newsletters", "Sales material"] },
            { title: "Distribution", text: "A plan for every piece, cut into the formats each channel rewards.", items: ["Email", "Social", "Communities", "Paid promotion", "Sales outreach"] },
            { title: "Measurement", text: "Reading connected to the CRM, so you see which pieces reach accounts in pipeline.", items: ["Engagement", "Account reach", "Deal journeys"] },
          ],
        },
        fit: [
          { text: "A high volume of generic posts for search. For search as a channel, see", link: { label: "SEO", href: "/services/seo" } },
          { text: "Companies unwilling to publish a point of view." },
          { text: "Programs expected to pay back within a single quarter." },
        ],
        close: { title: "Publish what only you can.", lead: "Tell us who you sell to and what your experts know. We reply with where we would start." },
      }}
    />
  );
}
