/*
 * A listing photograph drawn in code: a Denver house front at a given hour,
 * the Front Range behind it. Each listing sets its siding, trim, roof line
 * and the light, so no two cards share a picture. No photograph is used.
 */

type Roof = "gable" | "flat" | "hip";
type Light = "day" | "dusk";

export function House({ siding = "#d9d2c5", trim = "#2b2f33", roof = "gable", light = "day", door = "#5a3b2e", className, label }: { siding?: string; trim?: string; roof?: Roof; light?: Light; door?: string; className?: string; label?: string }) {
  const sky = light === "dusk" ? ["#5d6b85", "#d9a98a"] : ["#a9c3d9", "#e3ecf2"];
  const hills = light === "dusk" ? "#4a5068" : "#9fb0bf";
  const lawn = light === "dusk" ? "#4f5b45" : "#8fa36f";
  const win = light === "dusk" ? "#f3c77d" : "#c7d6e0";
  const id = `sky-${siding.slice(1)}-${roof}-${light}`;
  return (
    <svg className={className} viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="1" stopColor={sky[1]} />
        </linearGradient>
      </defs>
      <rect width="160" height="100" fill={`url(#${id})`} />
      <path d="M0 52 L18 40 L30 46 L46 32 L62 44 L78 36 L96 46 L112 34 L130 44 L146 38 L160 44 V70 H0Z" fill={hills} opacity="0.8" />
      <rect y="78" width="160" height="22" fill={lawn} />
      <rect x="64" y="80" width="14" height="20" fill="#c9c2b6" />
      {roof === "flat" ? (
        <>
          <rect x="34" y="40" width="64" height="40" fill={siding} />
          <rect x="30" y="37" width="72" height="4" fill={trim} />
          <rect x="98" y="54" width="32" height="26" fill={siding} opacity="0.92" />
          <rect x="96" y="51" width="36" height="3" fill={trim} />
        </>
      ) : roof === "hip" ? (
        <>
          <rect x="36" y="50" width="88" height="30" fill={siding} />
          <path d="M30 51 L52 34 H108 L130 51Z" fill={trim} />
        </>
      ) : (
        <>
          <rect x="40" y="48" width="70" height="32" fill={siding} />
          <path d="M34 50 L75 22 L116 50Z" fill={trim} />
          <rect x="68" y="34" width="14" height="10" fill={win} stroke={trim} strokeWidth="1.2" />
        </>
      )}
      <rect x="46" y="56" width="16" height="13" fill={win} stroke={trim} strokeWidth="1.2" />
      <rect x={roof === "flat" ? 104 : 88} y="56" width="16" height="13" fill={win} stroke={trim} strokeWidth="1.2" />
      <rect x="67" y="60" width="10" height="20" fill={door} />
      <circle cx="140" cy="66" r="11" fill={light === "dusk" ? "#3b4636" : "#6c8455"} />
      <rect x="139" y="72" width="2.4" height="8" fill="#4b3a2c" />
      <circle cx="18" cy="70" r="8" fill={light === "dusk" ? "#414c3b" : "#7b9461"} />
    </svg>
  );
}
