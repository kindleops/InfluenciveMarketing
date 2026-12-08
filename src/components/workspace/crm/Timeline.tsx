import { Empty } from "@/components/portal/ui";
import { Pill } from "@/components/workspace/ui";
import { stamp } from "@/components/workspace/format";
import s from "./crm.module.css";

export type TimelineItem = { id: string; at: string; actor_kind: string; actor_label: string; kind: string; summary: string };

const ACTOR: Record<string, string> = { user: "Staff", system: "System", workforce: "Workforce", client: "Client" };

/** Activities, newest first: when, who (and what kind of actor), what kind of change, what happened. */
export function Timeline({ items, empty = "Changes to this record appear here as they happen." }: { items: TimelineItem[]; empty?: string }) {
  if (!items.length) return <Empty icon="clock" title="Nothing recorded yet" body={empty} />;
  return (
    <ol className={s.timeline} role="list">
      {items.map((a) => (
        <li key={a.id}>
          <time dateTime={a.at}>{stamp(a.at)}</time>
          <div>
            <span className={s.who}>
              <b>{a.actor_label}</b>
              <span>{ACTOR[a.actor_kind] ?? a.actor_kind}</span>
              <Pill tone={a.kind.includes("test") ? "test" : "quiet"}>{a.kind}</Pill>
            </span>
            <p>{a.summary}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
