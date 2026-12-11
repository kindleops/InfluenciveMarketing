import type { Metadata } from "next";
import { Chapter, Checks, LandingHero } from "@/components/landing/Landing";
import { ConsultantChat } from "@/components/consultant/ConsultantChat";
import { JsonLd } from "@/components/seo/blocks";
import { brand } from "@/config/brand";
import { breadcrumbLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/site";

const title = "Solutions Consultant: Find What to Build, Automate or Grow";
const description =
  "Describe your business and what you want to change. The consultant recommends services from our published catalog, points you to working demonstrations, and turns the conversation into a project brief you review.";

export const metadata: Metadata = pageMetadata({ title, description, path: "/intelligence" });

/**
 * The consultant's dedicated page. The same conversation as the header's
 * slide-over, given room. Guided by published content; an AI model is used
 * only when one is configured, and the page says which.
 */
export default function IntelligencePage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Intelligence", path: "/intelligence" }])} />
      <LandingHero
        crumbs={[{ name: "Intelligence", path: "/intelligence" }]}
        eyebrow={`${brand.name} Intelligence`}
        title={["Tell us what’s in the way.", "We’ll show you what fits."]}
        lead="A solutions consultant that knows our services, our demonstrations and how we work. It asks the questions a senior consultant would, recommends only what fits, and turns the conversation into a project brief — no sales sequence, no invented prices."
        primary={{ label: "Start the conversation", href: "#consultant" }}
        secondary={{ label: "Plan with the Project Architect", href: "/architect" }}
        visual={
          <div id="consultant" style={{ width: "100%" }}>
            <ConsultantChat variant="page" />
          </div>
        }
        visualInteractive
      />
      <Chapter id="how" eyebrow="How it works" title={["Useful first.", "Honest throughout."]} light>
        <Checks
          items={[
            "It recommends services from our published catalog only, with the reason in your own words — and says so when nothing fits.",
            "It never quotes a price it hasn’t been authorised to use. Pricing comes from a short scoped review with someone senior.",
            "Your conversation stays in this browser tab. Nothing is stored or sent until you choose to continue to a project brief, which you review first.",
            "It cannot book meetings, send messages or make commitments. A person reads every brief and replies personally.",
          ]}
        />
      </Chapter>
    </>
  );
}
