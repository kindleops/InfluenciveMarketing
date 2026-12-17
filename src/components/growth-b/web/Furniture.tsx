import { useId } from "react";

/*
 * Tenonbury's furniture, drawn in code: walnut and oak pieces in the light of
 * a north window, each on its own floor shadow. Used as the product photography
 * of the site the web-design product is building.
 */

export type Piece = "table" | "chair" | "sideboard" | "room";

const WOOD = (id: string, a = "#7a4a2c", b = "#5a321c") => (
  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stopColor={a} />
    <stop offset="1" stopColor={b} />
  </linearGradient>
);

export function Furniture({ piece, uid: base }: { piece: Piece; uid: string }) {
  const uid = `${base}${useId()}`;
  const w = `${uid}-w`;
  const t = `${uid}-t`;
  if (piece === "chair")
    return (
      <svg viewBox="0 0 200 160" width="100%" height="100%" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        <defs>
          {WOOD(w)}
          {WOOD(t, "#9a6440", "#6f4227")}
        </defs>
        <ellipse cx="100" cy="148" rx="52" ry="6" fill="rgb(40 28 18 / 0.18)" />
        <path d="M72 24h56l-2 6H74z" fill={`url(#${t})`} />
        {[80, 90, 100, 110, 120].map((x) => (
          <rect key={x} x={x - 1.2} y="30" width="2.4" height="58" rx="1.2" fill={`url(#${w})`} />
        ))}
        <path d="M70 86h60l4 10H66z" fill={`url(#${t})`} />
        <path d="M66 96h68v4H66z" fill="#4c2a17" />
        <path d="M71 100l-4 46h4l6-46zM129 100l4 46h-4l-6-46zM84 100l-1 40h3l3-40zM116 100l1 40h-3l-3-40z" fill={`url(#${w})`} />
        <path d="M72 24c0-4 4-6 8-6h40c4 0 8 2 8 6" fill="none" stroke="#a46d47" strokeWidth="1.2" opacity=".6" />
      </svg>
    );
  if (piece === "sideboard")
    return (
      <svg viewBox="0 0 200 160" width="100%" height="100%" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        <defs>
          {WOOD(w)}
          {WOOD(t, "#a06a44", "#7a4a2c")}
        </defs>
        <ellipse cx="100" cy="146" rx="86" ry="6" fill="rgb(40 28 18 / 0.18)" />
        <rect x="18" y="62" width="164" height="6" rx="1.5" fill={`url(#${t})`} />
        <rect x="22" y="68" width="156" height="56" fill={`url(#${w})`} />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x={26 + i * 38.2} y="72" width="35" height="48" fill="#6a3e24" />
            {Array.from({ length: 7 }, (_, k) => (
              <rect key={k} x={28 + i * 38.2 + k * 4.6} y="74" width="2.4" height="44" fill="#835233" opacity=".85" />
            ))}
          </g>
        ))}
        <path d="M30 124l-3 20h4l4-20zM170 124l3 20h-4l-4-20z" fill="#4c2a17" />
        <rect x="128" y="40" width="10" height="22" rx="5" fill="#d9d2c4" />
        <path d="M138 44c8 0 12 4 12 9s-4 9-12 9" fill="none" stroke="#d9d2c4" strokeWidth="2" />
        <circle cx="58" cy="52" r="10" fill="#c8b9a2" />
        <rect x="56" y="38" width="4" height="6" fill="#7d8a6a" />
      </svg>
    );
  if (piece === "room")
    return (
      <svg viewBox="0 0 400 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          {WOOD(w)}
          {WOOD(t, "#9c6641", "#75462a")}
          <linearGradient id={`${uid}-wall`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ece5d8" />
            <stop offset="1" stopColor="#d8cdb9" />
          </linearGradient>
          <linearGradient id={`${uid}-floor`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#b99a76" />
            <stop offset="1" stopColor="#a4845f" />
          </linearGradient>
          <linearGradient id={`${uid}-sun`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff8e8" stopOpacity=".75" />
            <stop offset="1" stopColor="#fff8e8" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill={`url(#${uid}-wall)`} />
        <path d="M30 0h120l-60 230H-20z" fill={`url(#${uid}-sun)`} />
        <rect y="222" width="400" height="78" fill={`url(#${uid}-floor)`} />
        <path d="M0 222h400" stroke="#8d6f4f" strokeWidth="1" />
        <path d="M262 0v70" stroke="#2c2620" strokeWidth="1.2" />
        <path d="M244 92c0-14 8-22 18-22s18 8 18 22z" fill="#2c2620" />
        <ellipse cx="262" cy="92" rx="18" ry="2.5" fill="#f2dfb3" />
        <ellipse cx="220" cy="266" rx="150" ry="9" fill="rgb(40 28 18 / 0.2)" />
        <path d="M80 182h280l4 10H76z" fill={`url(#${t})`} />
        <path d="M86 192l-6 70h6l10-70zM354 192l6 70h-6l-10-70zM120 192l-2 58h4l5-58zM320 192l2 58h-4l-5-58z" fill={`url(#${w})`} />
        <g transform="translate(300 128)">
          <path d="M0 0h44l-2 5H2z" fill={`url(#${t})`} />
          {[8, 16, 24, 32, 40].map((x) => (
            <rect key={x} x={x - 3} y="5" width="2" height="54" fill={`url(#${w})`} />
          ))}
          <path d="M-2 56h48l3 8H-5z" fill={`url(#${t})`} />
          <path d="M0 64l-3 70h4l4-70zM44 64l3 70h-4l-4-70z" fill={`url(#${w})`} />
        </g>
        <rect x="186" y="160" width="14" height="22" rx="3" fill="#e9e3d6" />
        <path d="M193 160c-6-14 2-26 10-30M193 160c4-10 14-14 20-12" fill="none" stroke="#6f7f5c" strokeWidth="2" />
        <rect x="132" y="172" width="34" height="10" rx="2" fill="#cdbfa8" />
      </svg>
    );
  return (
    <svg viewBox="0 0 200 160" width="100%" height="100%" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <defs>
        {WOOD(w)}
        {WOOD(t, "#9c6641", "#75462a")}
      </defs>
      <ellipse cx="100" cy="146" rx="88" ry="6" fill="rgb(40 28 18 / 0.18)" />
      <path d="M14 70c0-3 3-5 6-5h160c3 0 6 2 6 5v4H14z" fill={`url(#${t})`} />
      <path d="M18 74h164v6H18z" fill="#4c2a17" />
      <path d="M30 80l-8 64h5l11-64zM170 80l8 64h-5l-11-64zM58 80l-4 52h4l6-52zM142 80l4 52h-4l-6-52z" fill={`url(#${w})`} />
      <path d="M22 67h156" stroke="#b47c54" strokeWidth="1" opacity=".7" />
    </svg>
  );
}
