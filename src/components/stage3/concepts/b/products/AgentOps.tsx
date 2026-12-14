import s from "./agents.module.css";

/* Agent operations: the one obsidian object in the room. Condensed Archivo,
   Plex Mono for machine facts, cobalt for the agents and amber for the
   person. Three agents hand the record along; nothing reaches the guest
   until a person approves. */

const CHAIN = [
  { k: 1, who: "Intake", t: "0.8 s", line: "40 guests, Sat 14 March, one nut allergy" },
  { k: 2, who: "Availability", t: "1.6 s", line: "Long Room free, twelve rooms held" },
  { k: 3, who: "Proposal", t: "4.2 s", line: "Menu, wine and room block, drafted" },
];

function Check() {
  return (
    <svg viewBox="0 0 12 12" width="13" height="13" aria-hidden="true">
      <path d="M2.2 6.3 4.8 8.8 9.8 3.4" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function AgentOps() {
  return (
    <div className={s.ops}>
      <header className={s.top}>
        <span className={s.glyph} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className={s.name} data-t="s">
          Operations
        </span>
        <span className={s.run} data-t="s">
          Run 4127 · logged
        </span>
      </header>
      <ol className={s.chain}>
        {CHAIN.map((c) => (
          <li key={c.k} className={s.step} data-k={c.k}>
            <span className={s.node} aria-hidden="true">
              <Check />
            </span>
            <p className={s.who} data-t="m">
              {c.who}
              <span className={s.t} data-t="s">
                {c.t}
              </span>
            </p>
            <p className={s.line} data-t="s">
              {c.line}
            </p>
          </li>
        ))}
        <li className={`${s.step} ${s.person}`} data-k={4}>
          <span className={s.node} aria-hidden="true">
            <svg viewBox="0 0 14 14" width="14" height="14">
              <circle cx="7" cy="4.6" r="2.6" fill="currentColor" />
              <path d="M2 13c.4-3 2.4-4.6 5-4.6s4.6 1.6 5 4.6z" fill="currentColor" />
            </svg>
          </span>
          <p className={s.who} data-t="m">
            Events lead
          </p>
          <p className={s.line} data-t="s">
            <span className={s.wait}>Approves before anything reaches the guest</span>
            <span className={s.done}>Approved, sent to the guest at 10:42</span>
          </p>
        </li>
      </ol>
      <div className={s.bar}>
        <div>
          <p className={s.barK} data-t="s">
            For approval
          </p>
          <p className={s.barT} data-t="m">
            Anniversary dinner · 40
          </p>
        </div>
        <span className={s.act}>
          <span className={s.approve} data-t="m">
            Approve
          </span>
          <span className={s.approved} data-t="m">
            <Check />
            Approved
          </span>
        </span>
      </div>
    </div>
  );
}
