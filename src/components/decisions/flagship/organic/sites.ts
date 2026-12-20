import { ecommerce, hospitality, homeServices, realEstate, saas } from "./sites-commerce";
import { dental, healthcare, multiLocation } from "./sites-health";
import { fintech, law, professional } from "./sites-regulated";
import type { OrganicSite } from "./types";

/* The example site behind each /services/seo/<industry> page. */
export const SITES: Record<string, OrganicSite> = {
  ecommerce,
  "b2b-saas": saas,
  healthcare,
  "professional-services": professional,
  "home-services": homeServices,
  "law-firms": law,
  "dental-medical-practices": dental,
  "real-estate": realEstate,
  "multi-location": multiLocation,
  "hospitality-luxury": hospitality,
  fintech,
};
