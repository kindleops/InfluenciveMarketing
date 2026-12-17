"use client";

import { brand } from "@/config/brand";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { BarLead, Workspace, type ActDef } from "../kit/Workspace";
import { NetMark, NET_NAME, type Net } from "./Marks";
import { Plant, type PlantKind, type Wall } from "./Plants";
import s from "./social.module.css";

/*
 * The /services/social-media hero: a plant shop's social program in the
 * publishing product, in three views.
 *
 *   Calendar   the week, posts colored by series. A drafted idea is dragged
 *              from the ideas tray into Thursday morning; the week's last
 *              two posts are approved.
 *   Compose    that post: one caption, adapted per network, previewed as it
 *              will appear on Instagram, then on TikTok; approved and
 *              scheduled.
 *   Inbox      the conversations it starts: a plant-care question answered
 *              from a saved reply and tagged; an order problem sent to
 *              support.
 */

const ACTS: ActDef[] = [
  { key: "calendar", label: "Calendar", caption: "The week, by series", delays: [700, 1000, 1000] },
  { key: "compose", label: "Compose", caption: "Native to each network", delays: [900, 1200, 1000] },
  { key: "inbox", label: "Inbox", caption: "Every reply in one place", delays: [900, 1100, 1000] },
];

type Series = "doctor" | "repot" | "arrivals" | "picks";
const SERIES: Record<Series, { name: string; color: string }> = {
  doctor: { name: "Plant doctor", color: "#3f6b45" },
  repot: { name: "Repot Fridays", color: "#b4602e" },
  arrivals: { name: "New in", color: "#4a5fa8" },
  picks: { name: "Staff picks", color: "#9a3b6a" },
};

type Post = { day: number; time: string; series: Series; plant: PlantKind; wall: Wall; nets: Net[]; title: string; pending?: boolean };
const WEEK: Post[] = [
  { day: 0, time: "9:00 AM", series: "arrivals", plant: "fiddle", wall: "sand", nets: ["instagram", "pinterest"], title: "Fiddle leafs are in" },
  { day: 1, time: "12:30 PM", series: "doctor", plant: "pothos", wall: "mist", nets: ["instagram", "tiktok"], title: "Yellow leaves, three causes" },
  { day: 2, time: "6:00 PM", series: "picks", plant: "snake", wall: "blush", nets: ["instagram"], title: "Jo's low-light pick" },
  { day: 4, time: "10:00 AM", series: "repot", plant: "repot", wall: "clay", nets: ["instagram", "tiktok", "facebook"], title: "Repotting a pilea", pending: true },
  { day: 5, time: "11:00 AM", series: "picks", plant: "fern", wall: "sage", nets: ["instagram", "pinterest"], title: "Ferns for a bathroom", pending: true },
  { day: 0, time: "5:00 PM", series: "doctor", plant: "cactus", wall: "blush", nets: ["tiktok"], title: "Cactus in winter: leave it" },
  { day: 2, time: "8:00 AM", series: "arrivals", plant: "shelf", wall: "mist", nets: ["pinterest"], title: "The desert shelf, restocked" },
  { day: 6, time: "10:00 AM", series: "picks", plant: "pilea", wall: "sand", nets: ["instagram", "facebook"], title: "Pilea pups, free with any pot" },
];
const DRAGGED: Post = { day: 3, time: "11:30 AM", series: "doctor", plant: "monstera", wall: "sage", nets: ["instagram", "tiktok"], title: "Winter watering myths" };
const DAYS = ["Mon 11", "Tue 12", "Wed 13", "Thu 14", "Fri 15", "Sat 16", "Sun 17"];

export function SocialDemo({ id }: { id: string }) {
  return (
    <Workspace
      id={id}
      label={`${brand.name} social publishing, demonstration: Verdelle Plant Co., Portland`}
      acts={ACTS}
      theme={s.theme}
      chrome="scheduler"
      bar={<BarLead product={brand.name} initial="V" name="Verdelle Plant Co." host={
            <span className={s.hostNets}>
              {(["instagram", "tiktok", "pinterest", "facebook"] as Net[]).map((n) => (
                <NetMark key={n} net={n} size={14} />
              ))}
              <span aria-hidden="true">4 accounts</span>
              <span className="sr-only">Instagram, TikTok, Pinterest and Facebook</span>
            </span>
          } tint="linear-gradient(160deg, #5b8a57, #2f5537)" />}
    >
      {(film) => (
        <>
          {film.act === 0 && <CalendarAct beat={film.beat} />}
          {film.act === 1 && <ComposeAct beat={film.beat} />}
          {film.act === 2 && <InboxAct beat={film.beat} />}
        </>
      )}
    </Workspace>
  );
}

function Nets({ nets }: { nets: Net[] }) {
  return (
    <span className={s.nets} aria-label={nets.map((n) => NET_NAME[n]).join(", ")} role="img">
      {nets.map((n) => (
        <NetMark key={n} net={n} size={14} />
      ))}
    </span>
  );
}

function PostCard({ p, uid, state }: { p: Post; uid: string; state?: "new" | "pending" | "ok" }) {
  return (
    <div className={s.post} style={{ "--series": SERIES[p.series].color } as React.CSSProperties} data-state={state}>
      <span className={s.thumb}>
        <Plant kind={p.plant} wall={p.wall} uid={uid} />
      </span>
      <span className={s.postText}>
        <span className={s.postTime}>{p.time}</span>
        <span className={s.postTitle}>{p.title}</span>
        <span className={s.postFoot}>
          <Nets nets={p.nets} />
          {state === "pending" ? <span className={s.wait}>Needs approval</span> : state === "new" ? <span className={s.ok}>Scheduled</span> : null}
        </span>
      </span>
    </div>
  );
}

function CalendarAct({ beat }: { beat: number }) {
  const dropped = beat >= 2;
  const dragging = beat === 1;
  const approved = beat >= 3;
  return (
    <div className={s.cal}>
      <aside className={s.tray} aria-label="Ideas">
        <p className={s.trayHead}>
          Ideas <span>{dropped ? 2 : 3}</span>
        </p>
        <div className={s.idea} data-gone={beat >= 1 ? "" : undefined}>
          <PostCard p={{ ...DRAGGED, time: "Draft" }} uid="sc-i0" />
        </div>
        <div className={s.idea}>
          <PostCard p={{ day: 0, time: "Draft", series: "arrivals", plant: "cactus", wall: "sand", nets: ["instagram"], title: "Desert shelf restock" }} uid="sc-i1" />
        </div>
        <div className={s.idea}>
          <PostCard p={{ day: 0, time: "Draft", series: "repot", plant: "shelf", wall: "mist", nets: ["tiktok"], title: "Shop tour, one take" }} uid="sc-i2" />
        </div>
        <ul className={s.legend} role="list" aria-label="Series">
          {(Object.keys(SERIES) as Series[]).map((k) => (
            <li key={k} style={{ "--series": SERIES[k].color } as React.CSSProperties}>
              {SERIES[k].name}
            </li>
          ))}
        </ul>
      </aside>
      <div className={s.week}>
        <p className={s.weekHead}>
          <span className={s.weekName}>January 11 to 17</span>
          <span className={s.weekNote} data-done={approved ? "" : undefined}>
            {approved ? `${WEEK.length + (dropped ? 1 : 0)} posts, all approved` : `${WEEK.length + (dropped ? 1 : 0)} posts · 2 need approval`}
          </span>
        </p>
        <div className={s.days}>
          {DAYS.map((d, i) => (
            <div key={d} className={s.day} data-today={i === 3 ? "" : undefined}>
              <p className={s.dayName}>{d}</p>
              {WEEK.filter((p) => p.day === i).map((p) => (
                <PostCard key={p.title} p={p} uid={`sc-w${i}`} state={p.pending ? (approved ? "ok" : "pending") : undefined} />
              ))}
              {i === 3 && (
                <div className={s.slot} data-filled={dropped ? "" : undefined} data-over={dragging ? "" : undefined}>
                  {dropped ? <PostCard p={DRAGGED} uid="sc-drop" state="new" /> : <span>11:30 AM · best time</span>}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className={s.ghost} data-on={dragging ? "" : undefined} aria-hidden="true">
        <PostCard p={{ ...DRAGGED, time: "Draft" }} uid="sc-ghost" />
        <svg className={s.hand} width="16" height="18" viewBox="0 0 16 18">
          <path d="M1.5 1.5v13.2l3.6-3.3 2.4 5.3 2.4-1.1-2.4-5.2h5z" fill="#1b1b1d" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

const CAPTION = {
  instagram: "Your monstera doesn't need more water in winter. It needs less, and more light. Three myths we hear at the counter every January, and what to do instead.",
  tiktok: "Stop watering your monstera like it's July. Three winter myths in 30 seconds.",
};

function ComposeAct({ beat }: { beat: number }) {
  const net: Net = beat >= 1 ? "tiktok" : "instagram";
  const approved = beat >= 2;
  const scheduled = beat >= 3;
  return (
    <div className={s.compose}>
      <div className={s.editor}>
        <p className={s.edHead}>
          <span>New post</span>
          <span className={s.seriesTag} style={{ "--series": SERIES.doctor.color } as React.CSSProperties}>
            Plant doctor
          </span>
        </p>
        <div className={s.accounts} role="list" aria-label="Publishing to">
          {(["instagram", "tiktok", "pinterest", "facebook"] as Net[]).map((n) => {
            const on = n === "instagram" || n === "tiktok";
            return (
              <span key={n} role="listitem" className={s.account} data-on={on ? "" : undefined} data-active={n === net ? "" : undefined}>
                <NetMark net={n} size={16} />
                <span className={s.accName}>{NET_NAME[n]}</span>
                <span className="sr-only">{on ? ", selected" : ", not selected"}</span>
              </span>
            );
          })}
        </div>
        <div className={s.media}>
          <span className={s.mediaTile}>
            <Plant kind="monstera" wall="sage" uid="sc-m" />
            <em>0:28</em>
          </span>
          <span className={s.mediaMeta}>
            <span>winter-watering.mp4</span>
            <span>Vertical video · cover set</span>
          </span>
        </div>
        <div className={s.caption}>
          <p className={s.capLabel}>
            Caption for {NET_NAME[net]}
            <span>{CAPTION[net].length} / {net === "tiktok" ? "2,200" : "2,200"}</span>
          </p>
          <p className={s.capText} key={net}>
            {CAPTION[net]}
          </p>
        </div>
        <dl className={s.details} key={`d-${net}`}>
          {(net === "instagram"
            ? [
                ["First comment", "#monstera #houseplantcare #portlandplants"],
                ["Product tag", "Monstera deliciosa, 8 in pot"],
                ["Alt text", "A monstera in a white pot against a sage wall"],
              ]
            : [
                ["Cover", "Frame at 0:03, title on"],
                ["Sound", "Original audio"],
                ["Comments", "On · filter keywords"],
              ]
          ).map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p className={s.edFoot}>
          <span className={s.approval} data-on={approved ? "" : undefined}>
            <span className={s.avatar} aria-hidden="true">
              MO
            </span>
            <span>
              {approved ? "Approved" : "Waiting"}
              <span className={s.who}>{approved ? " by Mara" : " for Mara"}</span>
            </span>
          </span>
          <span className={s.schedule} data-on={scheduled ? "" : undefined}>
            {scheduled ? "Scheduled · Thu 11:30 AM" : "Schedule"}
          </span>
        </p>
      </div>

      <div className={s.preview} data-net={net}>
        <p className={s.pvTabs} aria-hidden="true">
          <span data-on={net === "instagram" ? "" : undefined}>Instagram</span>
          <span data-on={net === "tiktok" ? "" : undefined}>TikTok</span>
        </p>
        <div className={s.phone} role="img" aria-label={`${NET_NAME[net]} preview: ${CAPTION[net]}`}>
          {net === "instagram" ? <InstagramPreview /> : <TikTokPreview />}
        </div>
      </div>
    </div>
  );
}

function InstagramPreview() {
  return (
    <div className={s.ig} key="ig">
      <p className={s.igTop}>
        <span className={s.igAvatar}>V</span>
        <span className={s.igName}>
          verdelleplantco<span>Portland, Oregon</span>
        </span>
        <span className={s.igMore}>···</span>
      </p>
      <span className={s.igMedia}>
        <Plant kind="monstera" wall="sage" uid="sc-ig" />
        <span className={s.reel} />
      </span>
      <p className={s.igActions}>
        <svg width="20" height="20" viewBox="0 0 24 24">
          <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" fill="none" stroke="#111" strokeWidth="1.8" />
        </svg>
        <svg width="20" height="20" viewBox="0 0 24 24">
          <path d="M20 12a8 8 0 1 1-3.2-6.4L20 4.5l-.8 3.6A8 8 0 0 1 20 12Z" fill="none" stroke="#111" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
        <svg width="20" height="20" viewBox="0 0 24 24">
          <path d="M21 4 3 11l7 2.5L12.5 20Z M10 13.5 21 4" fill="none" stroke="#111" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
        <svg width="20" height="20" viewBox="0 0 24 24" className={s.igSave}>
          <path d="M6 3.5h12v17l-6-4.5-6 4.5Z" fill="none" stroke="#111" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      </p>
      <p className={s.igCap}>
        <b>verdelleplantco</b> {CAPTION.instagram}
      </p>
    </div>
  );
}

function TikTokPreview() {
  return (
    <div className={s.tt} key="tt">
      <Plant kind="monstera" wall="ink" uid="sc-tt" />
      <p className={s.ttTop}>
        <span>Following</span>
        <b>For You</b>
      </p>
      <span className={s.ttRail} aria-hidden="true">
        <i className={s.ttAvatar}>V</i>
        <i>
          <svg width="22" height="22" viewBox="0 0 24 24">
            <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" fill="#fff" />
          </svg>
        </i>
        <i>
          <svg width="22" height="22" viewBox="0 0 24 24">
            <path d="M4 11.5C4 7 7.6 4 12 4s8 3 8 7.5-3.6 7.5-8 7.5a9 9 0 0 1-3-.5L5 20l1-3.6a7 7 0 0 1-2-4.9Z" fill="#fff" />
          </svg>
        </i>
        <i>
          <svg width="22" height="22" viewBox="0 0 24 24">
            <path d="M6 3.5h12v17l-6-4.5-6 4.5Z" fill="#fff" />
          </svg>
        </i>
      </span>
      <div className={s.ttCap}>
        <b>@verdelleplantco</b>
        <p>{CAPTION.tiktok}</p>
        <span>♫ original sound · Verdelle Plant Co.</span>
      </div>
    </div>
  );
}

type Msg = { id: string; who: string; net: Net; kind: string; text: string; time: string; tag?: string };
const INBOX: Msg[] = [
  { id: "a", who: "Priya K.", net: "instagram", kind: "Comment", text: "My fiddle leaf dropped four leaves after I repotted it. Normal?", time: "2m" },
  { id: "b", who: "Marcus T.", net: "facebook", kind: "Message", text: "Order arrived today but the pot is cracked.", time: "9m" },
  { id: "c", who: "Dani R.", net: "tiktok", kind: "Comment", text: "Which grow light is that on the shelf?", time: "14m" },
  { id: "d", who: "Sam W.", net: "instagram", kind: "Mention", text: "Finally got my monstera from Verdelle and it's huge", time: "31m" },
  { id: "e", who: "Lee H.", net: "pinterest", kind: "Comment", text: "Do you ship to Seattle?", time: "1h" },
];

const REPLY = "Totally normal after a repot, Priya. Keep it in the same spot, water only when the top two inches are dry, and new growth should come in two to three weeks.";

function InboxAct({ beat }: { beat: number }) {
  const drafted = beat >= 1;
  const sent = beat >= 2;
  const routed = beat >= 3;
  const open = 5 - (sent ? 1 : 0) - (routed ? 1 : 0);
  return (
    <div className={s.inbox}>
      <aside className={s.list} aria-label="Conversations">
        <p className={s.listHead}>
          <span>Inbox</span>
          <span>{open} open</span>
        </p>
        <ul role="list">
          {INBOX.map((m, i) => {
            const done = (i === 0 && sent) || (i === 1 && routed);
            return (
              <li key={m.id} className={s.item} data-sel={i === 0 ? "" : undefined} data-done={done ? "" : undefined}>
                <span className={s.itemTop}>
                  <NetMark net={m.net} size={14} />
                  <b>{m.who}</b>
                  <span className={s.itemTime}>{m.time}</span>
                </span>
                <span className={s.itemText}>{m.text}</span>
                <span className={s.itemFoot}>
                  {m.kind}
                  {i === 0 && sent && <em className={s.done}>Replied</em>}
                  {i === 1 && routed && (
                    <em className={s.routed}>
                      <BrandLogo slug="zendesk" size={11} /> Sent to support
                    </em>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      </aside>
      <div className={s.thread}>
        <p className={s.threadHead}>
          <NetMark net="instagram" size={16} />
          <span>
            <b>Priya K.</b> commented on <i>Repotting a pilea</i>
          </span>
        </p>
        <div className={s.msgs}>
          <div className={s.them}>
            <span className={s.bubble}>{INBOX[0].text}</span>
          </div>
          {sent && (
            <div className={s.us}>
              <span className={s.bubble}>{REPLY}</span>
              <span className={s.byline}>Verdelle · Jo</span>
            </div>
          )}
        </div>
        <div className={s.reply} data-sent={sent ? "" : undefined}>
          <p className={s.replyTools}>
            <span className={s.saved} data-on={drafted ? "" : undefined}>
              Saved reply: Repotting shock
            </span>
            <span className={s.tag} data-on={drafted ? "" : undefined}>
              Plant care
            </span>
          </p>
          <p className={s.replyText} key={drafted ? 1 : 0}>
            {sent ? "Reply sent." : drafted ? REPLY : "Write a reply…"}
          </p>
        </div>
      </div>
      <aside className={s.person} aria-label="About Priya">
        <span className={s.pAvatar} aria-hidden="true">
          PK
        </span>
        <p className={s.pName}>Priya K.</p>
        <p className={s.pMeta}>Customer since 2025 · Portland</p>
        <dl className={s.pFacts}>
          <div>
            <dt>Orders</dt>
            <dd>2</dd>
          </div>
          <div>
            <dt>Last order</dt>
            <dd>Fiddle leaf, 10 in</dd>
          </div>
          <div>
            <dt>Conversations</dt>
            <dd>{sent ? 4 : 3}</dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}
