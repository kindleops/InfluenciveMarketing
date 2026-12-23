import env from "../../material/environments.module.css";
import { Sitting } from "./Sitting";
import { EXAMS } from "./exams";
import type { Exam } from "./types";
import s from "./exam.module.css";

/*
 * AI agents' flagship: the exam before the job. An agent's brief, in plain
 * words, and the fifty requests it has to get right before a customer ever
 * meets it. The visitor strikes a line, gives it one somebody is asking for,
 * or moves its limit, and the agent sits the exam again (./model.ts): each
 * request five times over, every try a brick standing on the line or hanging
 * under it. The rule for a release is that nothing may get worse.
 *
 * On /services/ai-agent-development (anchor #limits, as the policy editor it
 * replaces) and on its industry pages. Pages without an exam render nothing.
 */
type Props = {
  industry: string;
  identity?: { mark: string; name: string; line?: string; color?: string };
};

export function Agents({ industry, identity }: Props) {
  const own = EXAMS[industry];
  if (!own) return null;
  return <ExamSection exam={{ ...own, mark: identity?.mark ?? own.mark, name: identity?.name ?? own.name, color: identity?.color ?? own.color }} />;
}

export function ExamSection({ exam }: { exam: Exam }) {
  return (
    <section id="limits" className={`${env.nightfall} ${s.root}`} aria-labelledby="limits-title">
      <span className={s.sky} aria-hidden="true" />
      <header className={s.intro}>
        <h2 id="limits-title" className={s.h2}>
          {exam.title[0]} <em>{exam.title[1]}</em>
        </h2>
        <div>
          <p className={s.lead}>{exam.lead}</p>
          <p className={s.label}>Example business, simulated exam</p>
        </div>
      </header>
      <Sitting exam={exam} />
    </section>
  );
}
