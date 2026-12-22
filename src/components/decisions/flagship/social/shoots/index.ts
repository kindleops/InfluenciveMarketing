import type { Shoot } from "../types";
import { bungalow } from "./bungalow";
import { clinic } from "./clinic";
import { dogs } from "./dogs";
import { harbor } from "./harbor";
import { lamps } from "./lamps";
import { law } from "./law";
import { porch } from "./porch";

const BY_INDUSTRY: Record<string, Shoot> = {
  "dental-medical-practices": clinic,
  ecommerce: dogs,
  "home-services": porch,
  "hospitality-luxury": harbor,
  "law-firms": law,
  "real-estate": bungalow,
};

/** The shoot an industry page shows; the service page has its own. */
export const shootFor = (industry?: string) => (industry ? BY_INDUSTRY[industry] : undefined) ?? lamps;
export const SHOOTS = [lamps, porch, dogs, harbor, law, bungalow, clinic];
