import type { Metadata } from "next";
import { Page } from "@/components/kit/Kit";
import { Band, Close, Head, Hero } from "@/components/company/Kit";
import { Sheet } from "@/components/company/Lower";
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
      <Page>
        <Hero
          id="intelligence-title"
          crumbs={[{ name: "Intelligence", path: "/intelligence" }]}
          label={`${brand.name} Intelligence`}
          title={["Tell us what’s in the way.", "We’ll show you what fits."]}
          lead="A solutions consultant that knows our services, our demonstrations and how we work. It asks the questions a senior consultant would, recommends only what fits, and turns the conversation into a project brief — no sales sequence, no invented prices."
          primary={{ label: "Plan with the Project Architect", href: "/architect" }}
          secondary={{ label: "How it works", href: "#how" }}
          light="matte"
        >
          <div id="consultant">
            <ConsultantChat variant="page" />
          </div>
        </Hero>

        <Band id="how" label="how-title" light="silver" at="right">
          <Head id="how-title" title={["Useful first.", "Honest throughout."]} />
          <Sheet
            columns={["Rule", "What it means"]}
            rows={[
              { title: "Only what fits", text: "It recommends services from our published catalog only, with the reason in your own words — and says so when nothing fits." },
              { title: "No invented prices", text: "It never quotes a price it hasn’t been authorized to use. Pricing needs a scoped conversation, not a chat." },
              { title: "Yours until you send it", text: "Your conversation stays in this browser tab. Nothing is stored or sent until you choose to continue to a project brief, which you review first." },
              { title: "It can’t commit", text: "It cannot book meetings, send messages or make commitments on our behalf." },
            ]}
          />
        </Band>

        <Close
          title="Rather skip the chat?"
          lead="Describe the work in your own words and send it as a brief, or plan it step by step with the Project Architect."
          primary={{ label: "Start a project", href: "/start" }}
          secondary={{ label: "Plan with the Project Architect", href: "/architect" }}
        />
      </Page>
    </>
  );
}
