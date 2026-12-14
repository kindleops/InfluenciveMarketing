import s from "./agents.module.css";

/* Product 3: agent operations. Obsidian and cobalt, condensed Archivo with
   Plex Mono for machine facts. Three agents hand the enquiry along; nothing
   reaches the guest until a person approves. */

const CHAIN = [
  { k: 1, who: "Intake", t: "0.8 s", line: "Read the enquiry: 40 guests, Saturday 14 March, two vegetarian, one nut allergy." },
  { k: 2, who: "Availability", t: "1.6 s", line: "The Long Room is free. Twelve sea-view rooms held until Friday." },
  { k: 3, who: "Proposal", t: "4.2 s", line: "Drafted the proposal from the events pack: menu, wine, room block." },
];

function Check() {
  return (
    <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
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
        <span className={s.name}>Operations</span>
        <span className={s.run}>Run 4127</span>
        <span className={s.watch}>Evaluated · logged</span>
      </header>
      <div className={s.main}>
        <ol className={s.chain}>
          {CHAIN.map((c) => (
            <li key={c.k} className={s.step} data-k={c.k}>
              <span className={s.node} aria-hidden="true">
                <Check />
              </span>
              <p className={s.who}>
                {c.who} <span>agent</span>
                <span className={s.t}>{c.t}</span>
              </p>
              <p className={s.line}>{c.line}</p>
            </li>
          ))}
          <li className={`${s.step} ${s.person}`} data-k={4}>
            <span className={s.node} aria-hidden="true">
              EL
            </span>
            <p className={s.who}>
              Events lead <span>person</span>
            </p>
            <p className={s.line}>
              <span className={s.wait}>Approval needed before anything reaches the guest.</span>
              <span className={s.done}>Approved. Sent to the guest at 10:42.</span>
            </p>
          </li>
        </ol>
        <aside className={s.card}>
          <p className={s.cardK}>For approval</p>
          <p className={s.cardT}>Anniversary dinner</p>
          <dl className={s.facts}>
            <div>
              <dt>Room</dt>
              <dd>Long Room</dd>
            </div>
            <div>
              <dt>Date</dt>
              <dd>Sat 14 Mar, 19:00</dd>
            </div>
            <div>
              <dt>Guests</dt>
              <dd>40</dd>
            </div>
            <div>
              <dt>Held</dt>
              <dd>12 rooms</dd>
            </div>
          </dl>
          <ul className={s.checks}>
            <li>
              <Check />
              Matches availability
            </li>
            <li>
              <Check />
              Allergy on the menu
            </li>
            <li>
              <Check />
              House tone of voice
            </li>
          </ul>
          <div className={s.act}>
            <span className={s.approve}>Approve and send</span>
            <span className={s.approved}>
              <Check />
              Approved
            </span>
          </div>
          <span className={s.edit}>Edit the draft</span>
        </aside>
      </div>
    </div>
  );
}
