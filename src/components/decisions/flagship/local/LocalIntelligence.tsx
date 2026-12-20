import env from "../../material/environments.module.css";
import { Atlas } from "./Atlas";
import { ATLAS } from "./data";
import { Terrain } from "./Terrain";
import s from "./local.module.css";

/*
 * Local SEO's flagship: a geographic intelligence instrument set at the
 * page's fictional business, on an invented town (./Atlas, ./Terrain). The
 * map is drawn here, on the server, and handed to the instrument whole; the
 * instrument's words (searches, districts, every step of the journey) are
 * server-rendered too. Pages without an entry in ./data render nothing.
 */
export function LocalIntelligence({ industry, identity }: { service: string; industry: string; identity?: { mark: string; name: string; line?: string; color?: string } }) {
  const data = ATLAS[industry];
  if (!data) return null;
  const uid = `atlas-${industry}`;
  return (
    <div className={`${env.terrain} ${s.wrap}`} id="local-intelligence">
      <Atlas data={data} industry={industry} identity={identity} uid={uid}>
        <Terrain uid={uid} />
      </Atlas>
    </div>
  );
}
