import { ImageResponse } from "next/og";
import { brand } from "@/config/brand";
import { MARK_PATHS } from "@/components/brand/mark";
import { BEAM, EXIT, RAYS, START, plane } from "@/components/brand/ascent-geometry";

export const alt = `${brand.name} — ${brand.positioning}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background:
            "radial-gradient(60% 70% at 72% 0%, rgba(74,114,255,0.45), transparent 70%), radial-gradient(40% 40% at 90% 30%, rgba(155,140,255,0.2), transparent 70%), #07080a",
          color: "#ece8e1",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 34, letterSpacing: -1.5, fontWeight: 500 }}>
          <svg width="38" height="38" viewBox="0 0 24 24">
            <path d={MARK_PATHS.rear} fill="#ece8e1" fillOpacity="0.45" />
            <path d={MARK_PATHS.front} fill="#ece8e1" />
          </svg>
          {brand.name}
        </div>
        {/* The Ascent: three planes, one refracted beam. */}
        <svg width="520" height="390" viewBox="0 0 400 300" style={{ position: "absolute", right: 40, top: 110 }}>
          <defs>
            <linearGradient id="b" gradientUnits="userSpaceOnUse" x1={START[0]} y1={START[1]} x2={EXIT[0]} y2={EXIT[1]}>
              <stop offset="0" stopColor="#f4f5f7" stopOpacity="0" />
              <stop offset="0.3" stopColor="#f4f5f7" stopOpacity="0.8" />
              <stop offset="0.6" stopColor="#5b7cff" />
              <stop offset="0.85" stopColor="#9b8cff" />
              <stop offset="1" stopColor="#7fe0ff" />
            </linearGradient>
          </defs>
          <path d={BEAM} fill="none" stroke="url(#b)" strokeWidth="1.6" />
          {RAYS.map((r) => (
            <path key={r.tone} d={r.d} fill="none" strokeWidth="1.2" stroke={r.tone === "cyan" ? "#7fe0ff" : r.tone === "violet" ? "#9b8cff" : "#5b7cff"} />
          ))}
          {[0, 1, 2].map((i) => {
            const p = plane(i);
            return (
              <g key={i}>
                <path d={p.slab} fill="rgba(244,245,247,0.05)" stroke="rgba(244,245,247,0.1)" />
                <path d={p.face} fill={i === 1 ? "rgba(155,140,255,0.12)" : "rgba(244,245,247,0.06)"} stroke={i === 1 ? "rgba(155,140,255,0.7)" : "rgba(244,245,247,0.22)"} />
                <path d={p.edge} fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="1.4" />
              </g>
            );
          })}
        </svg>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 112, lineHeight: 0.92, letterSpacing: -6, fontWeight: 600 }}>
          <span>AI that does</span>
          <span style={{ color: "#9fb5ff" }}>the work.</span>
        </div>
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 6, textTransform: "uppercase", color: "rgba(236,232,225,0.6)" }}>
          {brand.positioning}
        </div>
      </div>
    ),
    size,
  );
}
