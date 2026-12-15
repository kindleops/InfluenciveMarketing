import { CloseSection } from "@/components/landing/Landing";

/**
 * The final call to action — "What should I do next?" — as the page's one
 * close, in the approved homepage's "ways in" voice: the statement, the
 * first intake question (the choice travels into /start as ?need=, with
 * ?from= for the section of the site it came from, chosen or not), and
 * three routes in. A page that also has its own Convert passes it
 * `stepAside`, so the page ends with this close alone.
 */
export function ProjectCTA() {
  return <CloseSection id="cta-title" kind="project" title={["The next version of your company", "starts here."]} />;
}
