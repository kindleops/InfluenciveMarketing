"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { HeroData } from "./types";
import type { HeroId } from "./registry";

/*
 * One chunk per route hero. Each import() is written inline inside dynamic()
 * so Next can trace the module and server-render its CSS. Heroes render on
 * the server too: the first screen is complete without JavaScript.
 */
const HEROES: Record<HeroId, ComponentType<{ data: HeroData }>> = {
  "service-backend-development": dynamic(() => import("./routes/service-backend-development")),
  "service-frontend-development": dynamic(() => import("./routes/service-frontend-development")),
  "service-web-app-development": dynamic(() => import("./routes/service-web-app-development")),
  "service-web-design": dynamic(() => import("./routes/service-web-design")),
  "service-ai-agent-development": dynamic(() => import("./routes/service-ai-agent-development")),
  "service-custom-ai-development": dynamic(() => import("./routes/service-custom-ai-development")),
  "service-ai-automation": dynamic(() => import("./routes/service-ai-automation")),
  "service-workflow-automation": dynamic(() => import("./routes/service-workflow-automation")),
  "service-seo": dynamic(() => import("./routes/service-seo")),
  "service-local-seo": dynamic(() => import("./routes/service-local-seo")),
  "service-marketing-analytics": dynamic(() => import("./routes/service-marketing-analytics")),
  "service-branding": dynamic(() => import("./routes/service-branding")),
  "service-content-marketing": dynamic(() => import("./routes/service-content-marketing")),
  "service-paid-media": dynamic(() => import("./routes/service-paid-media")),
  "service-cro": dynamic(() => import("./routes/service-cro")),
  "service-email-marketing": dynamic(() => import("./routes/service-email-marketing")),
  "service-social-media": dynamic(() => import("./routes/service-social-media")),
  "service-marketing-automation": dynamic(() => import("./routes/service-marketing-automation")),
  "industry-real-estate": dynamic(() => import("./routes/industry-real-estate")),
  "industry-professional-services": dynamic(() => import("./routes/industry-professional-services")),
  "industry-home-services": dynamic(() => import("./routes/industry-home-services")),
  "industry-b2b-saas": dynamic(() => import("./routes/industry-b2b-saas")),
  "industry-ecommerce": dynamic(() => import("./routes/industry-ecommerce")),
  "industry-hospitality-luxury": dynamic(() => import("./routes/industry-hospitality-luxury")),
  "industry-healthcare": dynamic(() => import("./routes/industry-healthcare")),
  "industry-fintech": dynamic(() => import("./routes/industry-fintech")),
  "industry-law-firms": dynamic(() => import("./routes/industry-law-firms")),
  "industry-dental-medical-practices": dynamic(() => import("./routes/industry-dental-medical-practices")),
  "industry-multi-location": dynamic(() => import("./routes/industry-multi-location")),
};

export function RouteHero({ id, data }: { id: HeroId; data: HeroData }) {
  const C = HEROES[id];
  return <C data={data} />;
}
