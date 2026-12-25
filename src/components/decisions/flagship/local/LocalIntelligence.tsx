import env from "../../material/environments.module.css";
import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { Atlas } from "./Atlas";
import { ATLAS } from "./data";
import { Terrain } from "./Terrain";
import s from "./local.module.css";

/*
 * Local SEO's flagship: a geographic intelligence instrument set at the
 * page's fictional business, on an invented town (./Atlas, ./Terrain). The
 * statement stands above it in the page's own type; the map takes the screen. The
 * map is drawn here, on the server, and handed to the instrument whole; the
 * instrument's words (searches, districts, every step of the journey) are
 * server-rendered too. Pages without an entry in ./data render nothing.
 */
export function LocalIntelligence({ industry, identity }: { service: string; industry: string; identity?: { mark: string; name: string; line?: string; color?: string } }) {
  const data = ATLAS[industry];
  if (!data) return null;
  const uid = `atlas-${industry}`;
  // Under the film the words stand in daylight; on an industry page the ground around them is the night's.
  const day = industry === "service";
  return (
    <div className={`${env.terrain} ${s.wrap}`} id="local-intelligence">
      <Room as="header" ground={day ? "porcelain" : "void"} tight>
        <div className={`${o.wrap} ${s.head}`}>
          <h2 id={`${uid}-title`} className={o.headline}>
            {data.title[0]} {data.title[1]}
            <span className="sr-only">.</span>
          </h2>
          <div>
            <p className={day ? o.lede : o.body}>{data.intro}</p>
            <p className={o.fine}>{data.label}</p>
          </div>
        </div>
      </Room>
      <Atlas data={data} industry={industry} identity={identity} uid={uid}>
        <Terrain uid={uid} />
      </Atlas>
    </div>
  );
}
