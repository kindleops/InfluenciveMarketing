import type { Metadata } from "next";
import { Page } from "@/components/kit/Kit";
import { Band, Close, Head, Hero } from "@/components/company/Kit";
import { Sheet } from "@/components/company/Lower";
import { ManagedServices } from "@/components/company/managed/Services";
import { WatchScene } from "@/components/company/managed/WatchScene";
import { JsonLd } from "@/components/seo/blocks";
import { breadcrumbLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Managed services: hosting, automation, AI and growth programs",
  description: "Fourteen managed services that keep delivered software, automations, AI features and growth channels working: what each includes and what we watch.",
  path: "/managed-services",
});

/** /managed-services: one night of a store's systems looked after, then the fourteen services and the rules they share. */
export default function ManagedServicesPage() {
  const start = { label: "Start a project", href: "/start" };
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Managed services", path: "/managed-services" }])} />
      <Page>
        <Hero
          id="page-title"
          crumbs={[{ name: "Managed services", path: "/managed-services" }]}
          label="Managed services"
          title={["What we build,", "kept working."]}
          lead="Most of what we build keeps earning only if someone watches it. Each managed service says what it includes and what we monitor. Terms, response times and price are set in your agreement."
          primary={start}
          secondary={{ label: "Business systems", href: "/solutions" }}
        >
          <WatchScene />
        </Hero>

        <ManagedServices />

        <Band id="how" label="how-title" light="silver" at="left">
          <Head id="how-title" title={["The same rules", "for every service."]} />
          <Sheet
            columns={["Rule", "What it means"]}
            rows={[
              { title: "Nothing moves alone", text: "Nothing changes in your systems outside the agreed process, and anything outbound or binding waits for a person." },
              { title: "Written down first", text: "What is monitored, how fast a problem gets a response and the term are written into your agreement before work starts." },
              { title: "One place for it all", text: "Reports, approvals and invoices sit in your private client workspace." },
            ]}
          />
        </Band>

        <Close title="Something already built that needs looking after?" lead="Tell us what it is and how it runs today. We will say what we would watch first." primary={start} secondary={{ label: "How we work", href: "/approach" }} />
      </Page>
    </>
  );
}
