import type { WorkItem } from "@/content/work";
import { Close, Optic, Room } from "../Optic";
import o from "../optic.module.css";
import { Looking, LookAll } from "./Looking";
import { Matrix } from "./Matrix";
import { Built, Capture, Does, Next, Stands, Words, cutsOf, cx, inOrder, plan } from "./parts";
import s from "./agntei.module.css";

/*
 * /work/agntei. Black, with the product's one amber: the mission it holds,
 * the agents it seats, and what each provider can be stopped from doing. The
 * matrix and the five lines of a task are typed from the captures.
 */

const TASK = [
  ["Agent", "Nova, Engineer"],
  ["Execution", "Not started"],
  ["Deliverable", "Nothing yet"],
  ["Checks", "None recorded"],
  ["Approval", "Not yet"],
];

export function Agntei({ item }: { item: WorkItem }) {
  const cut = cutsOf(item);
  const shots = inOrder(item, ["agntei-mission-cockpit-desktop", "agntei-world-desktop", "agntei-review-center-desktop", "agntei-mission-cockpit-mobile", "agntei-workforce-floor-desktop"]);
  return (
    <Optic className={s.page}>
      <Looking shots={shots}>
        <Room as="header" bleed className={s.open} aria-labelledby="page-title">
          <Words
            item={item}
            className={cx(o.wrap, s.words)}
            lead="Our own command center for AI agents. They hold seats in companies and teams, take work as missions, and stop where a person has to approve."
            note="Own product, in development and used internally. Not offered publicly yet."
          />
          <Capture first className={s.cockpit} wide={cut("agntei-mission-cockpit-desktop", [84, 62, 1516, 850])} hand={cut("agntei-mission-cockpit-mobile", [0, 250, 1170, 1540])} />
        </Room>

        <Room bleed className={s.agents} aria-labelledby="agents-title">
          <Capture className={s.world} wide={cut("agntei-world-desktop", [92, 176, 1508, 640])} hand={cut("agntei-world-mobile", [30, 880, 1110, 720])} />
          <div className={cx(o.wrap, s.agentsWords)}>
            <h2 id="agents-title" className={o.headline}>
              Every agent has a name, a role and a state
            </h2>
            <p className={o.lede}>Each one comes from a role template that lists what it can and cannot do.</p>
          </div>
        </Room>

        <Room tight className={s.amber} aria-labelledby="matrix-title">
          <Matrix />
        </Room>

        <Room tight className={s.task} aria-labelledby="task-title">
          <div className={cx(o.wrap, s.taskGrid)}>
            <Capture className={s.hand} wide={cut("agntei-mission-cockpit-mobile", [0, 250, 1170, 1540])} />
            <div>
              <h2 id="task-title" className={o.headline}>
                A task shows five lines, and the last is yours
              </h2>
              <p className={cx(o.lede, s.taskLead)}>This is the first task of the mission on the screen. The host governor had paused new runs while the machine was under pressure, so nothing had started.</p>
              <dl className={s.lines}>
                {TASK.map(([k, v]) => (
                  <div key={k} data-lit={k === "Approval" ? "" : undefined}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Room>

        <Does item={item} lead="Coding agents from different providers are capable on their own and hard to run together. AGNTEI decides who owns a task, what each agent may touch and who approves the result. Every line says how it was checked.">
          <LookAll first="/work/agntei/agntei-mission-cockpit-desktop.webp">See all ten screens</LookAll>
        </Does>
        {item.architecture && <Built arch={item.architecture} lit="Human approval" />}
        <Stands item={item} />
        <Next item={item} className={s.next} line="A concierge platform for a private membership. The member asks on a phone, and a person answers from a desk.">
          <Capture className={s.nextShot} wide={{ src: "/work/biluxr/biluxr-member-journey-desktop.webp", w: 1600, h: 1000, at: [498, 136, 890, 430], alt: "A member’s journey in Biluxr: a photograph of a snowed-in chalet with its lights on" }} hand={{ src: "/work/biluxr/biluxr-member-journey-mobile.webp", w: 1170, h: 1992, at: [60, 494, 1050, 720], alt: "" }} />
        </Next>
        <Close title="Tell us which work your agents should take on" lead="Who hands it to them today, which tools they need, and what has to wait for a person." href="/start?from=work" sun={34}>
          {plan}
        </Close>
      </Looking>
    </Optic>
  );
}
