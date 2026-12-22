import { Agents } from "./exam/Agents";
import { Orchestration } from "./ai/Orchestration";
import { LocalIntelligence } from "./local/LocalIntelligence";
import { SearchEngineering } from "./organic/SearchEngineering";
import { Paid } from "./paid/Paid";
import { WebApps } from "./record/WebApps";

/*
 * A service's flagship instrument: one large, interactive demonstration that
 * sits between the hero and the chapters on that service's industry pages.
 * Services without one render nothing. Every business, place, keyword and
 * figure inside an instrument is fictional and labelled as an example.
 */
type Props = {
  service: string;
  industry: string;
  identity?: { mark: string; name: string; line?: string; color?: string };
};

export function Flagship(p: Props) {
  if (p.service === "local-seo") return <LocalIntelligence {...p} />;
  if (p.service === "seo") return <SearchEngineering {...p} />;
  // One working day and how far the system may act alone.
  if (p.service === "ai-automation") return <Orchestration {...p} />;
  // The exam an agent sits before it meets a customer.
  if (p.service === "ai-agent-development") return <Agents {...p} />;
  // Four people's screens on one record, and the repository under them.
  if (p.service === "web-app-development") return <WebApps {...p} />;
  // Twelve weeks of one account's money, the last four of them the visitor's.
  if (p.service === "paid-media") return <Paid {...p} />;
  return null;
}
