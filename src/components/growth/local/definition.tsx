import Link from "next/link";
import { LocalIntelligence } from "@/components/decisions/flagship/local/LocalIntelligence";
import type { GrowthDef } from "../GrowthPage";
import { LocalFilm } from "./LocalFilm";
import { ACCOUNT } from "./model";
import { NapCheck } from "./NapCheck";

/* /services/local-seo: what the growth page renders. */

export const LOCAL: GrowthDef = {
  slug: "local-seo",
  title: "Found on the map and chosen from the shortlist",
  lead: "We work on what decides who shows in the map results, and on what makes searchers pick you.",
  film: <LocalFilm id="demo" />,
  feature: <LocalIntelligence service="local-seo" industry="service" identity={{ mark: ACCOUNT.initial, name: ACCOUNT.name, color: ACCOUNT.tint }} />,
  toolLink: "Check listings",
  tool: {
    title: "Do your listings agree?",
    lead: "Enter your details as your Business Profile shows them, then as a directory does, and see what reads as a mismatch.",
    note: "Directories copy each other, so one wrong listing spreads.",
    node: <NapCheck />,
  },
  scene: {
    still: "local-town",
    title: "Get chosen from the map’s short list",
    lead: "When someone nearby searches, a few names light up. We work on what puts yours among them, and on what makes people pick it.",
  },
  scope: {
    title: "What we keep up on the map",
    set: "beside",
    lead: "Six areas, for one location or a hundred, held to one standard.",
    areas: [
      { title: "Business Profile", text: "The listing searchers see first, complete and current.", tools: [{ mark: "google", name: "Business Profile" }], items: ["Categories", "Services", "Photos"] },
      { title: "Reviews", text: "Asked for at the right moment, each answered.", tools: [{ mark: "google", name: "Google" }, { mark: "yelp", name: "Yelp" }], items: ["Review requests", "Replies", "Policy flags"] },
      { title: "Listings", text: "Name, address and phone, the same everywhere.", tools: [{ mark: "apple", name: "Apple Business Connect" }, { mark: "facebook", name: "Facebook" }, { mark: "house", name: "Nextdoor" }], items: ["Aggregators", "Duplicates", "Corrections"] },
      { title: "Location pages", text: "A page for each place served, written for its people.", tools: [{ mark: "google", name: "Search Console" }], items: ["Service-area pages", "Local markup", "Internal links"] },
      { title: "Local links", text: "Mentions from the places your area already reads.", tools: [{ mark: "tile", name: "Ahrefs" }], items: ["Local press", "Sponsorships", "Associations"] },
      { title: "Tracking", text: "Calls, directions and bookings traced to what earned them.", tools: [{ mark: "ga4", name: "GA4" }, { mark: "tile", name: "CallRail" }], items: ["Call tracking", "Rank grids", "Booked jobs"] },
    ],
  },
  notFor: [
    "Purchased reviews, or a promised spot in the map results.",
    "A listing for an address nobody staffs.",
    <>
      Search traffic for an online-only brand. That is <Link href="/services/seo">SEO</Link>.
    </>,
  ],
  close: { title: "Show up where your customers are standing", lead: "Tell us your locations and the services that matter most. We reply with where we would start." },
};
