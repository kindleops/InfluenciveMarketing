"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { WorldId } from "./registry";

/*
 * One chunk per world: an industry page downloads only its own hero and
 * experience. Both render on the server too, so the page is complete before
 * hydration and without JavaScript.
 */
// Each import() is written inline inside dynamic() so Next can trace the
// module and include its CSS in the server-rendered HTML.
const HEROES: Record<WorldId, ComponentType> = {
  realestate: dynamic(() => import("./worlds/RealEstateWorld").then((m) => m.Hero)),
  professional: dynamic(() => import("./worlds/ProfessionalWorld").then((m) => m.Hero)),
  homeservices: dynamic(() => import("./worlds/HomeServicesWorld").then((m) => m.Hero)),
  saas: dynamic(() => import("./worlds/SaasWorld").then((m) => m.Hero)),
  ecommerce: dynamic(() => import("./worlds/CommerceWorld").then((m) => m.Hero)),
  hospitality: dynamic(() => import("./worlds/HospitalityWorld").then((m) => m.Hero)),
};
const EXPERIENCES: Record<WorldId, ComponentType> = {
  realestate: dynamic(() => import("./worlds/RealEstateWorld").then((m) => m.Experience)),
  professional: dynamic(() => import("./worlds/ProfessionalWorld").then((m) => m.Experience)),
  homeservices: dynamic(() => import("./worlds/HomeServicesWorld").then((m) => m.Experience)),
  saas: dynamic(() => import("./worlds/SaasWorld").then((m) => m.Experience)),
  ecommerce: dynamic(() => import("./worlds/CommerceWorld").then((m) => m.Experience)),
  hospitality: dynamic(() => import("./worlds/HospitalityWorld").then((m) => m.Experience)),
};

export function WorldHero({ id }: { id: WorldId }) {
  const C = HEROES[id];
  return <C />;
}

export function WorldExperience({ id }: { id: WorldId }) {
  const C = EXPERIENCES[id];
  return <C />;
}
