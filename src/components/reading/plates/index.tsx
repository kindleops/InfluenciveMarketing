import type { ReactNode } from "react";
import { AnswerPlate } from "./Answer";
import { AttributionPlate } from "./Attribution";
import { AuditPlate } from "./Audit";
import { BudgetPlate } from "./Budget";
import { ChainPlate } from "./Chain";
import { ClusterPlate } from "./Cluster";
import { FitPlate } from "./Fit";
import { HomepagePlate } from "./Homepage";
import { HubPlate } from "./Hub";
import { InboxPlate } from "./Inbox";
import { LandingPlate } from "./Landing";
import { RedirectsPlate } from "./Redirects";
import { RoutingPlate } from "./Routing";
import { SeamsPlate } from "./Seams";
import { TrackerPlate } from "./Tracker";

/*
 * Each reading page's own plate, by collection and slug. A page without one
 * opens on its text alone. `bare` renders the plate at rest, without its
 * caption and replay control: a cover on an index page.
 */
type Kind = "guide" | "playbook" | "research" | "insight";
const PLATES: Record<string, (bare?: boolean) => ReactNode> = {
  "guide/technical-seo-audit": (b) => <AuditPlate bare={b} />,
  "guide/website-migration-seo-checklist": (b) => <RedirectsPlate bare={b} />,
  "guide/how-to-choose-a-marketing-agency": (b) => <FitPlate bare={b} />,
  "guide/marketing-attribution-models": (b) => <AttributionPlate bare={b} />,
  "guide/landing-page-optimization": (b) => <LandingPlate bare={b} />,
  "playbook/creative-testing-system": (b) => <TrackerPlate bare={b} />,
  "playbook/speed-to-lead": (b) => <RoutingPlate bare={b} />,
  "playbook/topic-cluster-program": (b) => <ClusterPlate bare={b} />,
  "research/why-saas-homepages-lose-the-sale": (b) => <HomepagePlate bare={b} />,
  "research/paid-search-economics-high-ticket-services": (b) => <ChainPlate bare={b} />,
  "research/organic-search-after-ai-overviews": (b) => <AnswerPlate bare={b} />,
  "research/anatomy-of-a-50k-month-acquisition-system": (b) => <BudgetPlate bare={b} />,
  "insight/connected-systems": (b) => <SeamsPlate bare={b} />,
  "insight/ai-is-infrastructure": (b) => <InboxPlate bare={b} />,
  "insight/website-as-operating-system": (b) => <HubPlate bare={b} />,
};

export function coverFor(kind: Kind, slug: string, bare = false): ReactNode {
  return PLATES[`${kind}/${slug}`]?.(bare) ?? null;
}
