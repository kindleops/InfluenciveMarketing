import Link from "next/link";
import type { GrowthDef } from "../GrowthPage";
import { CroFilm } from "./CroFilm";
import { SampleSize } from "./SampleSize";

/* /services/cro: the definition the growth page template renders. */

export const CRO: GrowthDef = {
  slug: "cro",
  title: ["Find what's in the way.", "Then prove it's gone."],
  lead: "We find out why visitors stop, test the fix with a sample set in advance, and call the result only when the sample is in.",
  film: <CroFilm id="demo" />,
  toolLink: "Size a test",
  tool: {
    title: "How long does the test need?",
    layout: "wide",
    lead: "Put in your page's numbers. See how many visitors each version needs, and how many weeks that takes, before anything is built.",
    note: "If the answer is months, the change is too small for the page's traffic. Test something bolder, or fix it without a test.",
    node: <SampleSize guide="/guides/landing-page-optimization" />,
  },
  scope: {
    title: "What the work covers",
    lead: "Six areas, from the first recording watched to the change shipped. Each test starts from evidence, not opinion.",
    areas: [
      { title: "Research", text: "Where visitors stall and why, from their own sessions and words.", tools: [{ mark: "hotjar", name: "Hotjar" }, { mark: "ga4", name: "GA4" }], items: ["Funnel analysis", "Heatmaps", "Session recordings", "Surveys"] },
      { title: "Test design", text: "One clear change per test, with the metric and sample fixed before launch.", tools: [{ mark: "tile", name: "Optimizely" }, { mark: "ga4", name: "GA4" }], items: ["Hypotheses", "Primary metric", "Guardrails", "Sample size"] },
      { title: "Builds", text: "Variations built to the same standard as the live site, checked on every device.", tools: [{ mark: "tile", name: "Optimizely" }, { mark: "googletagmanager", name: "Tag Manager" }], items: ["Variation builds", "QA across devices", "Flicker checks", "Event tracking"] },
      { title: "Analysis", text: "Results read once, at the planned sample, with the interval shown.", tools: [{ mark: "googlebigquery", name: "BigQuery" }, { mark: "ga4", name: "GA4" }], items: ["Intervals", "Sample ratio checks", "Segments", "Write-ups"] },
      { title: "Landing pages", text: "Pages for paid traffic, matched to the ad and the search behind it.", tools: [{ mark: "ads", name: "Google Ads" }, { mark: "meta", name: "Meta" }], items: ["Message match", "Offer clarity", "Page speed", "Proof"] },
      { title: "Forms and checkout", text: "Fewer fields, clearer errors, and no surprise costs at the last step.", tools: [{ mark: "ga4", name: "GA4" }], items: ["Form analytics", "Error states", "Shipping clarity", "Payment options"] },
    ],
  },
  notFor: [
    "Button-color tests, or a winner called the day the dashboard turns green.",
    "Pages with too few visitors to test. We fix what the research finds instead.",
    <>
      A site that needs rebuilding first. That is <Link href="/services/web-design">web design</Link>.
    </>,
  ],
  close: { title: "Show us where visitors stop.", lead: "Tell us the page and what it should do. We reply with what we would look at first." },
};
