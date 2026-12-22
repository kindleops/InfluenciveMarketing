import { dental, hotel, law, tools } from "./sites-a";
import { homes, linen, ortho, roofing } from "./sites-b";
import { card, crane, studio } from "./sites-c";
import type { Site } from "./types";

/** The example site each page shows: the service page's own, and one for every industry. */
export const SITES: Record<string, Site> = {
  service: tools,
  "hospitality-luxury": hotel,
  "law-firms": law,
  "dental-medical-practices": dental,
  "real-estate": homes,
  healthcare: ortho,
  "home-services": roofing,
  ecommerce: linen,
  fintech: card,
  "professional-services": studio,
  "b2b-saas": crane,
};
