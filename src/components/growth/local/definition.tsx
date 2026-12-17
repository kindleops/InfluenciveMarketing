import Link from "next/link";
import type { GrowthDef } from "../GrowthPage";
import { LocalFilm } from "./LocalFilm";
import { NapCheck } from "./NapCheck";

/* /services/local-seo: the definition the growth page template renders. */

export const LOCAL: GrowthDef = {
  slug: "local-seo",
  title: ["Found on the map.", "Chosen from the shortlist."],
  lead: "We work on what decides who shows in the map results, and on the profile, reviews and pages that make searchers pick you.",
  film: <LocalFilm id="demo" />,
  toolLink: "Check your listings",
  tool: {
    title: "Do your listings agree?",
    lead: "Put in your name, address and phone as your Business Profile shows them, then as another directory does. See what a search engine would read as a mismatch.",
    note: "Directories copy from each other, so one wrong listing tends to spread.",
    node: <NapCheck />,
  },
  scope: {
    title: "What the work covers",
    lead: "Six areas, for one location or a hundred. Each is held to the same standard across every profile and city.",
    areas: [
      { title: "Business Profile", text: "The listing searchers see first, complete and kept current.", tools: [{ mark: "google", name: "Business Profile" }], items: ["Categories", "Services", "Photos", "Updates and questions"] },
      { title: "Reviews", text: "More recent reviews, asked for at the right moment, and every one answered.", tools: [{ mark: "google", name: "Google" }, { mark: "yelp", name: "Yelp" }], items: ["Review requests", "Replies", "Rating over time", "Policy flags"] },
      { title: "Listings", text: "Your name, address and phone, the same everywhere they appear.", tools: [{ mark: "apple", name: "Apple Business Connect" }, { mark: "facebook", name: "Facebook" }, { mark: "nextdoor", name: "Nextdoor" }], items: ["Data aggregators", "Key directories", "Duplicates", "Corrections"] },
      { title: "Location pages", text: "A page for each location or city served, written for the people there.", tools: [{ mark: "ga4", name: "GA4" }], items: ["Location pages", "Service-area pages", "Local markup", "Internal links"] },
      { title: "Local links", text: "Mentions from the places your area already reads.", tools: [{ mark: "pin", name: "Maps" }], items: ["Local press", "Sponsorships", "Partners", "Associations"] },
      { title: "Tracking", text: "Calls, directions and bookings traced to the profile and pages that earned them.", tools: [{ mark: "ga4", name: "GA4" }, { mark: "pin", name: "Rank grid" }], items: ["Call tracking", "Direction requests", "Rank grids", "Booked jobs"] },
    ],
  },
  notFor: [
    "Purchased reviews, or a promised spot in the map results.",
    "A listing for an address nobody staffs.",
    <>
      Search traffic for an online-only brand. That is <Link href="/services/seo">SEO</Link>.
    </>,
  ],
  close: { title: "Show up where your customers are standing.", lead: "Tell us your locations and the services that matter most. We reply with where we would start." },
};
