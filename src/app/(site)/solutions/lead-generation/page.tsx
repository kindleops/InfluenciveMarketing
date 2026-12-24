import type { Metadata } from "next";
import { LeadsPage, lead } from "@/components/optic/leads/LeadsPage";
import { pageMetadata } from "@/seo/site";

/* A route of its own beside solutions/[slug], so nothing this page needs reaches the others. */

export function generateMetadata(): Metadata {
  return pageMetadata({ title: lead.p.metaTitle, description: lead.p.metaDescription, path: lead.path });
}

export default function Page() {
  return <LeadsPage />;
}
