/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Every route of the Fenwright example website: path, page component, the
 * props it needs and its metadata. The Labs preview renders these through
 * one catch-all route; a packaging script can generate one app/<path>/page.tsx
 * per entry for a standalone Next.js app (set BASE_PATH in paths.ts to ""). */

import type { ComponentType } from "react";
import { ESSAY, PROJECTS } from "./content";
import Contact from "./pages/Contact";
import Essay from "./pages/Essay";
import Home from "./pages/Home";
import Journal from "./pages/Journal";
import Practice from "./pages/Practice";
import Project from "./pages/Project";
import Projects from "./pages/Projects";

export type SiteRoute = {
  /** Site path, without the base path. */
  path: string;
  /** Module path of the page component, relative to this file (for packaging). */
  module: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- each page has its own props
  component: ComponentType<any>;
  props?: Record<string, string>;
  title: string;
  description: string;
};

const SITE = "Fenwright, architects (fictional)";

export const routes: SiteRoute[] = [
  {
    path: "/",
    module: "./pages/Home",
    component: Home,
    title: `Fenwright · Drawn to be built`,
    description: "Fenwright is a fictional architecture practice: an example website by Ascervon Labs, with projects drawn from one model.",
  },
  {
    path: "/projects",
    module: "./pages/Projects",
    component: Projects,
    title: `Projects · ${SITE}`,
    description: "The drawing register: three fictional, unbuilt example projects, each drawn in full.",
  },
  ...PROJECTS.map((p) => ({
    path: `/projects/${p.slug}`,
    module: "./pages/Project",
    component: Project,
    props: { slug: p.slug },
    title: `${p.name} · ${SITE}`,
    description: `${p.line} A fictional example project, unbuilt.`,
  })),
  {
    path: "/practice",
    module: "./pages/Practice",
    component: Practice,
    title: `Practice · ${SITE}`,
    description: "How the practice works: general notes, six stages, how to read the drawings and the roles in the studio.",
  },
  {
    path: "/journal",
    module: "./pages/Journal",
    component: Journal,
    title: `Journal · ${SITE}`,
    description: "Writing about drawing, building and keeping buildings in use.",
  },
  {
    path: `/journal/${ESSAY.slug}`,
    module: "./pages/Essay",
    component: Essay,
    title: `${ESSAY.title} · ${SITE}`,
    description: ESSAY.dek,
  },
  {
    path: "/contact",
    module: "./pages/Contact",
    component: Contact,
    title: `Contact · ${SITE}`,
    description: "Start with the site. An example enquiry form that checks what you type and sends nothing.",
  },
];

export function findRoute(path: string): SiteRoute | undefined {
  const clean = path.replace(/\/+$/, "") || "/";
  return routes.find((r) => r.path === clean);
}
