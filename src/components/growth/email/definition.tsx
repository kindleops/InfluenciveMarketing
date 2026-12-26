import Link from "next/link";
import type { Definition } from "@/components/decisions/flagship/proof/Shell";
import { EmailFilm } from "./EmailFilm";

/* /services/email-marketing in words (the page: decisions/flagship/inbox/EmailPage.tsx). */

export const EMAIL: Definition = {
  slug: "email-marketing",
  title: "Email worth opening, sent when it helps",
  lead: "We build flows that follow what customers do, campaigns for people likely to want them, and a domain set up to send.",
  film: <EmailFilm id="demo" />,
  photo: "email-letters",
  at: "8% 100%",
  toolLink: "Check a domain",
  areas: [
    { title: "Flows", text: "Messages triggered by what someone does, timed to when it helps.", tools: ["Klaviyo flows"], items: ["Welcome", "Abandoned cart", "Post-purchase", "Replenishment"] },
    { title: "Campaigns", text: "Sends planned around the product calendar, each to the segment it suits.", tools: ["Klaviyo campaigns"], items: ["Calendar", "Copy and design", "Send times", "A/B tests"] },
    { title: "Segments", text: "Audiences built from orders and engagement, kept current automatically.", tools: ["Klaviyo segments"], items: ["Engagement tiers", "Purchase history", "Sunset rules", "Suppression"] },
    { title: "Deliverability", text: "Authenticated domains, clean lists and complaint rates kept low.", tools: ["Postmaster Tools", "Yahoo Sender Hub"], items: ["SPF, DKIM, DMARC", "One-click unsubscribe", "Warm-up", "List hygiene"] },
    { title: "Sign-up", text: "Forms that ask at the right moment and say what subscribers will get.", tools: ["Klaviyo forms"], items: ["Forms and pop-ups", "Consent records", "SMS opt-in", "Preference center"] },
    { title: "Measurement", text: "Revenue from email checked against a holdout, not only the platform’s own count.", tools: ["GA4", "Shopify"], items: ["Flow reporting", "Holdout groups", "Attribution windows", "Cohorts"] },
  ],
  notFor: [
    "Bought or rented lists, or mail to people who did not sign up.",
    "Daily blasts to everyone on the list.",
    <>
      Automation across sales and support systems. That is <Link href="/services/marketing-automation">marketing automation</Link>.
    </>,
  ],
  close: { title: "Show us what you send", lead: "Tell us your platform and the flows you have. We reply with where we would start." },
};
