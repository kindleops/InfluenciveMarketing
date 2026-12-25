/*
 * Other words people type for a page. The index route adds them to each entry,
 * where they are matched and never shown. Only the route imports this file.
 */

export const SERVICE_WORDS: Record<string, string> = {
  "ai-automation": "artificial intelligence|automate|ai agents",
  "ai-agent-development": "ai agents|chatbot|chat bot|assistant|virtual assistant|ai receptionist|voice agent",
  "workflow-automation": "zapier|make|n8n|integrations|connect tools|automate",
  "custom-ai-development": "llm|gpt|chatgpt|rag|machine learning|artificial intelligence|chatbot",
  "web-app-development": "app|apps|web application|software|custom software|software development|saas development|mvp|portal|dashboard|internal tool|developer|programmer",
  "frontend-development": "react|next.js|nextjs|ui|interface|developer|programmer",
  "backend-development": "api|integrations|database|server|developer|programmer",
  seo: "search engine optimization|google|google ranking|rank on google|organic traffic",
  "paid-media": "ppc|google ads|facebook ads|meta ads|linkedin ads|advertising|ads|paid search|paid social|sem",
  "web-design": "website|web site|website design|web development|web designer|web developer|landing page|wordpress|webflow|cms",
  "social-media": "instagram|facebook|linkedin|tiktok|social|smm",
  cro: "cro|a/b testing|landing page|conversions",
  branding: "brand|logo|logo design|brand identity|rebrand|naming",
  "content-marketing": "blog|blogging|articles|copywriting|writing",
  "email-marketing": "newsletter|email campaigns|klaviyo|sms|lifecycle",
  "marketing-analytics": "google analytics|ga4|tracking|reporting|dashboard|attribution|measurement|data",
  "marketing-automation": "hubspot|salesforce|crm|lead nurturing|email automation",
  "local-seo": "google maps|google business profile|map pack|local search|search engine optimization",
};

export const INDUSTRY_WORDS: Record<string, string> = {
  ecommerce: "online store|online shop|shopify|retail|retailer|dtc",
  "b2b-saas": "software company|startup|tech company",
  healthcare: "hospital|clinic|medical|doctor|health",
  "professional-services": "accountant|accounting|cpa|consultant|consulting|financial advisor|architect",
  "home-services": "plumber|plumbing|hvac|heating and cooling|electrician|roofer|roofing|contractor|landscaper|landscaping|cleaner|cleaning|handyman|painter|pest control",
  fintech: "bank|banking|payments|finance|lending|insurance",
  "law-firms": "lawyer|attorney|legal|legal services",
  "real-estate": "realtor|real estate agent|broker|brokerage|property",
  "multi-location": "chain|branches|stores",
  "dental-medical-practices": "dentist|dentistry|orthodontist|doctor|clinic|medical practice",
  "hospitality-luxury": "hotel|restaurant|resort|travel",
};

/** What each of our own products is called by people who do not know its name. */
export const WORK_WORDS: Record<string, string> = {
  signpro: "sign pro|e-signature|esignature|electronic signature|digital signature|signature|e-sign|contract signing|sign documents|sign a contract|agreement software|contracts",
  agntei: "ai workforce|ai agents|agent platform|agent orchestration|agents",
  biluxr: "concierge|membership|member app|luxury",
  reivesti: "real estate investing|real estate platform|rentals|property marketplace|investment platform",
  "this-website": "this site|website",
};

/** For an answer whose question is about money. */
export const COST_WORDS = "price|prices|pricing|budget|fees|rates";
