import type { Metadata } from "next";
import { Chapter, Checks } from "@/components/landing/Landing";
import { ConsultHero } from "@/components/landing/heroes/ConsultHero";
import { ConsultantChat } from "@/components/consultant/ConsultantChat";
import { JsonLd } from "@/components/seo/JsonLd";
import { brand } from "@/config/brand";
import { breadcrumbLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/site";

const title = "Solutions Consultant: Find What to Build, Automate or Grow";
const description =
  "Describe your business and what you want to change. The consultant suggests services, shows you working demonstrations and drafts a brief you review.";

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
      <ConsultHero
        crumbs={[{ name: "Intelligence", path: "/intelligence" }]}
        eyebrow={`${brand.name} Intelligence`}
        title={["Tell us what’s in the way.", "We’ll show you what fits."]}
        lead="A solutions consultant that knows our services, our demonstrations and how we work. It asks the questions a senior consultant would, recommends only what fits, and turns the conversation into a project brief — no sales sequence, no invented prices."
        primary={{ label: "Start the conversation", href: "#consultant" }}
        secondary={{ label: "Plan with the Project Architect", href: "/architect" }}
      >
        <ConsultantChat variant="page" />
      </ConsultHero>
      <Chapter id="how" eyebrow="How it works" title={["Useful first.", "Honest throughout."]} light>
        <Checks
          items={[
            "It recommends services from our published catalog only, with the reason in your own words — and says so when nothing fits.",
            "It never quotes a price it hasn’t been authorized to use. Pricing comes from a short scoped review with a person.",
            "Your conversation is kept in this browser tab. Each message goes to our server, and to an AI provider when AI replies are on, to write the answer. You review the project brief before it is sent.",
            "It cannot book meetings, send messages or make commitments. A person reads every brief and replies personally.",
          ]}
        />
      </Chapter>
    </>
  );
}
