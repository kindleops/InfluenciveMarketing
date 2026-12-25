import Link from "next/link";
import type { GrowthDef } from "../GrowthPage";
import { Paid } from "@/components/decisions/flagship/paid/Paid";
import { BidCeiling } from "./BidCeiling";
import { PaidFilm } from "./PaidFilm";

/* /services/paid-media: what the growth page renders. */

export const PAID: GrowthDef = {
  slug: "paid-media",
  title: ["Paid media that answers", "to revenue"],
  lead: "We run search, social and shopping as one budget, and move spend toward what your own sales confirm.",
  film: <PaidFilm id="demo" />,
  feature: <Paid industry="service" />,
  toolLink: "Work out your bid ceiling",
  tool: {
    title: "What can you pay for a click?",
    lead: "Put in your numbers to see the most a click can cost before a new customer loses you money.",
    note: "Auction prices decide whether you win the click. This says where to stop.",
    node: <BidCeiling guide="/research/paid-search-economics-high-ticket-services" />,
  },
  scene: {
    still: "paid-lightbox",
    title: "One poster, many auctions",
    lead: "The same offer runs in search, in a feed and on a shopping page, and each place sells its space by auction. One budget decides where it is worth the price.",
  },
  scope: {
    title: "What the work covers",
    set: "pairs",
    lead: "Six areas, one budget. Ad platforms grade their own homework, so each is judged on your orders.",
    areas: [
      { title: "Search", text: "Brand, non-brand and competitor terms, judged apart.", tools: [{ mark: "ads", name: "Google Ads" }], items: ["Search terms", "Bidding", "Negative keywords"] },
      { title: "Social", text: "Prospecting and retargeting, measured apart.", tools: [{ mark: "meta", name: "Meta" }, { mark: "tiktok", name: "TikTok" }], items: ["Audiences", "Placements", "Frequency"] },
      { title: "Shopping", text: "Feeds organized around margin and stock.", tools: [{ mark: "google", name: "Merchant Center" }], items: ["Product titles", "Custom labels", "Performance Max"] },
      { title: "Creative", text: "New ads in steady supply, each test asking one question.", tools: [{ mark: "meta", name: "Ads Manager" }], items: ["Hooks", "Static and video", "Fatigue checks"] },
      { title: "Measurement", text: "Sales passed back to each platform, and checked against orders.", tools: [{ mark: "ga4", name: "GA4" }, { mark: "googletagmanager", name: "Tag Manager" }], items: ["Conversion tracking", "Reconciliation", "Holdout tests"] },
      { title: "Budget", text: "Money moved toward what holds up.", tools: [{ mark: "ads", name: "Google Ads" }, { mark: "meta", name: "Meta" }], items: ["Marginal cost", "Channel mix", "Forecasts"] },
    ],
  },
  notFor: [
    "A return on ad spend written into the contract.",
    "Ads for an offer that does not yet sell any other way.",
    "New creative once a quarter at most.",
    <>
      Customers who find you without paying for each click. That is <Link href="/services/seo">SEO</Link>.
    </>,
  ],
  close: { title: "Show us the account", lead: "Tell us what you spend and what it has to return. We reply with where we would start." },
};
