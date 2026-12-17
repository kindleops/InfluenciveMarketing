import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./social.module.css";

/*
 * Social, for a restaurant group: one calendar across all nine of its
 * restaurants. The pointer drags the bar's aperitivo post from Tuesday to
 * Thursday, ahead of the terrace weekend, and the preview shows what goes
 * out. Quillon & Ash is a fictional restaurant group.
 */

const H = "/industry-hub/hospitality/";
const S = "/stage3/hospitality/";
type Post = { title: string; place: string; time: string; img: string; pos?: string };
const WEEK: { day: string; date: number; posts: Post[] }[] = [
  { day: "Mon", date: 12, posts: [{ title: "Late supper at the bar", place: "Ash, Nashville", time: "11:00 am", img: `${H}bar-800.webp`, pos: "74% 62%" }] },
  { day: "Tue", date: 13, posts: [] },
  { day: "Wed", date: 14, posts: [{ title: "Supper on the lawn", place: "Quillon House", time: "5:00 pm", img: `${S}facade-land-dusk.jpg`, pos: "60% 50%" }] },
  { day: "Thu", date: 15, posts: [] },
  { day: "Fri", date: 16, posts: [{ title: "The terrace opens tonight", place: "Quillon, Atlanta", time: "12:00 pm", img: `${S}door-night.jpg`, pos: "62% 45%" }] },
];

export function Social() {
  return (
    <div className={s.app}>
      <div className={s.top}>
        <span className={s.brand}>Quillon &amp; Ash</span>
        <span className={s.filter}>All 9 restaurants</span>
        <span className={s.views}>
          <span data-on="">Week</span>
          <span>Month</span>
        </span>
        <span className={s.range}>Apr 12 – 16</span>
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
                      <PostCard title="Aperitivo hour, 4 to 6" place="All bars" time="4:30 pm" img={`${H}bar-800.webp`} pos="38% 45%" on />
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
          <p className={`${s.toast} ${m.rise}`} style={at(2650)}>
            Moved to Thursday at 4:30 pm, ahead of the terrace weekend.
          </p>
        </div>

        <div className={s.preview}>
          <div className={s.phone}>
            <p className={s.handle}>
              <span className={s.avatar} aria-hidden="true">Q</span>
              quillonandash
            </p>
            <div className={s.tile}>
              <img src={`${H}bar-800.webp`} alt="A red aperitivo in a coupe on a green stone bar, bottles glowing behind." width={800} height={500} loading="lazy" decoding="async" />
            </div>
            <p className={s.caption}>
              <b>quillonandash</b> Aperitivo hour is back at every bar, 4 to 6, Tuesday to Saturday.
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

function PostCard({ title, place, time, img, pos, on }: Post & { on?: boolean }) {
  return (
    <div className={s.card} data-on={on ? "" : undefined}>
      <span className={s.thumb}>
        <img src={img} alt="" width={400} height={250} loading="lazy" decoding="async" style={{ objectPosition: pos }} />
      </span>
      <span className={s.cardText}>
        <span className={s.cardTitle}>{title}</span>
        <span className={s.cardMeta}>
          {place} · {time}
        </span>
      </span>
    </div>
  );
}
