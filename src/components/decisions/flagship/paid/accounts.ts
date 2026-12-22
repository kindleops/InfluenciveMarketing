import type { Account } from "./types";
import { CORBEL, KESTOVA, STACKMOOR, WENDLE } from "./accounts-a";
import { BEXMOOR, CASSOMERE, HALBERWICK, PENMOSS } from "./accounts-b";
import { ARDOSA, HALSETTER, KINROTH } from "./accounts-c";

/** One account per page, by industry slug; "service" is /services/paid-media itself. */
export const ACCOUNTS: Record<string, Account> = {
  service: KESTOVA,
  ecommerce: WENDLE,
  "b2b-saas": STACKMOOR,
  "home-services": CORBEL,
  fintech: PENMOSS,
  "law-firms": CASSOMERE,
  "dental-medical-practices": HALBERWICK,
  healthcare: BEXMOOR,
  "multi-location": KINROTH,
  "hospitality-luxury": ARDOSA,
  "real-estate": HALSETTER,
};
