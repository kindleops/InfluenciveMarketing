import Link from "next/link";
import type { GrowthDef } from "../GrowthPage";
import { BidCeiling } from "./BidCeiling";
import { PaidFilm } from "./PaidFilm";

/* /services/paid-media: the definition the growth page template renders. */

export const PAID: GrowthDef = {
  slug: "paid-media",
  title: ["Paid media that answers", "to revenue."],
  lead: "We run search, social and shopping as one budget, make the ads, and move spend toward what your own sales confirm.",
  film: <PaidFilm id="demo" />,
  toolLink: "Work out your bid ceiling",
  tool: {
    title: "What can you pay for a click?",
    lead: "Put in your own numbers. The answer is the most a click can cost before each new customer loses you money.",
    note: "Auction prices decide whether that is enough to win the click. This tells you where to stop.",
    node: <BidCeiling guide="/research/paid-search-economics-high-ticket-services" />,
  },
  scope: {
    title: "What the work covers",
    lead: "Six areas, run as one budget. Each is judged on the sales it causes, not the sales a platform claims.",
    areas: [
      { title: "Search", text: "Intent-led campaigns, with brand, non-brand and competitor terms judged apart.", tools: [{ mark: "ads", name: "Google Ads" }], items: ["Account structure", "Search terms", "Bidding", "Negative keywords"] },
      { title: "Social", text: "Prospecting and retargeting where your buyers spend their attention, measured apart.", tools: [{ mark: "meta", name: "Meta" }, { mark: "tiktok", name: "TikTok" }], items: ["Audiences", "Placements", "Frequency", "Pacing"] },
      { title: "Shopping", text: "Product feeds organized around margin and stock, so spend goes to products worth selling.", tools: [{ mark: "google", name: "Merchant Center" }], items: ["Product titles", "Custom labels", "Performance Max", "Feed fixes"] },
      { title: "Creative", text: "A steady supply of new ads, each round of tests asking one question.", tools: [{ mark: "meta", name: "Ads Manager" }], items: ["Concepts and hooks", "Static and video", "Test rounds", "Fatigue checks"] },
      { title: "Measurement", text: "The sales that matter passed back to each platform, and every claim checked against your orders.", tools: [{ mark: "ga4", name: "GA4" }, { mark: "googletagmanager", name: "Tag Manager" }], items: ["Conversion tracking", "Offline conversions", "Reconciliation", "Holdout tests"] },
      { title: "Budget", text: "Money moved toward what holds up, with the cost of each extra sale in view.", tools: [{ mark: "ads", name: "Google Ads" }, { mark: "meta", name: "Meta" }], items: ["Pacing", "Marginal cost", "Channel mix", "Forecasts"] },
    ],
  },
  notFor: [
    "A return on ad spend written into the contract.",
    "Ads for an offer that does not yet sell through sales or search.",
    "New creative once a quarter at most.",
    <>
      Customers who find you without paying for each click. That is <Link href="/services/seo">SEO</Link>.
    </>,
  ],
  close: { title: "Show us the account.", lead: "Tell us what you spend and what it has to return. We reply with where we would start." },
};
