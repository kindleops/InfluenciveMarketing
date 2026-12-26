import Link from "next/link";
import type { Definition } from "@/components/decisions/flagship/proof/Shell";
import { CroFilm } from "./CroFilm";

/* /services/cro in words (the page: decisions/flagship/crowd/CroPage.tsx). */

export const CRO: Definition = {
  slug: "cro",
  title: "Find what’s in the way, then prove it’s gone",
  lead: "We find out why visitors stop, test the fix, and call the result only when the sample set in advance is in.",
  film: <CroFilm id="demo" />,
  photo: "cro-crowd",
  toolLink: "Size a test",
  areas: [
    { title: "Research", text: "Where visitors stall and why, from their own sessions and words.", tools: ["Hotjar", "GA4"], items: ["Funnels", "Heatmaps", "Recordings", "Surveys"] },
    { title: "Test design", text: "One clear change per test, with the metric and sample fixed before launch.", tools: ["Optimizely", "GA4"], items: ["Hypotheses", "Primary metric", "Guardrails", "Sample size"] },
    { title: "Builds", text: "Variations built to the live site’s standard.", tools: ["Optimizely", "Tag Manager"], items: ["Device QA", "Flicker checks", "Event tracking"] },
    { title: "Analysis", text: "Results read once, at the planned sample, with the interval shown.", tools: ["BigQuery", "GA4"], items: ["Intervals", "Ratio checks", "Write-ups"] },
    { title: "Landing pages", text: "Pages for paid traffic, matched to the ad behind them.", tools: ["Google Ads", "Meta"], items: ["Message match", "Offer clarity", "Page speed", "Proof"] },
    { title: "Forms and checkout", text: "Fewer fields, clearer errors, no surprise costs.", tools: ["GA4"], items: ["Form analytics", "Error states", "Payment options"] },
  ],
  notFor: [
    "Button-color tests, or a winner called the day the dashboard turns green.",
    "Pages with too few visitors to test. We fix what the research finds instead.",
    <>
      A site that needs rebuilding first. That is <Link href="/services/web-design">web design</Link>.
    </>,
  ],
  close: { title: "Show us where visitors stop", lead: "Tell us the page and what it should do. We reply with what we would look at first." },
};
