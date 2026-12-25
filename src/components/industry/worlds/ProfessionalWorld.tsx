"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { Segments } from "@/components/optic/controls";
import { useFilm, type Act } from "@/components/optic/film";
import { Keys } from "@/components/optic/industry/Keys";
import o from "@/components/optic/optic.module.css";
import { HERO_SERIFS } from "@/components/pages/fonts";
import s from "./professional.module.css";

/*
 * An inquiry at an invented advisory firm, and the paper it becomes: the
 * client's own words, the five answers a partner reads, the names that were
 * searched, the letter, the signatures, the private workspace. Each sheet is
 * laid on the one before. One of the three inquiries fails its conflict
 * check, and its letter says no.
 */
type Id = "sale" | "cfo" | "dispute";
type Inquiry = {
  label: string;
  contact: string;
  role: string;
  company: string;
  need: string;
  starts: string;
  budget: string;
  answers: [string, string][];
  names: [string, string][];
  conflict?: string;
  covers: string[];
  leaves: string;
};

const INQUIRIES: Record<Id, Inquiry> = {
  sale: {
    label: "Stake sale",
    contact: "Mara Ellison",
    role: "founder",
    company: "Finch Row Bakeries",
    need: "We’re thinking of selling a minority stake to pay for a second bakery. We need a valuation, and someone to run the process with us.",
    starts: "Within three weeks",
    budget: "$40,000 to $60,000",
    answers: [
      ["Is it work we do?", "Yes, both parts"],
      ["Does the budget fit?", "Within our range"],
      ["Can we staff it in time?", "Yes, from the 9th"],
      ["Does she decide?", "Founder and CEO"],
      ["Do we know the field?", "Close to it: consumer goods"],
    ],
    names: [
      ["Finch Row Bakeries", "No match"],
      ["Mara Ellison", "No match"],
      ["Brookmere Capital, investor", "No match"],
    ],
    covers: [
      "An independent valuation of the business",
      "Running the investor process, data room included",
    ],
    leaves: "Legal documents stay with your own counsel.",
  },
  cfo: {
    label: "Interim CFO",
    contact: "Jonah Reyes",
    role: "chief executive",
    company: "Calder Marine Supply",
    need: "Our controller leaves at the end of the month. We need someone to lead finance, a cash forecast for thirteen weeks, and this year’s taxes filed.",
    starts: "At once",
    budget: "$15,000 to $25,000",
    answers: [
      ["Is it work we do?", "Two parts of three"],
      ["Does the budget fit?", "At the lower end"],
      ["Can we staff it in time?", "One director is free"],
      ["Does he decide?", "Chief executive"],
      ["Do we know the field?", "Yes: distribution"],
    ],
    names: [
      ["Calder Marine Supply", "No match"],
      ["Jonah Reyes", "No match"],
      ["Harbor Line Credit, lender", "No match"],
    ],
    covers: [
      "An interim finance lead for ten weeks",
      "A cash forecast for thirteen weeks",
    ],
    leaves: "We don’t file taxes, and suggest two firms that do.",
  },
  dispute: {
    label: "Earn-out",
    contact: "Celia Ostrander",
    role: "director",
    company: "Ostrander Group",
    need: "We sold a division two years ago, and the buyer, Pellam Holdings, disputes the earn-out. We need an independent view of the numbers.",
    starts: "Within a month",
    budget: "$30,000 to $40,000",
    answers: [
      ["Is it work we do?", "Yes"],
      ["Does the budget fit?", "Within our range"],
      ["Can we staff it in time?", "Yes"],
      ["Does she decide?", "Director"],
      ["Do we know the field?", "Yes: building products"],
    ],
    names: [
      ["Ostrander Group", "No match"],
      ["Celia Ostrander", "No match"],
      ["Pellam Holdings, the buyer", "A client of ours"],
    ],
    conflict: "Pellam Holdings",
    covers: [],
    leaves: "",
  },
};

const STEPS = [
  "Inquiry",
  "Fit",
  "Conflicts",
  "Letter",
  "Signature",
  "Workspace",
] as const;
const LAST = STEPS.length - 1;
const ACT: Act[] = [
  { key: "matter", label: "One inquiry", beats: LAST, delay: () => 4400 },
];

const tellings = (x: Inquiry): string[] => [
  "It arrives in the client’s own words and is on file the moment it is sent.",
  "Five answers the firm asked for in advance. A partner reads them before anyone spends an hour on a call.",
  x.conflict
    ? "Every name in the inquiry is searched, and one is already a client. The work stops here."
    : "Every name in the inquiry is searched among clients and opponents before anything is promised.",
  x.conflict
    ? "The draft says no, politely and without the reason, which belongs to the other client."
    : "The draft says what the work covers and what it leaves out. Nothing goes out yet.",
  x.conflict
    ? "A partner reads it, signs it and sends it the same day."
    : "A partner approves it and sends it. The client signs from a phone or a desk.",
  x.conflict
    ? "No workspace is opened. The inquiry and the reason stay on file, for the partners only."
    : "The signature opens a private workspace: letters, approvals, invoices and messages for this client alone.",
];

export function Experience() {
  const film = useFilm("matter", ACT, { starts: 0.45 });
  const [id, setId] = useState<Id>("sale");
  const x = INQUIRIES[id];
  const at = film.beat;
  const words = tellings(x);

  return (
    <div
      {...film.rootProps}
      className={s.desk}
      style={HERO_SERIFS as CSSProperties}
      data-demo=""
      aria-label="An inquiry to an invented advisory firm, and the paper it becomes"
    >
      <div className={s.pile} aria-hidden="true">
        {SHEETS.map((Sheet, i) => (
          <div
            key={STEPS[i]}
            className={s.sheet}
            data-state={i === at ? "now" : i < at ? "past" : "next"}
            style={
              {
                "--under": Math.max(0, at - i),
                "--lean": [-1.1, 0.8, -0.5, 1.2, -0.9, 0][i],
              } as CSSProperties
            }
          >
            <Sheet x={x} />
          </div>
        ))}
      </div>

      <div className={s.told}>
        <Segments
          label="Which inquiry"
          wide
          value={id}
          onChange={(k) => {
            setId(k);
            /* Further along, the other inquiry is shown at the same step; at the start it plays. */
            if (at === 0 && !film.still) film.run(0, 0, LAST);
            else film.seek(at);
          }}
          options={(Object.keys(INQUIRIES) as Id[]).map((k) => ({
            key: k,
            label: INQUIRIES[k].label,
          }))}
        />
        <ol role="list" className={s.steps}>
          {STEPS.map((name, i) => (
            <li key={name} data-on={i === at ? "" : undefined}>
              <button
                type="button"
                onClick={() => film.seek(i)}
                aria-current={i === at ? "step" : undefined}
              >
                {name}
              </button>
            </li>
          ))}
        </ol>
        <div className={s.words}>
          {words.map((t, i) => (
            <p
              key={STEPS[i]}
              className={o.lede}
              data-on={i === at ? "" : undefined}
              aria-hidden={i !== at}
            >
              {t}
            </p>
          ))}
        </div>
        <div className={s.keys}>
          <Keys film={film} steps={STEPS} />
        </div>
      </div>
    </div>
  );
}

/* ---- The sheets ------------------------------------------------------------- */
type Sheet = (p: { x: Inquiry }) => ReactNode;

const Head = ({ right }: { right?: ReactNode }) => (
  <header className={s.head}>
    <span>Dunstrel Advisory</span>
    {right && <small>{right}</small>}
  </header>
);

const Words: Sheet = ({ x }) => (
  <>
    <Head right="Monday, 9:14 am" />
    <blockquote>{x.need}</blockquote>
    <p className={s.from}>
      {x.contact}, {x.role}
      <br />
      {x.company}
    </p>
    <dl className={s.pairs}>
      <dt>Start</dt>
      <dd>{x.starts}</dd>
      <dt>Budget</dt>
      <dd>{x.budget}</dd>
    </dl>
  </>
);

const Fit: Sheet = ({ x }) => (
  <>
    <Head right={x.company} />
    <p className={s.big}>Worth a call?</p>
    <dl className={s.pairs}>
      {x.answers.map(([q, a]) => (
        <div key={q}>
          <dt>{q}</dt>
          <dd>{a}</dd>
        </div>
      ))}
    </dl>
    <p className={s.hand}>Yes, I’ll call today. I.H.</p>
  </>
);

const Names: Sheet = ({ x }) => (
  <>
    <Head right="Conflict search" />
    <ul role="list" className={s.names}>
      {x.names.map(([name, found]) => (
        <li
          key={name}
          data-hit={x.conflict && name.startsWith(x.conflict) ? "" : undefined}
        >
          <span>{name}</span>
          <small>{found}</small>
        </li>
      ))}
    </ul>
    <p className={s.big}>
      {x.conflict ? "We can’t act in this" : "Clear to go ahead"}
    </p>
  </>
);

/* Two hands: the partner's, and the client's. */
const PARTNER =
  "M6 44C14 20 22 6 26 10c5 6-14 40-10 41 5 1 14-30 22-38 4-4 6 2 2 12-3 9-7 20-4 24 4 5 12-14 17-19 3-3 4 4 2 9-1 5 1 8 5 5 6-5 9-15 14-14 4 1-4 13 1 14 7 1 12-16 19-15 5 1-6 14 0 15 9 1 14-22 25-27 6-3 3 8-5 16-6 6-10 13-4 13 14 0 26-20 60-24";
const CLIENT =
  "M8 46C10 26 16 8 22 10c6 3-3 28 0 32 5 4 14-32 20-30 6 3-6 34 0 34 7 0 12-20 18-19 4 1-7 17-1 18 7 1 9-13 15-14 5 0-4 12 1 14 6 1 10-18 17-18 6 1-6 16 0 18 8 2 12-12 22-15 9-2 16 4 34-5";
const Sign = ({
  d,
  name,
  role,
}: {
  d?: string;
  name: string;
  role: string;
}) => (
  <div className={s.signature}>
    <svg viewBox="0 0 170 58">{d && <path d={d} pathLength={1} />}</svg>
    <p>
      {name}
      <br />
      <small>{role}</small>
    </p>
  </div>
);

const Letter = ({ x, signed }: { x: Inquiry; signed?: boolean }) => (
  <>
    <Head right="Monday" />
    <div className={s.letter}>
      <p>Dear {x.contact},</p>
      {x.conflict ? (
        <>
          <p>
            Thank you for writing to us. After our usual checks we aren’t able
            to act for you in this matter.
          </p>
          <p>
            Please don’t read it as a view of your position. If it helps, we can
            name two firms with the right experience, and we wish you a good
            outcome.
          </p>
        </>
      ) : (
        <>
          <p>
            Thank you for your inquiry. This letter sets out what we’ll do for{" "}
            {x.company}:
          </p>
          <ul>
            {x.covers.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <p>{x.leaves} We’ll begin on the day this letter is signed.</p>
        </>
      )}
    </div>
    <div className={s.signs}>
      <Sign
        d={signed ? PARTNER : undefined}
        name="Imogen Hart"
        role="Partner"
      />
      {!x.conflict && (
        <Sign
          d={signed ? CLIENT : undefined}
          name={x.contact}
          role={x.company}
        />
      )}
    </div>
  </>
);

const Workspace: Sheet = ({ x }) =>
  x.conflict ? (
    <>
      <Head right="On file" />
      <p className={s.big}>
        Declined, with a reason the partners can find again
      </p>
      <dl className={s.pairs}>
        <dt>Inquiry</dt>
        <dd>{x.company}</dd>
        <dt>Conflict</dt>
        <dd>{x.conflict}</dd>
        <dt>Letter</dt>
        <dd>Sent Monday</dd>
      </dl>
    </>
  ) : (
    <>
      <Head right="Private workspace" />
      <p className={s.big}>{x.company}</p>
      <dl className={s.pairs}>
        <dt>Letters</dt>
        <dd>Engagement letter, signed</dd>
        <dt>For you to approve</dt>
        <dd>The work plan</dd>
        <dt>Invoices</dt>
        <dd>None yet</dd>
        <dt>Messages</dt>
        <dd>One from Imogen Hart</dd>
      </dl>
      <p className={s.hand}>
        Only {x.contact.split(" ")[0]} and our team can open this.
      </p>
    </>
  );

const SHEETS: Sheet[] = [
  Words,
  Fit,
  Names,
  ({ x }) => <Letter x={x} />,
  ({ x }) => <Letter x={x} signed />,
  Workspace,
];
