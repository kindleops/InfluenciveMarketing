import { CloseSection } from "@/components/landing/Landing";

/**
 * The final call to action — "What should I do next?" — as the page's one
 * close, in the approved homepage's "ways in" voice: the statement, the
 * first intake question (the choice travels into /start as ?need=, with
 * ?from= for the section of the site it came from), and three routes in.
 * A page's own mid-page Convert card steps aside when this is present.
 */
export function ProjectCTA() {
  return <CloseSection id="cta-title" kind="project" title={["The next version of your company", "starts here."]} />;
}
