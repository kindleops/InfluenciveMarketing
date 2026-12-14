import Link from "next/link";
import { brand } from "@/config/brand";
import { Stage } from "./Stage";
import { Search } from "./products/Search";
import { Page } from "./products/Page";
import { GuestApp } from "./products/GuestApp";
import { EventsDesk } from "./products/EventsDesk";
import { AgentOps } from "./products/AgentOps";
import s from "./conceptB.module.css";

/* Concept B, "The operating system".
   One room, daylit, and five products a fictional hotel group runs on: a
   search result, the hotel's page, its guest app, the events desk and the
   agents' operations screen. One record walks through them along a line
   set into the floor: a search becomes a visit, an enquiry, a booking and a
   proposal a person approves. The pillar controls fly the camera to what
   each pillar makes.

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
          <p className={s.lead}>Apps, AI agents with a person in charge, and the search that brings customers in, built by {brand.name} as one system.</p>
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
      products={{ search: <Search />, page: <Page />, guest: <GuestApp />, desk: <EventsDesk />, agents: <AgentOps /> }}
    />
  );
}
