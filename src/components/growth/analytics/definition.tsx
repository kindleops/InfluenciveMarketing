import Link from "next/link";
import type { GrowthDef } from "../GrowthPage";
import { AnalyticsFilm } from "./AnalyticsFilm";
import { Credit } from "./Credit";

/* /services/marketing-analytics: the definition the growth page template renders. */

export const ANALYTICS: GrowthDef = {
  slug: "marketing-analytics",
  title: ["One set of numbers.", "Everyone works from it."],
  lead: "We join your orders to the marketing behind them, test the data before anyone reads it, and report it in one place.",
  film: <AnalyticsFilm id="demo" />,
  toolLink: "Compare the models",
  tool: {
    title: "Who gets the credit?",
    lead: "Lay out a customer's journey and see how five common models split the same sale.",
    note: "None of the five is the truth. A holdout test, where one group sees no ads, measures the real effect.",
    node: <Credit guide="/guides/marketing-attribution-models" />,
  },
  scope: {
    title: "What the work covers",
    layout: "pipeline",
    lead: "Six areas, from the tag on the page to the decision in the meeting, each documented for your team.",
    areas: [
      { title: "Tracking plan", text: "The events and fields that matter, named once and used everywhere.", tools: [{ mark: "googletagmanager", name: "Tag Manager" }], items: ["Event map", "Naming rules", "Consent states"] },
      { title: "Collection", text: "Tags that hold up under ad blockers, consent choices and browser limits.", tools: [{ mark: "googletagmanager", name: "Server-side tagging" }, { mark: "ga4", name: "GA4" }], items: ["Server-side tags", "Consent mode", "Enhanced conversions"] },
      { title: "Warehouse", text: "Orders, sessions and ad spend, joined and tested before anyone reads them.", tools: [{ mark: "googlebigquery", name: "BigQuery" }, { mark: "dbt", name: "dbt" }], items: ["Exports and loads", "Data models", "Tests"] },
      { title: "Reporting", text: "A few reports people open, built on the same definitions.", tools: [{ mark: "studio", name: "Looker Studio" }, { mark: "looker", name: "Looker" }], items: ["Leadership report", "Channel views", "Definitions"] },
      { title: "Attribution", text: "Models compared side by side, with what each one assumes written down.", tools: [{ mark: "ga4", name: "GA4" }], items: ["Model comparison", "Conversion paths", "Offline sales"] },
      { title: "Experiments", text: "Holdout and geo tests that measure what marketing actually caused.", tools: [{ mark: "meta", name: "Meta" }, { mark: "googlebigquery", name: "BigQuery" }], items: ["Holdout tests", "Geo tests", "Media mix models"] },
    ],
  },
  notFor: [
    "A dashboard for its own sake, with no decision waiting on it.",
    "Tracking that collects first and asks about consent later.",
    <>
      Testing pages for more orders. That is <Link href="/services/cro">conversion rate optimization</Link>.
    </>,
  ],
  close: { title: "Show us the numbers nobody agrees on.", lead: "Tell us the decision you are trying to make. We reply with what we would check first." },
};
