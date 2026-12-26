import Link from "next/link";
import type { Definition } from "@/components/decisions/flagship/proof/Shell";
import { AnalyticsFilm } from "./AnalyticsFilm";

/* /services/marketing-analytics in words (the page: decisions/flagship/prism/AnalyticsPage.tsx). */

export const ANALYTICS: Definition = {
  slug: "marketing-analytics",
  title: "One set of numbers that everyone works from",
  lead: "We join your orders to the marketing behind them, test the data before anyone reads it, and report it in one place.",
  film: <AnalyticsFilm id="demo" />,
  photo: "analytics-prism",
  at: "6% 100%",
  toolLink: "Split a sale",
  areas: [
    { title: "Tracking plan", text: "The events and fields that matter, named once and used everywhere.", tools: ["Tag Manager"], items: ["Event map", "Naming rules", "Consent states"] },
    { title: "Collection", text: "Tags that hold up under ad blockers, consent choices and browser limits.", tools: ["Server-side tagging", "GA4"], items: ["Server-side tags", "Consent mode", "Enhanced conversions"] },
    { title: "Warehouse", text: "Orders, sessions and ad spend, joined and tested before anyone reads them.", tools: ["BigQuery", "dbt"], items: ["Exports and loads", "Data models", "Tests"] },
    { title: "Reporting", text: "A few reports people open, built on the same definitions.", tools: ["Looker Studio", "Looker"], items: ["Leadership report", "Channel views", "Definitions"] },
    { title: "Attribution", text: "Models compared side by side, with what each one assumes written down.", tools: ["GA4"], items: ["Model comparison", "Conversion paths", "Offline sales"] },
    { title: "Experiments", text: "Holdout and geo tests that measure what marketing actually caused.", tools: ["Meta", "BigQuery"], items: ["Holdout tests", "Geo tests", "Media mix models"] },
  ],
  notFor: [
    "A dashboard for its own sake, with no decision waiting on it.",
    "Tracking that collects first and asks about consent later.",
    <>
      Testing pages for more orders. That is <Link href="/services/cro">conversion rate optimization</Link>.
    </>,
  ],
  close: { title: "Show us the numbers nobody agrees on", lead: "Tell us the decision you are trying to make. We reply with what we would check first." },
};
