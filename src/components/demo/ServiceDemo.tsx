"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { DemoId } from "./registry";

/*
 * One chunk per demonstration: a service page downloads only its own demo.
 * Rendered on the server too (the finished state), so the page is complete
 * before hydration and without JavaScript.
 */
const DEMOS: Partial<Record<DemoId, ComponentType>> = {
  backend: dynamic(() => import("./demos/BackendWorkspace")),
  frontend: dynamic(() => import("./demos/FrontendStudio")),
  agents: dynamic(() => import("./demos/AgentWorkforce")),
  workflow: dynamic(() => import("./demos/WorkflowEngine")),
  seo: dynamic(() => import("./demos/SearchAudit")),
  integrations: dynamic(() => import("./demos/IntegrationLab")),
  fullstack: dynamic(() => import("./demos/FullStackTrace")),
  analytics: dynamic(() => import("./demos/InsightWorkspace")),
  design: dynamic(() => import("./demos/DesignStudio")),
  brand: dynamic(() => import("./demos/BrandSystem")),
  aeo: dynamic(() => import("./demos/AnswerEngine")),
  cloud: dynamic(() => import("./demos/EdgeRelease")),
  paid: dynamic(() => import("./demos/CampaignIntelligence")),
  lifecycle: dynamic(() => import("./demos/LifecycleStudio")),
  social: dynamic(() => import("./demos/SocialIntelligence")),
  cro: dynamic(() => import("./demos/ExperimentLab")),
  leadengine: dynamic(() => import("./demos/LeadEngine")),
  localseo: dynamic(() => import("./demos/LocalVisibility")),
  customai: dynamic(() => import("./demos/AIPipeline")),
};

export function ServiceDemo({ id }: { id: DemoId }) {
  const C = DEMOS[id];
  return C ? <C /> : null;
}
