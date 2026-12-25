import { useId } from "react";

/*
 * What a medical page shows its reader before any photograph: the part it
 * treats, drawn plainly. An implant beside natural teeth, and a knee with
 * its cruciate ligament picked out. Both keep to the middle of the height,
 * where a page's wide picture is looked at.
 */

/** An implant in the jaw between two natural teeth: crown, abutment and the post in the bone. */
export function Implant({ accent = "#2f7d73" }: { accent?: string }) {
  const id = useId().replace(/:/g, "");
  const f = (k: string) => `url(#${id}${k})`;
  const tooth = (x: number) => (
    <g key={x} transform={`translate(${x} 0)`}>
      <path d="M-17 98 C-15 118 -13 138 -8 150 C-6 155 -3 153 -3 147 C-3 134 -3 122 0 120 C3 122 3 134 3 147 C3 153 6 155 8 150 C13 138 15 118 17 98 Z" fill="#f3e6c8" />
      <path d="M-20 74 C-20 60 -14 55 -8 57 C-4 58.5 -2 60 0 60 C2 60 4 58.5 8 57 C14 55 20 60 20 74 C20 86 18 98 14 101 C8 104 -8 104 -14 101 C-18 98 -20 86 -20 74 Z" fill={f("t")} />
      <path d="M-13 66 C-14 74 -13 82 -11 88" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.75" />
    </g>
  );
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e6f0ee" />
          <stop offset="1" stopColor="#d3e4e1" />
        </linearGradient>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e6e2d8" />
        </linearGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ef9d98" />
          <stop offset="1" stopColor="#d9807d" />
        </linearGradient>
        <linearGradient id={`${id}n`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#efd9ac" />
          <stop offset="1" stopColor="#dcbf87" />
        </linearGradient>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6f7a85" />
          <stop offset="0.38" stopColor="#e3e8ec" />
          <stop offset="1" stopColor="#5f6a75" />
        </linearGradient>
      </defs>
      <rect width="320" height="200" fill={f("b")} />
      <path d="M0 112 C20 106 34 106 50 109 C70 104 90 104 106 109 C124 105 142 105 160 109 C178 105 196 105 214 109 C232 104 252 104 270 109 C288 106 302 106 320 112 V200 H0 Z" fill={f("n")} />
      <g fill="#c8a76c" opacity="0.55">
        {[[24, 134], [52, 158], [78, 126], [104, 150], [132, 132], [128, 162], [190, 134], [196, 160], [214, 148], [240, 128], [266, 156], [296, 134], [40, 176], [160, 178], [282, 176]].map(([x, y]) => (
          <ellipse key={`${x} ${y}`} cx={x} cy={y} rx="4.4" ry="2.6" />
        ))}
      </g>
      {[50, 106, 214, 270].map(tooth)}
      <path d="M0 96 C16 92 26 96 31 104 C40 92 60 92 68 104 C72 95 84 95 88 104 C97 92 117 92 125 104 C131 94 141 96 147 104 C153 99 167 99 173 104 C179 96 189 94 195 104 C203 92 223 92 232 104 C236 95 248 95 252 104 C260 92 280 92 289 104 C294 96 304 92 320 96 V116 C302 110 288 110 270 113 C252 108 232 108 214 113 C196 109 178 109 160 113 C142 109 124 109 106 113 C90 108 70 108 50 113 C34 110 20 110 0 116 Z" fill={f("g")} />
      <path d="M152 100 h16 l-1.5 12 h-13 Z" fill={f("m")} />
      <path d="M151 112 h18 l-2 36 q-1 6 -7 6 q-6 0 -7 -6 Z" fill={f("m")} />
      {[117, 122.5, 128, 133.5, 139, 144.5].map((y, i) => (
        <path key={y} d={`M${149.5 + i * 0.5} ${y + 1.5} L${170.5 - i * 0.5} ${y - 1.5}`} stroke="#4c5761" strokeWidth="1.7" strokeLinecap="round" />
      ))}
      <path d="M140 74 C140 60 146 55 152 57 C156 58.5 158 60 160 60 C162 60 164 58.5 168 57 C174 55 180 60 180 74 C180 86 178 96 173 99.5 C167 102 153 102 147 99.5 C142 96 140 86 140 74 Z" fill={f("t")} />
      <path d="M147 66 C146 74 147 82 149 88" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.8" />
      <path d="M140 74 C140 60 146 55 152 57 C156 58.5 158 60 160 60 C162 60 164 58.5 168 57 C174 55 180 60 180 74 C180 86 178 96 173 99.5 C167 102 153 102 147 99.5 C142 96 140 86 140 74 Z" fill="none" stroke={accent} strokeWidth="1.8" />
    </svg>
  );
}

/** A knee from the front with the kneecap left out: the bones, the menisci, and the anterior cruciate ligament in color. */
export function Knee({ accent = "#0f6c86" }: { accent?: string }) {
  const id = useId().replace(/:/g, "");
  const f = (k: string) => `url(#${id}${k})`;
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">
      <defs>
        <radialGradient id={`${id}b`} cx="0.5" cy="0.46" r="0.75">
          <stop offset="0" stopColor="#e4eef2" />
          <stop offset="1" stopColor="#bed2da" />
        </radialGradient>
        <linearGradient id={`${id}n`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fbf5e6" />
          <stop offset="0.5" stopColor="#f0e4c9" />
          <stop offset="1" stopColor="#d2c09a" />
        </linearGradient>
        <linearGradient id={`${id}c`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#eef4f6" />
          <stop offset="1" stopColor="#c5d3da" />
        </linearGradient>
      </defs>
      <rect width="320" height="200" fill={f("b")} />
      <path d="M92 0 C96 40 88 70 86 98 C84 130 96 160 100 200 H222 C226 160 238 130 236 98 C234 70 224 40 228 0 Z" fill="#e8cdb9" opacity="0.5" />
      <path d="M204 122 C214 120 220 126 218 134 C214 150 211 176 210 200 H200 C201 174 201 152 199 136 C198 128 199 123 204 122 Z" fill={f("n")} />
      <path d="M118 118 C116 110 122 107 132 108 H188 C200 107 205 111 203 119 C200 134 186 142 183 160 C181 174 180 188 180 200 H140 C140 188 140 174 137 160 C133 142 121 134 118 118 Z" fill={f("n")} />
      <path d="M141 0 C142 26 140 44 132 56 C120 66 114 76 115 88 C116 100 126 105 138 104 C148 103 152 96 154 90 C156 85 164 85 166 90 C168 96 173 103 184 104 C196 105 205 100 206 88 C206 76 200 66 189 56 C180 44 179 26 180 0 Z" fill={f("n")} />
      <path d="M115 90 C116 101 126 105.5 138 104 C148 103 152 96 154 90 C152 90 149 96 138 98 C128 99 119 98 115 90 Z M166 90 C168 96 173 103 184 104 C196 105.5 205 100 206 90 C202 98 194 99 184 98 C173 96 169 90 166 90 Z" fill={f("c")} />
      <path d="M118 108 C126 103 142 105 151 109 C142 113 126 114 118 112 Z M170 109 C179 105 196 103 203 108 V112 C196 114 179 113 170 109 Z" fill="#9fb9c4" />
      <path d="M117 78 C112 92 112 112 118 128" stroke="#d9e3e7" strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d="M204 78 C210 92 212 110 208 124" stroke="#d9e3e7" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M155 92 C159 98 163 104 168 111" stroke="#c9d6dc" strokeWidth="6.5" strokeLinecap="round" />
      <path d="M167 88 C164 96 159 104 153 112" stroke={accent} strokeWidth="8" strokeLinecap="round" fill="none" />
      <path d="M166 90 C163 97 158.5 104 153.5 110.5" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.6" />
      <circle cx="160" cy="100" r="25" fill="none" stroke={accent} strokeWidth="1.6" />
      <path d="M185 100 H246" stroke={accent} strokeWidth="1.6" />
      <circle cx="248" cy="100" r="3.6" fill={accent} />
      <g fill="#fff">
        <rect x="258" y="88" width="46" height="24" rx="6" />
      </g>
      <rect x="265" y="95" width="26" height="3.6" rx="1.8" fill={accent} />
      <rect x="265" y="102" width="32" height="3" rx="1.5" fill="#b7c6cd" />
    </svg>
  );
}
