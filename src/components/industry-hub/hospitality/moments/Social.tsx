import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./social.module.css";

/*
 * Social: a restaurant group's content calendar for the week. The pointer
 * drags the oyster post from Tuesday to Thursday, beside the patio opening,
 * and the post preview shows what goes out. Larkspur & Wick is a fictional
 * group of three restaurants in Nashville.
 */

type Post = { title: string; time: string; kind: "Post" | "Reel" | "Story"; tone: string };
const WEEK: { day: string; date: number; posts: Post[] }[] = [
  { day: "Mon", date: 12, posts: [{ title: "Spring menu, first look", time: "11:00 am", kind: "Reel", tone: "#3d5a40" }] },
  { day: "Tue", date: 13, posts: [] },
  { day: "Wed", date: 14, posts: [{ title: "Behind the pass with Chef Ruiz", time: "5:00 pm", kind: "Reel", tone: "#2c3e57" }] },
  { day: "Thu", date: 15, posts: [] },
  { day: "Fri", date: 16, posts: [{ title: "The patio opens tonight", time: "12:00 pm", kind: "Post", tone: "#a0612f" }, { title: "Tonight's music", time: "6:30 pm", kind: "Story", tone: "#5a3550" }] },
  { day: "Sat", date: 17, posts: [{ title: "Brunch, 10 to 2", time: "9:00 am", kind: "Post", tone: "#b38a3e" }] },
  { day: "Sun", date: 18, posts: [] },
];

export function Social() {
  return (
    <div className={s.app}>
      <div className={s.top}>
        <span className={s.brand}>Larkspur &amp; Wick</span>
        <span className={s.views}>
          <span data-on="">Week</span>
          <span>Month</span>
          <span>Grid</span>
        </span>
        <span className={s.range}>Apr 12 – 18</span>
      </div>

      <div className={s.body}>
        <div className={s.week}>
          {WEEK.map((d) => (
            <div key={d.day} className={s.col} data-day={d.day}>
              <p className={s.dayHead}>
                {d.day} <b>{d.date}</b>
              </p>
              <div className={s.cell}>
                {d.posts.map((p) => (
                  <PostCard key={p.title} {...p} />
                ))}
                {d.day === "Thu" && (
                  // The dragged post: it rests on Thursday and its motion starts from Tuesday.
                  <div className={s.drag} style={at(1500, 1000)} {...cue(1500, 1000)}>
                    <div className={s.lift} style={at(1500, 1000)}>
                      <PostCard title="Oysters are back" time="4:30 pm" kind="Post" tone="#6e2430" on />
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
          <p className={`${s.toast} ${m.rise}`} style={at(2650)}>
            Moved to Thursday at 4:30 pm, with the patio post the next day.
          </p>
        </div>

        <div className={s.preview}>
          <div className={s.phone}>
            <p className={s.handle}>
              <span className={s.avatar} aria-hidden="true">L</span>
              larkspurandwick
            </p>
            <div className={s.tile}>
              <span className={s.tileTop}>Larkspur &amp; Wick</span>
              <span className={s.tileBig}>
                Oysters
                <br />
                are back.
              </span>
              <span className={s.tileFoot}>Tuesday to Thursday, 4 to 6 pm</span>
            </div>
            <p className={s.caption}>
              <b>larkspurandwick</b> Gulf oysters at the bar, all three restaurants, until the weather turns.
            </p>
            <p className={s.when}>
              <span className={m.out} style={at(2500, 200)}>Scheduled Tue, Apr 13, 4:30 pm</span>
              <span className={m.swap} style={at(2560)}>Scheduled Thu, Apr 15, 4:30 pm</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function PostCard({ title, time, kind, tone, on }: Post & { on?: boolean }) {
  return (
    <div className={s.card} data-on={on ? "" : undefined}>
      <span className={s.swatch} style={{ background: tone }} aria-hidden="true" />
      <span className={s.cardText}>
        <span className={s.cardTitle}>{title}</span>
        <span className={s.cardMeta}>
          {kind} · {time}
        </span>
      </span>
    </div>
  );
}
