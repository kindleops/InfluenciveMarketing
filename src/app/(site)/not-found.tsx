import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { NOT_FOUND_TITLE, NotFoundBody } from "@/components/layout/NotFoundBody";

/**
 * notFound() inside the public site (an unknown /services/…, /answers/… slug).
 * The (site) layout already renders the nav and footer; without this file
 * the root not-found rendered a second SiteChrome inside it.
 *
 * Its own title. The metadata export reaches the server HTML, but after
 * hydration Next.js applies the page's own (empty) metadata and the tab fell
 * back to the homepage title, so the title is also rendered as a React
 * <title> (hoisted into <head>), with the layout template's format.
 */
export const metadata: Metadata = { title: NOT_FOUND_TITLE };

export default function SiteNotFound() {
  return (
    <>
      <title>{`${NOT_FOUND_TITLE} — ${brand.name}`}</title>
      <NotFoundBody />
    </>
  );
}
