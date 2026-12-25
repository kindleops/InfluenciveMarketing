import o from "../optic.module.css";
import s from "./week.module.css";

/*
 * A week with us, as a week: five days across the page. What holds every day
 * runs through all of them and off both edges; what happens on one day stands
 * on that day.
 */
type Note = { title: string; detail: string };

export function Week({ team, open, targets, over }: { team: Note; open: Note; targets: Note; over: Note }) {
  const days = ["Mon|day", "Tue|sday", "Wed|nesday", "Thu|rsday", "Fri|day"].map((d) => d.split("|"));
  const say = (n: Note, className: string) => (
    <li className={className}>
      <h3 className={o.title}>{n.title}</h3>
      <p className={o.body}>{n.detail}</p>
    </li>
  );
  return (
    <div className={s.week}>
      <ol className={s.days} role="list" aria-label="The working week">
        {days.map(([short, rest]) => (
          <li key={short}>
            {short}
            <span>{rest}</span>
          </li>
        ))}
      </ol>
      <ul className={s.notes} role="list">
        {say(team, s.team)}
        {say(targets, s.targets)}
        {say(open, s.open)}
        {say(over, s.over)}
      </ul>
    </div>
  );
}
