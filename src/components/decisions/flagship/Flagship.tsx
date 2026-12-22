import { LocalIntelligence } from "./local/LocalIntelligence";
import { SearchEngineering } from "./organic/SearchEngineering";
import { Twice } from "./automation/Twice";
import { SocialShoot } from "./social/Shoot";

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
  if (p.service === "social-media") return <SocialShoot industry={p.industry} />;
  if (p.service === "marketing-automation") return <Twice industry={p.industry} />;
  return null;
}
