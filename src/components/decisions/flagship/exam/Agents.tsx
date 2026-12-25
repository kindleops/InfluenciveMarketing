import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { Sitting } from "./Sitting";
import { EXAMS } from "./exams";
import type { Exam } from "./types";
import s from "./exam.module.css";

/*
 * AI agents' flagship: the exam before the job. An agent's written
 * permission, in plain words, and the fifty requests it has to get right
 * before a customer ever meets it. The visitor strikes a line, gives it one
 * somebody is asking for, or moves its limit, and the agent sits the exam
 * again (./model.ts): each request five times over, every try a brick
 * standing on the line or hanging under it. The rule for a release is that
 * nothing may get worse.
 *
 * On /services/ai-agent-development (anchor #limits) and on its industry
 * pages. Pages without an exam render nothing. The section brings the optic
 * page's tokens along, so it stands on any page.
 */
type Props = {
  industry: string;
  identity?: { mark: string; name: string; line?: string; color?: string };
};

export function Agents({ industry, identity }: Props) {
  const own = EXAMS[industry];
  if (!own) return null;
  return <ExamSection exam={{ ...own, name: identity?.name ?? own.name }} />;
}

export function ExamSection({ exam }: { exam: Exam }) {
  return (
    <Room id="limits" className={`${o.page} ${s.root}`} aria-labelledby="limits-title">
      <div className={`${o.wrap} ${s.intro}`}>
        <h2 id="limits-title" className={o.headline}>
          {exam.title}
        </h2>
        <div>
          <p className={o.lede}>{exam.lead}</p>
          <p className={`${o.fine} ${s.label}`}>Example business, simulated exam</p>
        </div>
      </div>
      <Sitting exam={exam} />
    </Room>
  );
}
