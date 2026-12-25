import type { Blueprint } from "@/content/architect";
import d from "./drawing.module.css";
import s from "./plan.module.css";

/*
 * The blueprint as an architect's plan: the proposed components are rooms
 * that share walls, the systems already in use come in through the roof, the
 * teams through the front. What a person has to approve is circled in peach
 * pencil. `sketch` is the same plan while the questions are answered: names
 * only, for the eye, never read out.
 */

/** How many of twelve parts each room is wide, by how many rooms there are. */
const SPANS: Record<number, number[]> = {
  1: [12],
  2: [7, 5],
  3: [7, 5, 12],
  4: [7, 5, 5, 7],
  5: [7, 5, 4, 4, 4],
  6: [7, 5, 5, 7, 6, 6],
  7: [7, 5, 4, 4, 4, 5, 7],
  8: [7, 5, 4, 4, 4, 4, 4, 4],
};

const PERSON = /\bperson\b/i;

/** The sentence a person answers for, with the pencil around it. */
function Detail({ text }: { text: string }) {
  const parts = text.match(/[^.]+\.(?:\s|$)|[^.]+$/g) ?? [text];
  const at = parts.findIndex((x) => PERSON.test(x));
  if (at < 0) return <>{text}</>;
  return (
    <>
      {parts.slice(0, at).join("")}
      <span className={s.signed}>
        {parts[at].trim()}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M62 2 C34 -2 9 0 3 17 C-1 38 0 70 4 86 C11 101 40 99 62 98 C88 98 97 93 99 73 C101 45 99 21 93 9 C85 0 64 0 38 6" vectorEffect="non-scaling-stroke" />
        </svg>
      </span>{" "}
      {parts.slice(at + 1).join("")}
    </>
  );
}

function Lines({ names, max, foot, label }: { names: string[]; max: number; foot?: boolean; label: string }) {
  if (!names.length) return null;
  const shown = names.slice(0, max);
  const rest = names.length - shown.length;
  return (
    <ul className={s.pipes} data-foot={foot ? "" : undefined} role="list" aria-label={label}>
      {shown.map((n) => (
        <li key={n}>{n}</li>
      ))}
      {rest > 0 && <li>and {rest} more</li>}
    </ul>
  );
}

export function BlueprintPlan({ blueprint, systems, teams, sketch }: { blueprint: Blueprint | null; systems: string[]; teams: string[]; sketch?: boolean }) {
  const rooms = blueprint?.components ?? [];
  const spans = SPANS[rooms.length] ?? rooms.map(() => 6);
  return (
    <div className={s.plan} data-sketch={sketch ? "" : undefined} aria-hidden={sketch || undefined}>
      <Lines names={systems} max={sketch ? 3 : 5} label="Systems it connects to" />
      <ol className={s.walls} role="list">
        {sketch && !rooms.length && (
          <li className={s.room}>
            <p className={s.name}>Your blueprint is drawn here</p>
          </li>
        )}
        {rooms.map((c, i) => {
          // A door leads into the next room beside it, or down into the next row.
          const across = spans.slice(0, i + 1).reduce((n, x) => n + x, 0) % 12;
          const last = i === rooms.length - 1;
          const floor = spans.slice(i).reduce((n, x) => n + x, 0) <= 12;
          return (
            <li key={c.id} className={s.room} data-span={spans[i]} data-door={last ? undefined : across ? "side" : "down"} data-floor={floor ? "" : undefined}>
              <p className={s.name}>{c.name}</p>
              {!sketch && (
                <p className={s.detail}>
                  <Detail text={c.detail} />
                </p>
              )}
            </li>
          );
        })}
      </ol>
      <Lines names={teams} max={sketch ? 3 : 6} foot label="Teams that use it" />
      {!sketch && rooms.some((c) => PERSON.test(c.detail)) && <p className={`${d.quiet} ${s.key}`}>Circled: where a person decides.</p>}
    </div>
  );
}
