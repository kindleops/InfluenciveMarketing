import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/blocks";
import { breadcrumbLd } from "@/seo/jsonld";
import { Chapter, Checks, Convert } from "@/components/landing/Landing";
import { SectionDock } from "@/components/landing/SectionDock";
import { CommandCenter } from "@/components/offerings/CommandCenter";
import { ManagedRack } from "@/components/offerings/Systems";
import { pageMetadata } from "@/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Managed services: hosting, automation, AI and growth programmes",
  description: "Fourteen managed services that keep delivered software, automations, AI features and growth channels working: what each includes, how often, and what we watch.",
  path: "/managed-services",
});

export default function ManagedServices() {
  const start = { label: "Start a project", href: "/start" };
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Managed services", path: "/managed-services" }])} />
      <CommandCenter
        crumbs={[{ name: "Managed services", path: "/managed-services" }]}
        lead="Most of what we build keeps earning only if someone watches it. Each managed service says what it includes, how often the work happens and what we monitor. Terms, response times and price are set in your agreement."
        primary={start}
        secondary={{ label: "Business systems", href: "/solutions" }}
      />
      <ManagedRack />
      <Chapter id="how" eyebrow="How it works" title={["The same rules", "for every service."]} light>
        <Checks
          items={[
            "Nothing changes in your systems outside the agreed process, and anything outbound or binding waits for a person.",
            "What is monitored, how fast a problem gets a response and the term are written into your agreement before work starts.",
            "Every month ends with a short written report: what happened, what changed, what is next.",
            "Reports, approvals and invoices sit in your private client workspace.",
          ]}
        />
      </Chapter>
      <Convert title={["Something already built", "that needs looking after?"]} text="Tell us what it is and how it runs today. We will say what we would watch first." primary={start} />
      <SectionDock
        items={[
          { id: "build", label: "Platform" },
          { id: "automate", label: "Automation and AI" },
          { id: "grow", label: "Growth" },
          { id: "how", label: "How it works" },
        ]}
        cta={start}
      />
    </>
  );
}
