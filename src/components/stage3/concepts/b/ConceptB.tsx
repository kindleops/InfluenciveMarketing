import Link from "next/link";
import { brand } from "@/config/brand";
import { Stage } from "./Stage";
import { GuestApp } from "./products/GuestApp";
import { EventsDesk } from "./products/EventsDesk";
import { AgentOps } from "./products/AgentOps";
import { Demand } from "./products/Demand";
import s from "./conceptB.module.css";

/* Concept B, "The operating system".
   Four separately art-directed products for one fictional hotel group hang
   in one continuous space, and one enquiry travels through them: sent from
   the guest app, landed on the events desk, qualified by agents and approved
   by a person, then traced back to the search that brought it in. The
   pillar controls fly the camera to the products each pillar makes.

   Everything is real DOM in CSS 3D, server-rendered at its composed pose, so
   the first paint is the finished still and every word is crisp text. */
export function ConceptB() {
  return (
    <Stage
      copy={
        <>
          <h1 id="hero-title" className={s.h1}>
            We design and engineer the software, AI agents and growth your business runs on.
          </h1>
          <p className={s.lead}>
            Apps and portals, AI agents with a person on the important calls, and the search and paid media that bring customers in, built by {brand.name} to
            work as one system.
          </p>
          <div className={s.ctas}>
            <Link href="/start" className={s.primary}>
              Start a project
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </Link>
          </div>
        </>
      }
      products={{ guest: <GuestApp />, desk: <EventsDesk />, agents: <AgentOps />, demand: <Demand /> }}
    />
  );
}
