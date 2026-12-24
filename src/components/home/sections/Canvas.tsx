import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { WorkflowCanvas } from "../WorkflowCanvas";
import s from "../canvas.module.css";

/** What it looks like: one workflow, with a human fork. */
export function Canvas() {
  return (
    <Room ground="void" aria-labelledby="flow-title">
      <div className={`${o.wrap} ${s.statement}`}>
        <h2 id="flow-title" className={o.display}>
          The model picks the route, and a person makes the hard calls
        </h2>
        <p className={o.lede}>
          Most automations fail quietly at the edges. Ours log every run with the model&rsquo;s reasoning, and send what a retry can&rsquo;t fix to a named owner.
        </p>
      </div>
      <div className={s.wide}>
        <WorkflowCanvas />
      </div>
    </Room>
  );
}
