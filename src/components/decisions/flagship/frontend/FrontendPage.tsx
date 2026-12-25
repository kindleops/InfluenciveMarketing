import Link from "next/link";
import { FrontendDemo } from "@/components/bench/eng/frontend/Demo";
import { DisciplinePage } from "@/components/optic/DisciplinePage";
import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { shot } from "../web/shot";
import { Frontend } from "./Frontend";
import { Pressed } from "./Pressed";
import s from "./page.module.css";

/*
 * /services/frontend-development. One button, photographed in its states and
 * answering to a pointer, a finger and a keyboard (./Pressed); the film: the
 * same product's front end as a component, a pull request against budgets and
 * an accessibility audit; then its whole search screen, live, to take apart
 * (./Frontend); then what the work covers.
 */
const AREAS = [
  { title: "Design system", text: "Tokens and documented components, in step with the design files.", items: "Tokens, component library, usage guidelines" },
  { title: "React and Next.js", text: "Rendering chosen part by part: static, on the server, or in the browser only where interaction needs it.", items: "Server components, routing, data fetching" },
  {
    title: "Accessibility",
    text: "Keyboard, focus, contrast and screen readers, built into the components and checked against WCAG AA.",
    items: "Keyboard support, focus management, screen-reader testing",
  },
  { title: "Performance budgets", text: "Limits on JavaScript, image weight and Core Web Vitals, checked on every pull request and in the field.", items: "LCP, INP, CLS, bundle size" },
  {
    title: "State, forms and data",
    text: "Server and client state kept apart, validation that matches the back end, and loading, empty and error states for every view.",
    items: "Caching, validation, error states",
  },
  { title: "Testing and tooling", text: "Tests at each level, so your team can change things without fear.", items: "Unit, component, end-to-end, visual regression" },
];

export function FrontendPage() {
  return (
    <DisciplinePage
      className={s.page}
      slug="frontend-development"
      h1="Fast interfaces that are easy to change later"
      lead="React, Next.js and TypeScript: a shared component system, pages that load fast on ordinary phones, and screens that work with a keyboard."
      aside={{ label: "Take it apart", href: "#viewport" }}
      still={
        shot("frontend-button", "frontend-button-pressed", "frontend-button-focus", "frontend-button-pressed-focus")
          ? {
              id: "frontend-button",
              alt: 'A single button as large as a table, in low morning sun: a glazed porcelain pill with "Check dates" inlaid in black, a slim peach collar around its foot, its long indigo shadow falling to the right.',
              light: "morning",
              place: "high",
              measure: 10,
              over: <Pressed />,
            }
          : undefined
      }
      watch={{
        title: "Every state, budget and key press, checked",
        lead: "A component in all its states, a pull request held to its speed limits, and an audit fixed while the keyboard walks the form.",
      }}
      demo={
        <div className={s.big}>
          <FrontendDemo />
        </div>
      }
      asks="porcelain"
      close={{ title: "Where does it hurt?", lead: "Slow pages, sprawling components, a complaint. We reply with where we would look first.", sun: 50 }}
    >
      <Frontend />

      <Room id="scope" aria-labelledby="scope-title">
        <div className={`${o.wrap} ${s.scope}`}>
          <div className={s.head}>
            <h2 id="scope-title" className={o.headline}>
              What the work covers
            </h2>
            <p className={o.lede}>Each of these is set up once, at the start, so every screen built afterward inherits it.</p>
          </div>
          <ul className={s.areas} role="list">
            {AREAS.map((a) => (
              <li key={a.title}>
                <h3 className={o.title}>{a.title}</h3>
                <p className={o.body}>{a.text}</p>
                <p className={`${o.small} ${s.items}`}>{a.items}</p>
              </li>
            ))}
          </ul>
          <p className={`${o.body} ${s.not}`}>
            We would say no to a pixel-perfect build with no time for states, keyboard use or slow phones, and to a front end with no API to talk to yet and no plan for one. A brand or marketing site
            is{" "}
            <Link href="/services/web-design" className={o.link}>
              web design
            </Link>
            .
          </p>
        </div>
      </Room>
    </DisciplinePage>
  );
}
