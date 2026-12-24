import type { CSSProperties } from "react";
import { Plate } from "../Plate";
import { Win } from "./Win";
import s from "./cluster.module.css";

/*
 * /playbooks/topic-cluster-program: a site's scattered pages on one topic,
 * then mapped into a cluster with the playbook's page roles: a hub, the
 * supporting pages around it, and the commercial page it supports, linked
 * by the playbook's rules.
 */
type Node = { id: string; path: string; role: string; kind: "hub" | "info" | "eval" | "money"; a: [number, number]; b: [number, number] };
const NODES: Node[] = [
  { id: "hub", path: "/heat-pumps/", role: "Hub", kind: "hub", a: [58, 40], b: [50, 44] },
  { id: "sizing", path: "/heat-pumps/sizing/", role: "Supporting", kind: "info", a: [24, 26], b: [24, 14] },
  { id: "cost", path: "/heat-pumps/cost/", role: "Supporting", kind: "info", a: [78, 66], b: [76, 14] },
  { id: "cold", path: "/heat-pumps/cold-climates/", role: "Supporting", kind: "info", a: [34, 84], b: [25, 68] },
  { id: "vs", path: "/heat-pumps/vs-furnace/", role: "Evaluative", kind: "eval", a: [82, 30], b: [75, 68] },
  { id: "money", path: "/services/heat-pumps/", role: "Commercial", kind: "money", a: [18, 54], b: [50, 88] },
];
const EDGES: [string, string][] = [
  ["hub", "sizing"],
  ["hub", "cost"],
  ["hub", "cold"],
  ["hub", "vs"],
  ["hub", "money"],
  ["vs", "money"],
];
const at = (id: string) => NODES.find((n) => n.id === id)!.b;

export function ClusterPlate({ bare }: { bare?: boolean }) {
  return (
    <Plate label="Scattered pages on one topic, mapped into a linked cluster" caption="One hub, pages that each answer one question, and a route to the page that sells." bare={bare}>
      <Win title="Cluster map" meta="Topic: heat pumps" glyph={<Glyph />}>
        <div className={s.stage}>
          <svg className={s.edges} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {EDGES.map(([x, y], i) => {
              const [x1, y1] = at(x);
              const [x2, y2] = at(y);
              return <path key={`${x}-${y}`} d={`M${x1} ${y1}L${x2} ${y2}`} style={{ "--i": i, "--x": `${x1}%`, "--y": `${y1}%` } as CSSProperties} vectorEffect="non-scaling-stroke" />;
            })}
          </svg>
          <ul className={s.nodes} role="list">
            {NODES.map((n, i) => (
              <li
                key={n.id}
                className={s.node}
                data-kind={n.kind}
                style={{ "--ax": `${n.a[0]}%`, "--ay": `${n.a[1]}%`, "--bx": `${n.b[0]}%`, "--by": `${n.b[1]}%`, "--i": i } as CSSProperties}
              >
                <span className={s.role}>{n.role}</span>
                <span className={s.path}>{n.path}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className={s.state}>
          <span className={s.sA}>Six pages, no links between them</span>
          <span className={s.sB}>Every page one click from the hub</span>
        </p>
      </Win>
    </Plate>
  );
}

function Glyph() {
  return (
    <svg width="11" height="11" viewBox="0 0 12 12">
      <circle cx="6" cy="6" r="2" fill="currentColor" />
      <circle cx="2" cy="2" r="1.2" fill="currentColor" />
      <circle cx="10" cy="2" r="1.2" fill="currentColor" />
      <circle cx="6" cy="10.5" r="1.2" fill="currentColor" />
    </svg>
  );
}
