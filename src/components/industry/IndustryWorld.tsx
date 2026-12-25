"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { WorldId } from "./registry";

/*
 * One chunk per world: an industry page downloads only its own instrument.
 * It renders on the server too, so the page is complete before hydration and
 * without JavaScript.
 */
// Each import() is written inline inside dynamic() so Next can trace the
// module and include its CSS in the server-rendered HTML.
// Hospitality has a page of its own (../industry-hub) and none here.
const EXPERIENCES: Partial<Record<WorldId, ComponentType>> = {
  realestate: dynamic(() => import("./worlds/RealEstateWorld").then((m) => m.Experience)),
  professional: dynamic(() => import("./worlds/ProfessionalWorld").then((m) => m.Experience)),
  homeservices: dynamic(() => import("./worlds/HomeServicesWorld").then((m) => m.Experience)),
  saas: dynamic(() => import("./worlds/SaasWorld").then((m) => m.Experience)),
  ecommerce: dynamic(() => import("./worlds/CommerceWorld").then((m) => m.Experience)),
};

export function WorldExperience({ id }: { id: WorldId }) {
  const C = EXPERIENCES[id];
  return C ? <C /> : null;
}
