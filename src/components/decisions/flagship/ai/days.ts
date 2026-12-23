import type { WorkDay } from "./types";
import { ACCOUNTING } from "./day-accounting";
import { CLINIC } from "./day-clinic";
import { DENTAL } from "./day-dental";
import { STORE } from "./day-ecommerce";
import { HOME } from "./day-home";
import { LAW } from "./day-law";
import { PAYABLES } from "./day-payables";
import { REALTY } from "./day-realestate";

/**
 * One day per page, by industry slug; "service" is /services/ai-automation
 * itself, and "healthcare" is /services/ai-agent-development/healthcare.
 */
export const DAYS: Record<string, WorkDay> = {
  service: PAYABLES,
  "dental-medical-practices": DENTAL,
  "law-firms": LAW,
  ecommerce: STORE,
  "home-services": HOME,
  "real-estate": REALTY,
  "professional-services": ACCOUNTING,
  healthcare: CLINIC,
};
