import { NotFoundBody } from "@/components/layout/NotFoundBody";

/**
 * notFound() inside the public site (an unknown /services/…, /answers/… slug).
 * The (site) layout already renders the header and footer; without this file
 * the root not-found rendered a second SiteChrome inside it.
 */
export default function SiteNotFound() {
  return <NotFoundBody />;
}
