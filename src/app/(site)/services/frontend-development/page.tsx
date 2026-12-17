import Link from "next/link";
import { FrontendDemo } from "@/components/bench/eng/frontend/Demo";
import { Viewport } from "@/components/bench/eng/frontend/Feature";
import { ServiceBench, benchMetadata } from "@/components/bench/eng/ServiceBench";

/*
 * /services/frontend-development, built to the SEO benchmark (see
 * ServiceBench): the hero is a cabin-booking product's front end, seen
 * three ways: one component in every state with its tokens, a pull request
 * measured against performance budgets, and an accessibility audit fixed
 * while keyboard focus walks the form. Then the same product's search page
 * in a window the visitor resizes.
 *
 * This static segment takes /services/frontend-development from
 * services/[slug]; its [industry] child keeps the industry pages on the
 * shared combo page. Delete this folder to restore the template here.
 */

const SLUG = "frontend-development";

export function generateMetadata() {
  return benchMetadata(SLUG);
}

export default function FrontendDevelopmentPage() {
  return (
    <ServiceBench
      spec={{
        slug: SLUG,
        h1: ["Interfaces that feel fast.", "Code that stays easy to change."],
        lead: "The part of your product people touch, in React, Next.js and TypeScript: a component system design and engineering share, pages that load quickly on ordinary phones, and interfaces that work with a keyboard and a screen reader.",
        aside: { label: "Drag the edge", href: "#viewport" },
        demo: <FrontendDemo />,
        feature: <Viewport />,
        light: "cyan",
        scope: {
          lead: "Each of these is set up once, at the start, so every screen built afterward inherits it.",
          areas: [
            { title: "Design system", text: "Tokens and documented components, in step with the design files.", items: ["Tokens", "Component library", "Usage guidelines"] },
            { title: "React and Next.js", text: "Rendering chosen per route: static, on the server, or in the browser only where interaction needs it.", items: ["Server components", "Routing", "Data fetching"] },
            { title: "Accessibility", text: "Keyboard, focus, contrast and screen readers, built into the components and checked against WCAG AA.", items: ["Keyboard support", "Focus management", "Screen-reader testing"] },
            { title: "Performance budgets", text: "Limits on JavaScript, image weight and Core Web Vitals, checked on every pull request and in the field.", items: ["LCP", "INP", "CLS", "Bundle size"] },
            { title: "State, forms and data", text: "Server and client state kept apart, validation that matches the back end, and loading, empty and error states for every view.", items: ["Caching", "Validation", "Error states"] },
            { title: "Testing and tooling", text: "Tests at each level, so your team can change things without fear.", items: ["Unit", "Component", "End-to-end", "Visual regression"] },
          ],
        },
        notFor: [
          "A pixel-perfect build with no time for states, keyboard use or slow phones.",
          <>
            A brand or marketing site. That is <Link href="/services/web-design">web design</Link>.
          </>,
          "A front end with no API to talk to yet, and no plan for one.",
        ],
        close: { title: "Tell us where your front end hurts.", lead: "Slow pages, a component sprawl, an accessibility complaint. We reply with what we would look at first." },
      }}
    />
  );
}
