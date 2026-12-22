import { draft, replay, today } from "./replay";
import { good, type Month } from "./types";

/** A month as a mark: today's ribs to the left, the draft's to the right, from the same replay the instrument runs. */
export function Ribs({ month, className }: { month: Month; className?: string }) {
  const L = replay(month, today(month));
  const R = replay(month, draft(month));
  const H = L.length * 12;
  const id = `ribs-${month.id}`;
  return (
    <svg className={className} viewBox={`0 0 600 ${H}`} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2="600" y1="0" y2="0">
          <stop offset="0" stopColor="#ff8d68" />
          <stop offset="0.1" stopColor="#f6bd9e" />
          <stop offset="0.2" stopColor="#d0cafc" />
          <stop offset="0.31" stopColor="#7078da" />
          <stop offset="0.5" stopColor="#323c9c" />
          <stop offset="0.69" stopColor="#7078da" />
          <stop offset="0.8" stopColor="#d0cafc" />
          <stop offset="0.9" stopColor="#f6bd9e" />
          <stop offset="1" stopColor="#ff8d68" />
        </linearGradient>
      </defs>
      <g fill={`url(#${id})`}>
        {L.map((o, i) => (
          <rect key={i} x={300 - o.len * 296} y={i * 12 + 2.5} width={o.len * 296} height="7" />
        ))}
        {R.map((o, i) => (
          <rect key={i} x="304" y={i * 12 + 2.5} width={o.len * 296} height="7" />
        ))}
      </g>
    </svg>
  );
}

export const score = (month: Month) => [replay(month, today(month)).filter(good).length, replay(month, draft(month)).filter(good).length] as const;
