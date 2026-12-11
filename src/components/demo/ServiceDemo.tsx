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
};

export function ServiceDemo({ id }: { id: DemoId }) {
  const C = DEMOS[id];
  return C ? <C /> : null;
}
