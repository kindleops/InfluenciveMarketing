import type { ComponentType } from "react";
import type { Industry } from "../read";
import { Dental } from "./Dental";
import { Ecommerce } from "./Ecommerce";
import { Fintech } from "./Fintech";
import { Healthcare } from "./Healthcare";
import { HomeServices } from "./HomeServices";
import { LawFirms } from "./LawFirms";
import { MultiLocation } from "./MultiLocation";
import { Plain } from "./Plain";
import { Saas } from "./Saas";
import { ProfessionalServices } from "./ProfessionalServices";
import { RealEstate } from "./RealEstate";

/*
 * Industry → its own page. A page is a server component that is handed the
 * industry's words and composes the rooms (../rooms.tsx) and its instrument
 * in its own order. One line here brings it to life; without one the industry
 * gets the plain version.
 */
export const PAGES: Record<string, ComponentType<{ of: Industry }>> = {
  "law-firms": LawFirms,
  "dental-medical-practices": Dental,
  ecommerce: Ecommerce,
  healthcare: Healthcare,
  "home-services": HomeServices,
  "b2b-saas": Saas,
  fintech: Fintech,
  "multi-location": MultiLocation,
  "professional-services": ProfessionalServices,
  "real-estate": RealEstate,
};

export { Plain };
