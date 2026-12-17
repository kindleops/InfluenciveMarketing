import { GrowthShell, Middle, growthMetadata } from "@/components/growth-b/kit/Shell";
import { Tokens } from "@/components/growth-b/web/Tokens";
import { WebDemo } from "@/components/growth-b/web/WebDemo";

/*
 * /services/web-design on the /services/seo benchmark's pattern
 * (docs/creative/VISUAL-SYSTEM.md, docs/handoff/PHASE-II-DIRECTIVE.md §L, §M):
 *   - the hero: a furniture maker's site carried from the design file to the
 *     live page (components, every width, published by its own team);
 *   - the design tokens beside three of the site's templates, which follow
 *     any change;
 *   - what the work covers, on one sheet, with who it is not for;
 *   - the questions, the onward links and the close.
 * The registry entry still supplies the metadata, JSON-LD, FAQs and links
 * (src/components/growth-b/kit/Shell.tsx). The static segment takes precedence
 * over services/[slug]; its [industry] child keeps the nested pages.
 */

const SLUG = "web-design";

export function generateMetadata() {
  return growthMetadata(SLUG);
}

export default function WebDesignPage() {
  return (
    <GrowthShell
      page={{
        slug: SLUG,
        title: ["Sites that sell.", "Run by your own team."],
        lead: "We design and build marketing sites as one system: components, a CMS your team publishes in, and pages that stay fast as they grow.",
        second: { label: "Try the design system", href: "#tokens" },
        product: <WebDemo id="demo-web" />,
        middle: (
          <Middle id="tokens" stack title="Change one token. Every page follows." lead="Type, color and shape live in one place, in the design file and in the code. Pick a different face, accent or corner and watch three templates change together.">
            <Tokens />
          </Middle>
        ),
        scope: {
          title: "What the work covers",
          lead: "Six parts of one build, decided in the order a site depends on them.",
          label: "Part",
          areas: [
            { title: "Structure", text: "What the site must say, to whom, and in what order.", items: ["Analytics review", "Content inventory", "Sitemap", "Wireframes"] },
            { title: "Design", text: "Pages built around the decision each visitor is making.", items: ["Key templates", "Proof placement", "Forms", "Real-device prototypes"] },
            { title: "Design system", text: "Components that combine without breaking, in Figma and in code.", items: ["Tokens", "Component library", "Usage notes", "Variants"] },
            { title: "CMS", text: "Content types that match how your team actually publishes.", items: ["Sanity or Contentful", "WordPress or Webflow", "Roles", "Live preview"] },
            { title: "Engineering", text: "Accessible front ends that stay fast as pages multiply.", items: ["Core Web Vitals budgets", "WCAG AA", "Checks on every change", "Analytics"] },
            { title: "Launch", text: "A move that keeps the search visibility the old site earned.", items: ["Redirect map", "Staging crawl", "Tag checks", "Training and docs"] },
          ],
        },
        fit: [
          { text: "A quick theme swap on a tight deadline. A site-builder template will serve you better." },
          { text: "A new design to fix an offer or pricing problem." },
          { text: "A redesign before your positioning is settled. That comes first:", link: { label: "branding", href: "/services/branding" } },
        ],
        close: { title: "Build a site your team can run.", lead: "Tell us about the site and how it is edited today. We reply with where we would start." },
      }}
    />
  );
}
