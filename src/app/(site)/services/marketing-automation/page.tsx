import { AutomationDemo } from "@/components/growth-b/automation/AutomationDemo";
import { Monitor } from "@/components/growth-b/automation/Monitor";
import { GrowthShell, Middle, growthMetadata } from "@/components/growth-b/kit/Shell";

/*
 * /services/marketing-automation on the /services/seo benchmark's pattern
 * (docs/creative/VISUAL-SYSTEM.md, docs/handoff/PHASE-II-DIRECTIVE.md §L, §M):
 *   - the hero: one request followed through a solar installer's CRM (the
 *     routing workflow, the score and lifecycle stage, the sequence with
 *     its approved AI draft, stopped by the reply);
 *   - the automation register, with one alert and its fix;
 *   - what the work covers, on one sheet, with who it is not for;
 *   - the questions, the onward links and the close.
 * The registry entry still supplies the metadata, JSON-LD, FAQs and links
 * (src/components/growth-b/kit/Shell.tsx). The static segment takes precedence
 * over services/[slug]; its [industry] child keeps the nested pages.
 */

const SLUG = "marketing-automation";

export function generateMetadata() {
  return growthMetadata(SLUG);
}

export default function MarketingAutomationPage() {
  return (
    <GrowthShell
      page={{
        slug: SLUG,
        title: ["Let the system handle the routine.", "Keep people on the judgment calls."],
        lead: "We automate the work between marketing and sales: capturing, enriching, scoring and routing leads, and drafting the repetitive, with a person approving anything a customer will read.",
        second: { label: "See how automations are watched", href: "#register" },
        product: <AutomationDemo id="demo-automation" />,
        middle: (
          <Middle id="register" stack title="Every automation mapped, owned and watched." lead="Automation nobody understands breaks quietly. Each workflow has an owner and a normal day, so a stop raises an alert with its cause.">
            <Monitor />
          </Middle>
        ),
        scope: {
          title: "What the work covers",
          lead: "Six parts of one system, from the data it runs on to the alerts that say when it stops.",
          label: "Part",
          areas: [
            { title: "CRM architecture", text: "Objects, properties, lifecycle stages and deduplication, so data means what it says.", items: ["HubSpot", "Salesforce", "Properties", "Deduplication"] },
            { title: "Capture and routing", text: "Forms, enrichment and owner rules, with fallbacks so nothing sits unassigned.", items: ["Forms", "Enrichment", "Territories", "Fallbacks"] },
            { title: "Scoring and stages", text: "Fit and engagement scoring built with sales, checked against who converts.", items: ["Fit", "Engagement", "Lifecycle", "Handoff"] },
            { title: "AI-assisted steps", text: "Models on specific tasks, with prompts, inputs and outputs versioned like code.", items: ["Research", "Classification", "First drafts", "Call notes"] },
            { title: "Review and guardrails", text: "Approval before anything customer-facing, and rules on what data a model sees.", items: ["Approvals", "Confidence checks", "Data rules", "Logs"] },
            { title: "Documentation and monitoring", text: "A register of every automation with its owner, and alerts when one stops.", items: ["Register", "Alerts", "Error review"] },
          ],
        },
        fit: [
          { text: "AI messaging customers with no human oversight." },
          { text: "Businesses without an agreed sales process to automate." },
          { text: "Teams hoping automation will decide what the process should be." },
        ],
        close: { title: "Automate the routine. Keep the judgment.", lead: "Tell us how a lead reaches sales today and where it waits. We reply with where we would start." },
      }}
    />
  );
}
