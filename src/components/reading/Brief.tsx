import s from "./brief.module.css";

/*
 * The masthead's figure on an answer: the key points on a light card, set
 * like a briefing note. Numbered, ruled, and nothing the page does not say.
 */
export function Brief({ title, points, foot }: { title: string; points: string[]; foot?: string }) {
  return (
    <aside className={s.brief} aria-label={title}>
      <p className={s.title}>{title}</p>
      <ol className={s.points} role="list">
        {points.map((p, i) => (
          <li key={p}>
            <span className={s.no} aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span>{p}</span>
          </li>
        ))}
      </ol>
      {foot && <p className={s.foot}>{foot}</p>}
    </aside>
  );
}
