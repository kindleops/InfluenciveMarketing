import Link from "next/link";
import { CRO } from "@/components/growth/cro/definition";
import type { Area } from "@/components/growth/Scope";
import env from "../../material/environments.module.css";
import { Shell, Tools } from "../proof/Shell";
import { Crowd } from "./Crowd";
import s from "./page.module.css";

/*
 * /services/cro. The film, the crowd, and then the part a testing tool never
 * shows: most of the work is finding out why, and what it finds goes one of
 * two ways. The six areas are the page's own (growth/cro/definition.tsx), set
 * on that fork instead of in a table.
 */
const area = (title: string) => CRO.scope.areas.find((a) => a.title === title)!;

function Piece({ a }: { a: Area }) {
  return (
    <li>
      <h4>{a.title}</h4>
      <p>{a.text}</p>
      <p className={s.items}>{a.items.join(" · ")}</p>
      <Tools area={a} />
    </li>
  );
}

export function CroPage() {
  const research = area("Research");
  return (
    <Shell slug="cro" title={CRO.title} lead={CRO.lead} film={CRO.film} toolLink={CRO.toolLink} close={CRO.close}>
      <Crowd industry="service" />
      <section className={`${env.porcelain} ${s.fork}`} id="scope" aria-labelledby="scope-title">
        <div className={s.wrap}>
          <div className={s.first}>
            <h2 id="scope-title">
              Find out why first. <em>Not everything needs a test.</em>
            </h2>
            <div>
              <p className={s.why}>{research.text}</p>
              <p className={s.items}>{research.items.join(" · ")}</p>
              <Tools area={research} />
            </div>
          </div>
          <div className={s.ways}>
            <div className={s.way}>
              <h3>If it is plainly broken, fix it.</h3>
              <ul role="list">
                <Piece a={area("Forms and checkout")} />
                <Piece a={area("Landing pages")} />
              </ul>
            </div>
            <div className={s.way} data-test="">
              <h3>If it could go either way, test it.</h3>
              <ul role="list">
                <Piece a={area("Test design")} />
                <Piece a={area("Builds")} />
                <Piece a={area("Analysis")} />
              </ul>
            </div>
          </div>
          <div className={s.fit}>
            <h3>Not the right fit if you want</h3>
            <ul role="list">
              {CRO.notFor.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
            <p>
              <Link href="/guides/landing-page-optimization">How we decide what is worth testing</Link>
            </p>
          </div>
        </div>
      </section>
    </Shell>
  );
}
