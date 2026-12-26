import Link from "next/link";
import { FlowRoute } from "@/components/flows/FlowRoute";
import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { FLOWS, HOME_FLOWS } from "@/content/flows";
import s from "./flows.module.css";
import c from "../calendar.module.css";

/** Show me it working: real tools, played end to end. */
export function Flows() {
  return (
    <Room ground="void" className={`${s.room} ${c.hours}`} aria-labelledby="flows-title">
      <div className={`${o.wrap} ${s.head}`}>
        <h2 id="flows-title" className={o.headline}>
          Watch the work move between your tools
        </h2>
        <p className={o.body}>
          What starts each flow, where the model decides, where a person signs off and what lands in every tool.{" "}
          <Link href="/automations" className={o.link}>
            See every example
          </Link>
        </p>
      </div>
      <FlowRoute flows={HOME_FLOWS.map((id) => FLOWS.find((f) => f.id === id)!)} label="Automation examples" />
    </Room>
  );
}
