import type { CSSProperties, ReactNode } from "react";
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
 * caption and replay control: a cover on an index page. A cover is laid out
 * at the plate's own width and scaled whole into the card's mount, so
 * nothing is cut; COVER_H is each plate's height at that width, which the
 * mount uses to fit it.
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

const COVER_H: Record<string, number> = {
  "guide/technical-seo-audit": 384,
  "guide/website-migration-seo-checklist": 437,
  "guide/how-to-choose-a-marketing-agency": 322,
  "guide/marketing-attribution-models": 408,
  "guide/landing-page-optimization": 430,
  "playbook/creative-testing-system": 334,
  "playbook/speed-to-lead": 467,
  "playbook/topic-cluster-program": 453,
  "research/why-saas-homepages-lose-the-sale": 448,
  "research/paid-search-economics-high-ticket-services": 412,
  "research/organic-search-after-ai-overviews": 539,
  "research/anatomy-of-a-50k-month-acquisition-system": 453,
  "insight/connected-systems": 266,
  "insight/ai-is-infrastructure": 398,
  "insight/website-as-operating-system": 442,
};

export function coverFor(kind: Kind, slug: string, bare = false): ReactNode {
  const key = `${kind}/${slug}`;
  const plate = PLATES[key]?.(bare);
  if (!plate) return null;
  if (!bare) return plate;
  return (
    <div data-cover="" style={{ "--h": COVER_H[key] ?? 420 } as CSSProperties}>
      {plate}
    </div>
  );
}
