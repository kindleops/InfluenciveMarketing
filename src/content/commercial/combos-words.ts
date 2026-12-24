/*
 * The words the service × industry template (/services/<service>/<industry>)
 * needs in a sentence. A catalog name ("Marketing Automation & AI Workflows",
 * "Hospitality & luxury") is a label: it reads wrong inside a heading. So each
 * place that puts a service or an industry in a sentence takes its words from
 * here, and each page's last line is written for its service.
 */

/** A name that stays on one line ("AI automation" never breaks after "AI"). */
const whole = (name: string) => name.replaceAll(" ", "\u00a0");

/** A service, as it is said in a sentence: "What changes about paid media for …". */
export const SERVICE_IN_WORDS: Record<string, string> = {
  seo: "SEO",
  "local-seo": whole("local SEO"),
  "paid-media": whole("paid media"),
  "web-design": whole("web design"),
  "web-app-development": whole("web app development"),
  "social-media": whole("social media"),
  "content-marketing": whole("content marketing"),
  "email-marketing": whole("email marketing"),
  "marketing-automation": whole("marketing automation"),
  "marketing-analytics": whole("marketing analytics"),
  cro: "conversion rate optimization",
  "ai-automation": whole("AI automation"),
  "ai-agent-development": whole("AI agents"),
};

/** Who the work is for, as it is said after "for". */
export const INDUSTRY_IN_WORDS: Record<string, string> = {
  ecommerce: "ecommerce brands",
  "b2b-saas": "B2B SaaS companies",
  healthcare: "healthcare providers",
  "professional-services": "professional services firms",
  "home-services": "home services companies",
  fintech: "fintech companies",
  "law-firms": "law firms",
  "real-estate": "real estate teams",
  "dental-medical-practices": "dental and medical practices",
  "hospitality-luxury": "hotels and restaurants",
  "multi-location": "multi-location brands",
};

export interface ComboClose {
  title: string;
  body: string;
}

/**
 * How a page ends, by service: the request its parent service page ends on,
 * so a reader who came through either hears one voice. Where a trade has its
 * own word for a customer or an inquiry, the pairing has its own line below.
 */
const BY_SERVICE: Record<string, ComboClose> = {
  seo: {
    title: "Find out what is holding your site back",
    body: "Tell us about the site. We reply with where we would start.",
  },
  "local-seo": {
    title: "Show up where your customers are standing",
    body: "Tell us your locations and the services that matter most. We reply with where we would start.",
  },
  "paid-media": {
    title: "Show us the ad account",
    body: "Tell us what you spend and what it has to return. We reply with where we would start.",
  },
  "web-design": {
    title: "What can’t you change today?",
    body: "Send the address of your site and the change you have been waiting on. We reply with why it is hard and what we would do.",
  },
  "web-app-development": {
    title: "What does your team need to run on?",
    body: "Tell us who will use it. We reply with the smallest version worth building first.",
  },
  "social-media": {
    title: "Show us last month’s posts",
    body: "We reply with the ones we would keep, and what is missing.",
  },
  "content-marketing": {
    title: "What do your buyers keep asking?",
    body: "Send us the question your sales team answers most often. We reply with who we would interview and what we would ask them.",
  },
  "email-marketing": {
    title: "Show us what you send",
    body: "Tell us your platform and the flows you have. We reply with where we would start.",
  },
  "marketing-automation": {
    title: "What happened to last month’s leads?",
    body: "Tell us which rules you have and where leads go missing. We reply with what we would try first, and what we would leave alone.",
  },
  "marketing-analytics": {
    title: "Show us the numbers nobody agrees on",
    body: "Tell us the decision you are trying to make. We reply with what we would check first.",
  },
  cro: {
    title: "Show us where visitors stop",
    body: "Tell us the page and what it should do. We reply with what we would look at first.",
  },
  "ai-automation": {
    title: "Which task eats your week?",
    body: "Tell us what it is and how often it comes up. We reply with whether it is worth automating.",
  },
  "ai-agent-development": {
    title: "Which task should an agent finish?",
    body: "We reply with whether an agent is the right tool, and what it would need before it could be trusted.",
  },
};

const BY_PAIR: Record<string, ComboClose> = {
  "local-seo/law-firms": {
    title: "Show up where your clients are standing",
    body: "Tell us your offices and the practice areas that matter most. We reply with where we would start.",
  },
  "local-seo/dental-medical-practices": {
    title: "Show up where your patients are standing",
    body: "Tell us your locations and the treatments that matter most. We reply with where we would start.",
  },
  "local-seo/home-services": {
    title: "Show up where your customers are standing",
    body: "Tell us the towns you cover and the jobs you want more of. We reply with where we would start.",
  },
  "local-seo/real-estate": {
    title: "Show up where your clients are standing",
    body: "Tell us your offices and the neighborhoods you work in. We reply with where we would start.",
  },
  "cro/ecommerce": {
    title: "Show us where shoppers stop",
    body: "Tell us the page and what it should do. We reply with what we would look at first.",
  },
  "email-marketing/real-estate": {
    title: "Show us what you send",
    body: "Tell us which platform you use and what goes out today. We reply with where we would start.",
  },
  "marketing-automation/ecommerce": {
    title: "What do customers hear after they order?",
    body: "Tell us which messages go out today, and when. We reply with what we would try first, and what we would leave alone.",
  },
  "content-marketing/healthcare": {
    title: "What do your patients keep asking?",
    body: "Send us the question your front desk answers most often. We reply with who we would interview and what a clinician would have to check.",
  },
  "content-marketing/fintech": {
    title: "What do your customers keep asking?",
    body: "Send us the question your support team answers most often. We reply with who we would interview and what compliance would have to see.",
  },
  "ai-agent-development/healthcare": {
    title: "Which calls should an agent finish?",
    body: "Tell us what callers ask for and where the schedule lives. We reply with whether an agent is the right tool, and what it must hand to your staff.",
  },
};

/** The last line of a service × industry page. */
export function comboClose(service: string, industry: string): ComboClose {
  return (
    BY_PAIR[`${service}/${industry}`] ??
    BY_SERVICE[service] ?? {
      title: "What should we look at first?",
      body: "Tell us where things stand. We reply with where we would start.",
    }
  );
}
