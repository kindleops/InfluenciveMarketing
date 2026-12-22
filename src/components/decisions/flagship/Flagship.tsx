import { Orchestration } from "./ai/Orchestration";
import { Crowd } from "./crowd/Crowd";
import { Inbox } from "./inbox/Inbox";
import { LocalIntelligence } from "./local/LocalIntelligence";
import { SearchEngineering } from "./organic/SearchEngineering";
import { Paid } from "./paid/Paid";
import { Prism } from "./prism/Prism";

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
  // One working day and how far the system may act alone. The healthcare agent page carries it too.
  if (p.service === "ai-automation" || (p.service === "ai-agent-development" && p.industry === "healthcare")) return <Orchestration {...p} />;
  // Twelve weeks of one account's money, the last four of them the visitor's.
  if (p.service === "paid-media") return <Paid {...p} />;
  // One test as a crowd, called early or not, then a thousand of it.
  if (p.service === "cro") return <Crowd {...p} />;
  // One reader's year of the business's mail, sent by the visitor.
  if (p.service === "email-marketing") return <Inbox {...p} />;
  // Three counts of one month as light, brought together and then split by credit.
  if (p.service === "marketing-analytics") return <Prism {...p} />;
  return null;
}
