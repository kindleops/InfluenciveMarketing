/**
 * Routes whose hero is individually art-directed. A route listed here renders
 * its own hero (src/components/heroes/routes/<id>.tsx) instead of the shared
 * split LandingHero.
 */
export type HeroId =
  | "service-backend-development"
  | "service-frontend-development"
  | "service-web-app-development"
  | "service-web-design"
  | "service-ai-agent-development"
  | "service-custom-ai-development"
  | "service-ai-automation"
  | "service-workflow-automation"
  | "service-seo"
  | "service-local-seo"
  | "service-marketing-analytics"
  | "service-branding"
  | "service-content-marketing"
  | "service-paid-media"
  | "service-cro"
  | "service-email-marketing"
  | "service-social-media"
  | "service-marketing-automation"
  | "industry-real-estate"
  | "industry-professional-services"
  | "industry-home-services"
  | "industry-b2b-saas"
  | "industry-ecommerce"
  | "industry-hospitality-luxury"
  | "industry-healthcare"
  | "industry-fintech"
  | "industry-law-firms"
  | "industry-dental-medical-practices"
  | "industry-multi-location";

export const SERVICE_HERO: Partial<Record<string, HeroId>> = Object.fromEntries(
  ["backend-development", "frontend-development", "web-app-development", "web-design", "ai-agent-development", "custom-ai-development", "ai-automation", "workflow-automation", "seo", "local-seo", "marketing-analytics", "branding", "content-marketing", "paid-media", "cro", "email-marketing", "social-media", "marketing-automation"].map((s) => [s, `service-${s}` as HeroId]),
);
export const INDUSTRY_HERO: Partial<Record<string, HeroId>> = Object.fromEntries(
  ["real-estate", "professional-services", "home-services", "b2b-saas", "ecommerce", "hospitality-luxury", "healthcare", "fintech", "law-firms", "dental-medical-practices", "multi-location"].map((s) => [s, `industry-${s}` as HeroId]),
);
