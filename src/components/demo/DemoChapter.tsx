import Link from "next/link";
import { Chapter } from "@/components/landing/Landing";
import { DEMOS, type DemoId } from "./registry";
import { ServiceDemo } from "./ServiceDemo";
import { AskButton } from "@/components/consultant/ConsultantHost";
import s from "./chapter.module.css";

/**
 * The "see the work" chapter on a service page: server-rendered explanation,
 * the interactive demonstration, what to try, and the next step.
 */
export function DemoChapter({ id, start, anchor = "demo", service }: { id: DemoId; start: { label: string; href: string }; anchor?: string; service?: string }) {
  const c = DEMOS[id];
  return (
    <Chapter id={anchor} eyebrow={c.eyebrow} title={c.title} lead={c.lead} raised>
      <div className={s.stage}>
        <ServiceDemo id={id} />
      </div>
      <div className={s.after}>
        <div>
          <h3 className={s.h}>Try it</h3>
          <ul className={s.try}>
            {c.try.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
        <div className={s.next}>
          <p>Every value in the demonstration is an example; nothing in it is connected to a live system or a client.</p>
          <div className={s.links}>
            <Link href={start.href} className={s.primary}>
              {start.label}
            </Link>
            {service && (
              <AskButton className={s.secondary} prompt={`I'd like to know whether ${service} fits my business.`}>
                Ask whether it fits your business
              </AskButton>
            )}
            <Link href="/architect" className={s.secondary}>
              Plan it with the Project Architect
            </Link>
          </div>
        </div>
      </div>
    </Chapter>
  );
}
