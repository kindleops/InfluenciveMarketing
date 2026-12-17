import type { IndustryHub } from "../types";
import { dentalHub } from "../dental/definition";
import { fintechHub } from "../fintech/definition";
import { hospitalityHub } from "../hospitality/definition";
import { lawHub } from "../law/definition";
import { multiHub } from "../multi/definition";
import { realEstateHub } from "../real-estate/definition";

/*
 * The industry hubs the index can show by their own first moment, keyed by
 * industry slug. The index reads each hub's definition at build time, so a
 * hub's preview is always its current opening window and changes with it.
 * An industry missing here falls back to the index's own preview
 * (./Previews.tsx). A hub built on another branch joins with one line.
 */
export const HUBS: Partial<Record<string, IndustryHub>> = {
  "hospitality-luxury": hospitalityHub,
  fintech: fintechHub,
  "law-firms": lawHub,
  "real-estate": realEstateHub,
  "multi-location": multiHub,
  "dental-medical-practices": dentalHub,
};
