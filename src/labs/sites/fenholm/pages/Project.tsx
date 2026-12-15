/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * A project page: title and schedule of facts, then the drawing set woven
 * through the narrative. Every plate is cut or projected from the project's
 * one building model, and every number in the schedule that can be computed
 * from the model is computed. */

import Link from "next/link";
import { Plate } from "../components/Plate";
import { Schedule } from "../components/Schedule";
import { PROJECTS, type Project as ProjectData } from "../content";
import { BUILDINGS } from "../drawing/examples";
import { footprint, grossArea, height } from "../drawing/measure";
import { axo, elevation, plan, section, type View } from "../drawing/views";
import { to } from "../paths";
import p from "../pages.module.css";
import site from "../site.module.css";

type PlateKey = ProjectData["plates"][number];

function plateFor(key: PlateKey, slug: string): { view: View; label: string; min: number } {
  const b = BUILDINGS[slug];
  switch (key) {
    case "axo":
      return { view: axo(b, { gap: 12 }), label: `${b.name}: exploded axonometric, the layers of the building lifted apart from ground to roof`, min: 0 };
    case "plan0":
      return { view: plan(b, 0), label: `${b.name}: ${b.levels[0].name.toLowerCase()} plan, with grid, dimensions, room names and areas`, min: 680 };
    case "plan1":
      return { view: plan(b, 1), label: `${b.name}: ${b.levels[1].name.toLowerCase()} plan`, min: 680 };
    case "section":
      return { view: section(b), label: `${b.name}: section A–A, cut solid in black${b.solids.some((e) => e.isNew) ? ", new work in red" : ""}, levels marked on the right`, min: 620 };
    case "elevation":
      return { view: elevation(b), label: `${b.name}: south elevation with materials and levels`, min: 600 };
  }
}

export default function Project({ slug }: { slug: string }) {
  const i = PROJECTS.findIndex((x) => x.slug === slug);
  const pr = PROJECTS[i];
  const next = PROJECTS[(i + 1) % PROJECTS.length];
  const b = BUILDINGS[slug];
  const fp = footprint(b);
  const plates = pr.plates.map((k, n) => ({ key: k, no: `FH-${pr.no}-${String(n + 1).padStart(2, "0")}`, rev: String.fromCharCode(65 + ((n + i) % 3)), ...plateFor(k, slug) }));
  const [lead, ...rest] = plates;
  const story = pr.story;
  const plateEl = (x: (typeof plates)[number], wide?: boolean) => (
    <div key={x.no} className={wide ? p.plateWide : p.plateOffset}>
      <Plate view={x.view} id={`fh-${slug}-${x.key}`} no={x.no} title={x.view.title} label={x.label} rev={x.rev} minWidth={x.min} />
    </div>
  );
  const para = (n: number) =>
    story[n] ? (
      <div key={`s${n}`} className={p.storyBlock}>
        <div className={`${site.serif} ${p.storyText}`}>
          {story[n].heading ? <h2 className={p.storyHeading}>{story[n].heading}</h2> : null}
          <p>{story[n].text}</p>
        </div>
        {story[n].note ? <p className={p.sidenote}>{story[n].note}</p> : null}
      </div>
    ) : null;

  return (
    <article>
      <header className={`${site.wrap} ${p.projectHead}`}>
        <div className={p.projectTitle}>
          <p className={site.label}>
            Project {pr.no} of {String(PROJECTS.length).padStart(2, "0")} · {pr.type}
          </p>
          <h1 className={site.h1}>{pr.name}</h1>
          <p className={site.lead}>{pr.line}</p>
        </div>
        <div className={p.projectFacts}>
          <Schedule
            caption="Schedule of facts"
            rows={[
              ["Type", pr.type],
              ["Site", pr.site],
              ["Client", pr.client],
              ["Gross internal area", `${grossArea(b)} m²`],
              ["Footprint", `${(fp.x[1] - fp.x[0]).toFixed(1)} × ${(fp.y[1] - fp.y[0]).toFixed(1)} m`],
              ["Height to ridge", `${height(b).toFixed(1)} m`],
              ["Storeys", String(b.levels.length)],
              ["Structure", pr.structure],
              ["Drawings", `${plates.length} plates`],
              ["Status", `${pr.status}, ${pr.year}`],
            ]}
          />
        </div>
      </header>

      <div className={`${site.wrap} ${p.projectBody}`}>
        {plateEl(lead, true)}
        {para(0)}
        {para(1)}
        {rest[0] ? plateEl(rest[0]) : null}
        {para(2)}
        {rest[1] ? plateEl(rest[1], true) : null}
        {rest[2] ? plateEl(rest[2]) : null}
        {para(3)}
        {rest.slice(3).map((x) => plateEl(x, true))}
      </div>

      <nav className={`${site.wrap} ${p.nextProject}`} aria-label="Next project">
        <Link href={to(`/projects/${next.slug}`)} className={p.nextLink}>
          <span className={site.label}>Next project · {next.no}</span>
          <span className={p.nextName}>
            {next.name} <span className={site.arrow} aria-hidden="true" />
          </span>
          <span className={p.nextLine}>{next.line}</span>
        </Link>
        <Link href={to("/projects")} className={site.textLink}>
          All projects
        </Link>
      </nav>
    </article>
  );
}
