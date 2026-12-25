import Link from "next/link";
import { CRO } from "@/components/growth/cro/definition";
import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { Plate } from "../proof/Plate";
import { Shell, list } from "../proof/Shell";
import { Crowd } from "./Crowd";
import s from "./page.module.css";

/*
 * /services/cro. The film; the step a crowd trips on, photographed, which is
 * the research; the crowd itself; and then the part a testing tool never
 * shows: what the research finds goes one of two ways. The six areas are the
 * page's own (growth/cro/definition.tsx), set on that fork.
 */
const area = (title: string) => CRO.areas.find((a) => a.title === title)!;
const WAYS = [
  { title: "If it is plainly broken, fix it", areas: ["Forms and checkout", "Landing pages"] },
  { title: "If it could go either way, test it", areas: ["Test design", "Builds", "Analysis"] },
];

export function CroPage() {
  const research = area("Research");
  return (
    <Shell of={CRO}>
      <Plate id="research-title" still="cro-crowd" light="morning" title="Find the step they trip on">
        <p className={o.lede}>{research.text}</p>
        <p className={o.small}>
          {list(research.items)}, in {research.tools.join(" and ")}.
        </p>
      </Plate>
      <Crowd industry="service" />
      <Room ground="porcelain" id="scope" aria-labelledby="scope-title">
        <div className={o.wrap}>
          <h2 id="scope-title" className={o.headline}>
            Not everything needs a test
          </h2>
          <div className={s.ways}>
            {WAYS.map((w) => (
              <div key={w.title}>
                <h3 className={o.headline}>{w.title}</h3>
                <ul role="list">
                  {w.areas.map(area).map((a) => (
                    <li key={a.title}>
                      <h4 className={o.sub}>{a.title}</h4>
                      <div>
                        <p className={o.body}>{a.text}</p>
                        <p className={o.small}>
                          {list(a.items)}. <span>{a.tools.join(", ")}</span>
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className={s.fit}>
            <h3 className={o.sub}>Not the right fit if you want</h3>
            <ul role="list" className={o.body}>
              {CRO.notFor.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
              <li>
                <Link href="/guides/landing-page-optimization">How we decide what is worth testing</Link>
              </li>
            </ul>
          </div>
        </div>
      </Room>
    </Shell>
  );
}
