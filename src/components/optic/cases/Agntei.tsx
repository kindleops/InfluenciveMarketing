import type { CSSProperties } from "react";
import type { WorkItem } from "@/content/work";
import { Close, Optic, Room } from "../Optic";
import o from "../optic.module.css";
import { Looking, LookAll } from "./Looking";
import { Matrix } from "./Matrix";
import { SCHEDULE_NARROW, TASK_COLUMN, TEAM } from "./agntei-shots";
import { Built, Capture, Does, Next, Stands, Words, cx, inOrder, plan } from "./parts";
import s from "./agntei.module.css";

/*
 * /work/agntei. Black, with the product's one amber: who is at work and who
 * waits, and what each provider can be stopped from doing. The agents, the
 * matrix and the five lines of a task are typed from the captures.
 */

const TASK = [
  ["Agent", "Nova, Engineer"],
  ["Execution", "Not started"],
  ["Deliverable", "Nothing yet"],
  ["Checks", "None recorded"],
  ["Approval", "Not yet"],
];

/*
 * The agents as the World Builder screen shows them, the one at work first.
 * Sentry waits for the focus styles, which are queued with Iris. The number
 * is the place of the portrait in its picture.
 */
const AGENTS: [name: string, role: string, state: string, face: number][] = [
  ["Nova", "Engineer", "Implementing", 3],
  ["Sentry", "QA and Security", "Waiting for Iris", 6],
  ["Iris", "Designer", "Queued", 4],
  ["Forge", "Engineer", "Queued", 2],
  ["Scout", "Researcher", "Queued", 5],
  ["Atlas", "Chief of Staff", "Idle", 0],
  ["Maven", "Project Lead", "Idle", 1],
  ["Quinn", "Finance Analyst", "Idle", 7],
];

export function Agntei({ item }: { item: WorkItem }) {
  const shots = inOrder(item, ["agntei-workforce-floor-desktop", "agntei-world-desktop", "agntei-review-center-desktop", "agntei-mission-cockpit-desktop", "agntei-workforce-teams-mobile"]);
  return (
    <Optic className={s.page}>
      <Looking shots={shots}>
        <Room as="header" bleed className={s.open} aria-labelledby="page-title">
          <Words
            item={item}
            className={cx(o.wrap, s.words)}
            lead="Our own command center for AI agents. They hold seats in companies and teams, take work as missions, and stop where a person has to approve."
            note="Own product, in development and used internally. The agents and companies shown here are fictional."
          />
          <div className={o.wrap}>
            <ul className={s.board} role="list" aria-label="The eight agents and what each is doing">
              {AGENTS.map(([name, role, state, face]) => (
                <li key={name} data-working={state === "Implementing" ? "" : undefined}>
                  <div className={s.who}>
                    <span className={s.face} style={{ "--i": face } as CSSProperties} aria-hidden="true" />
                    <b>{name}</b> <span>{role}</span>
                  </div>
                  <p>{state}</p>
                </li>
              ))}
            </ul>
            <div className={s.boardWords}>
              <h2 className={o.title}>Every agent has a name, a role and a state</h2>
              <div>
                <p className={o.body}>The role comes from a template that lists what an agent can and cannot do. The state comes from its recorded activity.</p>
                <LookAll first="/work/agntei/agntei-world-desktop.webp">See the screen</LookAll>
              </div>
            </div>
          </div>
        </Room>

        <Room tight className={s.seats} aria-labelledby="seats-title">
          <div className={o.wrap}>
            <div className={s.seatsWords}>
              <h2 id="seats-title" className={o.headline}>
                Each one holds a seat in a company and a team
              </h2>
              <p className={o.lede}>A team says who plans, who builds and who reviews. A timeline shows when each agent starts next.</p>
            </div>
            <Capture framed className={s.floor} wide={SCHEDULE_NARROW} hand={TEAM} />
          </div>
        </Room>

        <Room tight className={s.amber} aria-labelledby="matrix-title">
          <Matrix />
        </Room>

        <Room tight className={s.task} aria-labelledby="task-title">
          <div className={cx(o.wrap, s.taskGrid)}>
            <Capture framed className={s.column} wide={TASK_COLUMN} />
            <div>
              <h2 id="task-title" className={o.headline}>
                A task shows five lines, and the last is yours
              </h2>
              <p className={cx(o.lede, s.taskLead)}>This is the first task of a mission called Checkout accessibility fixes. The host governor had paused new runs while the machine was under pressure, so nothing had started.</p>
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
          <LookAll first="/work/agntei/agntei-workforce-floor-desktop.webp">See all ten screens</LookAll>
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
