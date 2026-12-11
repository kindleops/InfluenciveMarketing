"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { WorldId } from "./registry";

/*
 * One chunk per world: an industry page downloads only its own hero and
 * experience. Both render on the server too, so the page is complete before
 * hydration and without JavaScript.
 */
const load = (id: WorldId) => {
  switch (id) {
    case "realestate":
      return () => import("./worlds/RealEstateWorld");
    case "professional":
      return () => import("./worlds/ProfessionalWorld");
    case "homeservices":
      return () => import("./worlds/HomeServicesWorld");
    case "saas":
      return () => import("./worlds/SaasWorld");
    case "ecommerce":
      return () => import("./worlds/CommerceWorld");
    case "hospitality":
      return () => import("./worlds/HospitalityWorld");
  }
};

const IDS: WorldId[] = ["realestate", "professional", "homeservices", "saas", "ecommerce", "hospitality"];
const HEROES = Object.fromEntries(IDS.map((id) => [id, dynamic(() => load(id)().then((m) => m.Hero))])) as Record<WorldId, ComponentType>;
const EXPERIENCES = Object.fromEntries(IDS.map((id) => [id, dynamic(() => load(id)().then((m) => m.Experience))])) as Record<WorldId, ComponentType>;

export function WorldHero({ id }: { id: WorldId }) {
  const C = HEROES[id];
  return <C />;
}

export function WorldExperience({ id }: { id: WorldId }) {
  const C = EXPERIENCES[id];
  return <C />;
}
