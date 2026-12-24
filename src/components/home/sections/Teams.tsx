import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { TeamAgents } from "../TeamAgents";

/** Where it helps: agents by department. */
export function Teams() {
  return (
    <Room ground="porcelain" aria-labelledby="teams-title">
      <div className={o.wrap}>
        <TeamAgents>
          <h2 id="teams-title" className={o.headline}>
            Every team has work a system should do
          </h2>
          <p className={o.lede}>
            The best first agent is rarely the flashiest. It takes the repetitive, rules-heavy work that eats hours every week, and it leaves a person clearly in charge.
          </p>
        </TeamAgents>
      </div>
    </Room>
  );
}
