import { LawFirmsPage, lawFirmsMetadata } from "@/components/optic/combo/LawFirmsPage";

/*
 * /services/web-design/law-firms. The page is composed in
 * components/optic/combo; its title, description, structured data, copy and
 * links come from the registry's entry for the pair, as on every other
 * service-by-industry page.
 *
 * This static segment takes the path from web-design/[industry]; the other
 * industries stay on the shared page.
 */

export function generateMetadata() {
  return lawFirmsMetadata();
}

export default function Page() {
  return <LawFirmsPage />;
}
