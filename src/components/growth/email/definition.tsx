import Link from "next/link";
import type { GrowthDef } from "../GrowthPage";
import { EmailFilm } from "./EmailFilm";
import { SenderCheck } from "./SenderCheck";

/* /services/email-marketing: the definition the growth page template renders. */

export const EMAIL: GrowthDef = {
  slug: "email-marketing",
  title: ["The right message at the right moment.", "Written for the person reading it."],
  lead: "We build the flows that follow what customers do, send campaigns to the people likely to want them, and keep the mail out of spam.",
  film: <EmailFilm id="demo" />,
  toolLink: "Check your sender setup",
  tool: {
    title: "Will Gmail and Yahoo accept your mail?",
    lead: "Tell us how much you send and what your setup has. See which of the mailbox providers' rules you meet, and what to fix first.",
    note: "The rules check the domain, not the email platform. Switching platforms does not fix a missing record.",
    node: <SenderCheck guide="/answers/is-email-marketing-worth-it" />,
  },
  scope: {
    title: "What the work covers",
    lead: "Six areas, from the domain records to the words in the subject line. Each flow and campaign is written for the person who receives it.",
    areas: [
      { title: "Flows", text: "Messages triggered by what someone does, timed to when it helps.", tools: [{ mark: "flow", name: "Klaviyo flows" }], items: ["Welcome", "Abandoned cart", "Post-purchase", "Replenishment"] },
      { title: "Campaigns", text: "Sends planned around the product calendar, each to the segment it suits.", tools: [{ mark: "envelope", name: "Klaviyo campaigns" }], items: ["Calendar", "Copy and design", "Send times", "A/B tests"] },
      { title: "Segments", text: "Audiences built from orders and engagement, kept current automatically.", tools: [{ mark: "segment", name: "Segments" }], items: ["Engagement tiers", "Purchase history", "Sunset rules", "Suppression"] },
      { title: "Deliverability", text: "Authenticated domains, clean lists and complaint rates kept low.", tools: [{ mark: "google", name: "Postmaster Tools" }, { mark: "envelope", name: "DNS records" }], items: ["SPF, DKIM, DMARC", "One-click unsubscribe", "Warm-up", "List hygiene"] },
      { title: "Sign-up", text: "Forms that ask at the right moment and say what subscribers will get.", tools: [{ mark: "segment", name: "Klaviyo forms" }], items: ["Forms and pop-ups", "Consent records", "SMS opt-in", "Preference center"] },
      { title: "Measurement", text: "Revenue from email checked against a holdout, not only the platform's own count.", tools: [{ mark: "ga4", name: "GA4" }, { mark: "flask", name: "Holdout tests" }], items: ["Flow reporting", "Holdout groups", "Attribution windows", "Cohorts"] },
    ],
  },
  notFor: [
    "Bought or rented lists, or mail to people who did not sign up.",
    "Daily blasts to everyone on the list.",
    <>
      Automation across sales and support systems. That is <Link href="/services/marketing-automation">marketing automation</Link>.
    </>,
  ],
  close: { title: "Show us what you send.", lead: "Tell us your platform and the flows you have. We reply with where we would start." },
};
