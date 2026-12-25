import type { Metadata } from "next";
import { pageMetadata } from "@/seo/site";
import { capabilityLayers } from "@/content/capabilities";
import { CapabilitiesHero } from "@/components/pages/CapabilitiesHero";
import { CapabilityStack } from "@/components/home/CapabilityStack";
import { ProjectCTA } from "@/components/home/ProjectCTA";
import { SectionHeading } from "@/components/ui/Typography";
import { Section } from "@/components/ui/Surface";

export const metadata: Metadata = pageMetadata({
  title: "Capabilities: The Twelve Kinds of Work We Do",
  description: "Twelve kinds of work, including positioning, websites, paid media, automation and analytics, with what each one includes.",
  path: "/capabilities",
});

export default function CapabilitiesPage() {
  return (
    <>
      <CapabilitiesHero
        title={["The twelve kinds", "of work we do"]}
        lead="They are grouped by the question each one answers. Hire us for one, or for several that share a team and a data set."
        layers={capabilityLayers}
        primary={{ label: "Start a project", href: "/start" }}
        secondary={{ label: "What each one includes", href: "#stack-title" }}
      />

      <Section tone="dark" labelledBy="stack-title">
        <SectionHeading id="stack-title" title={["Six questions, and the work that answers each"]} />
        <CapabilityStack />
      </Section>

      <ProjectCTA />
    </>
  );
}
