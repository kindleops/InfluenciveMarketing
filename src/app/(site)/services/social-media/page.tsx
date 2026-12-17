import { GrowthShell, Middle, growthMetadata } from "@/components/growth-b/kit/Shell";
import { SeriesGrid } from "@/components/growth-b/social/Series";
import { SocialDemo } from "@/components/growth-b/social/SocialDemo";

/*
 * /services/social-media on the /services/seo benchmark's pattern
 * (docs/creative/VISUAL-SYSTEM.md, docs/handoff/PHASE-II-DIRECTIVE.md §L, §M):
 *   - the hero: a plant shop's week in the publishing product (the calendar
 *     by series, one post previewed per network, the inbox it fills);
 *   - the profile grid beside the series that fill it;
 *   - what the work covers, on one sheet, with who it is not for;
 *   - the questions, the onward links and the close.
 * The registry entry still supplies the metadata, JSON-LD, FAQs and links
 * (src/components/growth-b/kit/Shell.tsx). The static segment takes precedence
 * over services/[slug]; its [industry] child keeps the nested pages.
 */

const SLUG = "social-media";

export function generateMetadata() {
  return growthMetadata(SLUG);
}

export default function SocialMediaPage() {
  return (
    <GrowthShell
      page={{
        slug: SLUG,
        title: ["Posts people stop for.", "A program you can keep."],
        lead: "We plan organic social, creators and paid support as one program, then run the calendar, the publishing and the conversations that follow.",
        second: { label: "See how series work", href: "#series" },
        product: <SocialDemo id="demo-social" />,
        middle: (
          <Middle id="series" title="Series, not one-off posts." lead="A few recurring formats your team can make again next week give a feed its shape. Pick a series to see where it sits in the grid and how it is made.">
            <SeriesGrid />
          </Middle>
        ),
        scope: {
          title: "What the work covers",
          lead: "Six parts of one program. Each network gets a job, and organic and paid are planned together.",
          label: "Part",
          variant: "board",
          columns: ["Plan", "Make", "Run"],
          areas: [
            { title: "Channels", text: "Which networks matter for your buyers, and the job each one does.", items: ["Audience research", "Channel roles", "What to stop"] },
            { title: "Content system", text: "Series a small team can keep making, cut natively for each feed.", items: ["Formats", "Batch production", "Approvals", "Calendar"] },
            { title: "Expert voice", text: "Founders and specialists posting as themselves, especially on LinkedIn.", items: ["Ghostwriting", "Editing", "Profiles"] },
            { title: "Creators", text: "People whose audience is your buyer, briefed and left room to be themselves.", items: ["Sourcing", "Briefs", "Usage rights", "Disclosure"] },
            { title: "Community", text: "Comments, messages and mentions answered, with a path for complaints.", items: ["Inbox", "Saved replies", "Escalation", "Digest for the team"] },
            { title: "Paid support", text: "Posts that earned attention tested as ads; what lands shapes paid angles.", items: ["Creative testing", "Whitelisting", "Audience input"] },
          ],
        },
        fit: [
          { text: "Organic posts alone to hit a lead target. Pair it with", link: { label: "paid media", href: "/services/paid-media" } },
          { text: "Several layers of approval on every post. The medium moves too fast." },
          { text: "Follower growth as the goal." },
        ],
        close: { title: "Give social a job it can do.", lead: "Tell us where your buyers spend time and what you post today. We reply with where we would start." },
      }}
    />
  );
}
