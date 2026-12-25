import type { Metadata } from "next";
import { CapabilitiesPage } from "@/components/optic/pillar/CapabilitiesPage";
import { pageMetadata } from "@/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Capabilities: The Twelve Kinds of Work We Do",
  description: "Twelve kinds of work, including positioning, websites, paid media, automation and analytics, with what each one includes.",
  path: "/capabilities",
});

export default function Page() {
  return <CapabilitiesPage />;
}
