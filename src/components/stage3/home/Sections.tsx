import Link from "next/link";
import { brand } from "@/config/brand";
import { WorldDesk } from "./creative/WorldDesk";
import { Launches } from "./launches/Launches";
import { LAUNCH_DETAIL } from "./launches/data";
import s from "./sections.module.css";

/* The lower page: launches, creative capability, and where to begin. Each
   section keeps its own composition; the black-chrome studio continues. */

export function LaunchSection() {
  return (
    <section id="launches" className={s.launches} aria-labelledby="launches-title">
      <header className={s.launchHead}>
        <h2 id="launches-title" className={s.h2}>
          Products we build for ourselves.
        </h2>
        <div className={s.launchLead}>
          <p>
            Four products of our own, all in development and none offered publicly yet. Each capability on their pages was checked against the source or a
            local run on synthetic data, and each one says how.
          </p>
          <Link href="/work" className={s.textLink}>
            All work <span aria-hidden="true">→</span>
          </Link>
        </div>
      </header>
      <Launches items={LAUNCH_DETAIL} />
    </section>
  );
}

export function CreativeSection() {
  return (
    <section className={s.creative} aria-labelledby="creative-title">
      <div className={s.creativeGrid}>
        <header className={s.creativeHead}>
          <h2 id="creative-title" className={s.h2}>
            One team. As many worlds as the work needs.
          </h2>
          <p className={s.lead}>
            Identity, web design, motion and 3D are made in the same room as the engineering, so the interface and the system behind it are designed
            together. The object at the top of this page was modelled, lit and animated in the browser by the same team.
          </p>
          <ul role="list" className={s.chips}>
            <li>
              <Link href="/services/branding">Branding</Link>
            </li>
            <li>
              <Link href="/services/web-design">Web design</Link>
            </li>
            <li>
              <Link href="/services/content-marketing">Content</Link>
            </li>
            <li>
              <Link href="/services/social-media">Social</Link>
            </li>
          </ul>
        </header>
        <WorldDesk />
      </div>
    </section>
  );
}

const ASK = ["Which of our processes should an agent take first?", "What would a client portal for our team involve?", "Is our site ready for AI search?"];

export function BeginSection() {
  return (
    <section className={s.begin} aria-labelledby="begin-title">
      <h2 id="begin-title" className={s.beginTitle}>
        Three ways in.
      </h2>
      <div className={s.beginGrid}>
        <div className={s.intel}>
          <p className={s.entryLabel}>
            <span className={s.orb} aria-hidden="true" />
            {brand.name} Intelligence
          </p>
          <h3 className={s.entryHead}>Ask what fits, in your own words.</h3>
          <p className={s.entryBody}>
            A consultant that knows our services and how we work. It recommends only what fits, never invents a price, and turns the conversation into a brief
            you review.
          </p>
          <Link href="/intelligence#consultant" className={s.field}>
            <span>Describe what is in the way…</span>
            <kbd aria-hidden="true">↵</kbd>
          </Link>
          <ul role="list" className={s.prompts}>
            {ASK.map((q) => (
              <li key={q}>
                <Link href="/intelligence#consultant">{q}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className={s.arch}>
          <p className={s.entryLabel}>Project Architect</p>
          <h3 className={s.entryHead}>Scope it in a few questions.</h3>
          <p className={s.q}>What should the system do first?</p>
          <ul role="list" className={s.options}>
            <li>
              <Link href="/architect">
                <b>Build</b>
                <span>A platform, portal or internal tool</span>
              </Link>
            </li>
            <li>
              <Link href="/architect">
                <b>Automate</b>
                <span>Agents and workflows for work done by hand</span>
              </Link>
            </li>
            <li>
              <Link href="/architect">
                <b>Grow</b>
                <span>Search, media and conversion</span>
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <Link href="/start" className={s.start}>
        <span className={s.startText}>Start a project</span>
        <span className={s.startNote}>A person reads every brief and replies personally.</span>
        <svg className={s.startArrow} viewBox="0 0 64 64" aria-hidden="true">
          <path d="M10 32h40M36 18l14 14-14 14" fill="none" stroke="currentColor" strokeWidth="3" />
        </svg>
      </Link>
    </section>
  );
}
