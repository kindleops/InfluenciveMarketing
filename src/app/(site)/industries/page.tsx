import type { Metadata } from "next";
import { ProjectCTA } from "@/components/home/ProjectCTA";
import { Atlas } from "@/components/industry-hub/atlas/Atlas";
import { Page } from "@/components/kit/Kit";
import { Chapter } from "@/components/landing/Landing";
import { Cards, JsonLd } from "@/components/seo/blocks";
import { breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { allEntries } from "@/seo/registry";
import { pageMetadata } from "@/seo/site";

const lead =
  "Every market has its own economics, rules and buying behavior. These pages set out how the work changes in each — what matters, what goes wrong, and where we’d start.";

export const metadata: Metadata = pageMetadata({
  title: "Industries",
  description: "How we approach marketing for high-ticket industries — law firms, real estate, dental and medical practices, multi-location brands, B2B SaaS, fintech and more.",
  path: "/industries",
});

/*
 * The hub's index, set as the industry hubs are (src/components/industry-hub):
 * the hero and the map, each stop an industry shown through one product
 * moment, then every page one line each. The breadcrumb trail is in the
 * BreadcrumbList JSON-LD, as on the hubs.
 */
export default function IndustriesHub() {
  const entries = allEntries().filter((e) => e.kind === "industry");

  return (
    <Page>
      <JsonLd data={collectionLd({ name: "Industries", description: lead, path: "/industries", items: entries.map((e) => ({ name: e.title, path: e.path })) })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Industries", path: "/industries" }])} />
      <Atlas lead={lead} />
      <Chapter id="index" eyebrow="Index" title={["Every page,", "one line each."]} light tone="gold">
        <Cards entries={entries} label="Industries" />
      </Chapter>
      <ProjectCTA />
    </Page>
  );
}
