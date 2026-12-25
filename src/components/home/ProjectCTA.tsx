import { CloseSection } from "@/components/landing/Landing";

/**
 * The last screen of a page that has no line of its own to end on. A page
 * that has one passes it as `title`; a page that also has a Convert passes
 * that `stepAside`, so the page ends once.
 */
export function ProjectCTA({ title = "What should we build first?", text }: { title?: string; text?: string }) {
  return <CloseSection id="cta-title" kind="project" title={title} text={text} />;
}
