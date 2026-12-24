import { austin } from "@/content/commercial/markets/austin";
import { AustinPage } from "@/components/optic/market/AustinPage";
import { pageMetadata } from "@/seo/site";

/*
 * /locations/austin. The page is composed in components/optic/market; its
 * words, title, description, structured data and links come from the
 * market's own entry, as on every market page.
 *
 * This static segment takes the path from locations/[slug], which keeps
 * the other markets on the shared template.
 */

export const metadata = pageMetadata({ title: austin.metaTitle, description: austin.metaDescription, path: "/locations/austin" });

export default function Page() {
  return <AustinPage />;
}
