/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * The Labs page table with the Fenholm example website's inner routes added.
 * Kept apart from ./seo.ts because the site's route table imports its page
 * components: only the Fenholm route (which renders them anyway) and the SEO
 * manifest import this module, so no other Labs page carries the site's code. */

import { routes } from "@/labs/sites/fenholm/routes";
import { LABS_PAGES, sitePages, type LabsPage } from "./seo";

export const FENHOLM_PAGES: LabsPage[] = [...LABS_PAGES, ...sitePages(routes)];
