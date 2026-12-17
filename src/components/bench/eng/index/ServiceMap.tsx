"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { reduced } from "@/components/bench/seo/motion";
import s from "./map.module.css";

/*
 * Below the /services hero: every service once, and beside the list the
 * system the hero's roaster runs on, one piece per service, in the hero's
 * three acts. Pointing at or focusing a service lights the piece it built
 * and says what that piece does at Quintrell. While nobody points, the
 * map walks through the services slowly once it is on screen (never under
 * reduced motion). The map is a picture of the list, so it is hidden from
 * assistive technology; the list carries the links.
 */

export type MapGroup = { title: string; line: string; items: { slug: string; href: string; label: string; thesis?: string }[] };

/* What each service built for the roaster, and where it shows in the hero. */
const PIECES: Record<string, { piece: string; where: string; says: string }> = {
  "web-app-development": { piece: "Wholesale portal", where: "quintrell.example/wholesale", says: "The portal cafés order in: standing orders, invoices, their account." },
  "frontend-development": { piece: "Order screen", where: "Portal front end", says: "The order screen: suggestions, the repeat switch, the total as it changes." },
  "backend-development": { piece: "orders-api", where: "Node, production", says: "The orders API: takes the order, adds it to the roast plan, drafts the invoice." },
  "web-design": { piece: "quintrell.example", where: "Public site", says: "The public site the wholesale page sits on." },
  branding: { piece: "The Quintrell mark", where: "Bags, site, portal", says: "The mark and type on the bags, the site and the portal." },
  "ai-automation": { piece: "Wholesale inbox", where: "Gmail", says: "Emailed orders read and filed without anyone retyping them." },
  "ai-agent-development": { piece: "Order agent", where: "Run 4417", says: "The agent that maps an email to the catalog, then stops and asks." },
  "workflow-automation": { piece: "Slack approval", where: "#wholesale", says: "The hand-off: an off-route delivery waits for a person in Slack." },
  "custom-ai-development": { piece: "Catalog matcher", where: "Model on past orders", says: "The model that knows “the usual” from two years of the café’s orders." },
  seo: { piece: "Search Console", where: "Clicks and positions", says: "How cafés in Tacoma find the wholesale page in search." },
  "local-seo": { piece: "Business profile", where: "Maps, Tacoma", says: "The roastery on the map for “coffee roaster near me”." },
  "paid-media": { piece: "Search ads", where: "Wholesale terms", says: "Ads on wholesale terms, judged by portal accounts opened." },
  cro: { piece: "/wholesale page", where: "Application form", says: "The application form, from 168 started to 212." },
  "marketing-automation": { piece: "HubSpot pipeline", where: "Deal stages", says: "Samples, tasting and the portal account as deal stages." },
  "email-marketing": { piece: "Café emails", where: "Confirmations, new crops", says: "Order confirmations and the new-crop note to every café." },
  "social-media": { piece: "Instagram", where: "Roast days", says: "Roast days and the cafés that pour Quintrell." },
  "content-marketing": { piece: "Brewing guides", where: "For café staff", says: "The brewing guides baristas search for." },
  "marketing-analytics": { piece: "Analytics", where: "/wholesale, 90 days", says: "Where the 74 applications came from, in the same numbers as the CRM." },
};

const ACT: Record<string, string> = { Build: "Build", Automate: "Automate", Grow: "Grow" };

export function ServiceMap({ groups }: { groups: MapGroup[] }) {
  const order = groups.flatMap((g) => g.items.map((i) => i.slug)).filter((x) => PIECES[x]);
  const [on, setOn] = useState<string | null>(null);
  const [tour, setTour] = useState(0);
  const [held, setHeld] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el || reduced()) return;
    const io = new IntersectionObserver(([e]) => setSeen(!!e?.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!seen || held) return;
    const t = window.setInterval(() => setTour((n) => (n + 1) % order.length), 2600);
    return () => window.clearInterval(t);
  }, [seen, held, order.length]);

  const active = on ?? (seen ? order[tour] : null);
  const info = active ? PIECES[active] : null;
  const label = active ? groups.flatMap((g) => g.items).find((i) => i.slug === active)?.label : null;
  const point = (slug: string | null) => {
    setOn(slug);
    if (slug) setHeld(true);
  };

  return (
    <div ref={root} className={s.layout} onMouseLeave={() => point(null)}>
      <div className={s.map} aria-hidden="true">
        <p className={s.mapHead}>
          <span className={s.qMark}>Q</span>
          <b>Quintrell Coffee</b>
          <span>the system in the demo above</span>
        </p>
        {groups.map((g) => (
          <div key={g.title} className={s.band}>
            <p className={s.bandTitle}>{ACT[g.title] ?? g.title}</p>
            <div className={s.pieces}>
              {g.items
                .filter((i) => PIECES[i.slug])
                .map((i) => (
                  <span key={i.slug} className={s.piece} data-piece={i.slug} data-on={active === i.slug ? "" : undefined}>
                    <b>{PIECES[i.slug].piece}</b>
                    <small>{PIECES[i.slug].where}</small>
                  </span>
                ))}
            </div>
          </div>
        ))}
        <p className={s.says} data-on={info ? "" : undefined}>
          {info && label ? (
            <>
              <b>{label}</b> {info.says}
            </>
          ) : (
            "Point at a service to see the piece of the roaster’s system it built."
          )}
        </p>
      </div>

      <div className={s.list}>
        {groups.map((g, gi) => (
          <div key={g.title} className={s.group} role="group" aria-labelledby={`group-${gi}`}>
            <h3 id={`group-${gi}`} className={s.groupTitle}>
              {g.title}
              <span>{g.line}</span>
            </h3>
            <ul className={s.sheet} role="list">
              {g.items.map((i) => (
                <li key={i.href} className={s.row} data-on={active === i.slug ? "" : undefined} onMouseEnter={() => point(i.slug)} onFocus={() => point(i.slug)}>
                  <Link href={i.href} className={s.name}>
                    {i.label}
                  </Link>
                  {i.thesis && <p className={s.thesis}>{i.thesis}</p>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
