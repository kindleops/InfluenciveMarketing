import s from "./demand.module.css";

/* Product 4: the demand view. Graphite, wide Archivo, one refined chart, and
   the path that brought this enquiry in. */

const ORGANIC = [3, 4, 3, 5, 4, 5, 6, 8, 7, 9, 8, 10, 11, 10, 12, 13];
const PAID = [4, 3, 4, 4, 5, 4, 4, 5, 4, 4, 5, 4, 5, 4, 4, 5];
const W = 600;
const H = 150;
const MAX = 15;
const x = (i: number) => 8 + (i / (ORGANIC.length - 1)) * (W - 24);
const y = (v: number) => 8 + (1 - v / MAX) * (H - 16);
const line = (v: number[]) => v.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(d).toFixed(1)}`).join(" ");

export function Demand() {
  const org = line(ORGANIC);
  const area = `${org} L${x(ORGANIC.length - 1)} ${H} L${x(0)} ${H} Z`;
  const last = ORGANIC.length - 1;
  return (
    <div className={s.demand}>
      <header className={s.top}>
        <p className={s.name}>Demand</p>
        <p className={s.scope}>Private dining · last 16 weeks</p>
        <p className={s.key} aria-hidden="true">
          <span className={s.kOrg}>Search</span>
          <span className={s.kPaid}>Paid</span>
        </p>
      </header>
      <div className={s.lede}>
        <p className={s.big}>13</p>
        <p className={s.bigL}>
          enquiries from search
          <br />
          this week
        </p>
      </div>
      <div className={s.chart}>
        <svg viewBox={`0 0 ${W} ${H + 18}`} preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="bArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8fa8ff" stopOpacity="0.26" />
              <stop offset="1" stopColor="#8fa8ff" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 5, 10, 15].map((v) => (
            <line key={v} x1="0" x2={W} y1={y(v)} y2={y(v)} className={s.grid} vectorEffect="non-scaling-stroke" />
          ))}
          <line x1={x(6)} x2={x(6)} y1="4" y2={H} className={s.mark} vectorEffect="non-scaling-stroke" />
          <path d={area} fill="url(#bArea)" className={s.area} />
          <path d={line(PAID)} className={s.paid} vectorEffect="non-scaling-stroke" />
          <path d={org} className={s.org} pathLength={1} vectorEffect="non-scaling-stroke" />
        </svg>
        <span className={s.markL} style={{ left: `${(x(6) / W) * 100}%` }}>
          Private dining page live
        </span>
        <span className={s.dot} style={{ left: `${(x(last) / W) * 100}%`, top: `${(y(ORGANIC[last]) / (H + 18)) * 100}%` }} aria-hidden="true" />
        <span className={s.axis} aria-hidden="true">
          <span>Dec</span>
          <span>Jan</span>
          <span>Feb</span>
          <span>Mar</span>
        </span>
      </div>
      <div className={s.path}>
        <p className={s.pathH}>Where this enquiry came from</p>
        <ol className={s.hops}>
          <li data-k="1">
            <span className={s.hK}>Search</span>
            <span className={s.hV}>“private dining room for 40 by the sea”</span>
          </li>
          <li data-k="2">
            <span className={s.hK}>Page</span>
            <span className={s.hV}>saltmarsh.example/private-dining</span>
          </li>
          <li data-k="3">
            <span className={s.hK}>Guest app</span>
            <span className={s.hV}>Anniversary dinner, 40 guests</span>
          </li>
        </ol>
      </div>
    </div>
  );
}
