import { useId } from "react";

/*
 * The networks a post goes to, as small marks in their owners' colors. Marks
 * belong to their owners and stand for the platforms a plan publishes to.
 */

export type Net = "instagram" | "tiktok" | "pinterest" | "facebook";

export const NET_NAME: Record<Net, string> = { instagram: "Instagram", tiktok: "TikTok", pinterest: "Pinterest", facebook: "Facebook" };

export function NetMark({ net, size = 16 }: { net: Net; size?: number }) {
  const gid = useId();
  if (net === "instagram")
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
        <defs>
          <linearGradient id={gid} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#f6a53b" />
            <stop offset=".5" stopColor="#d6246e" />
            <stop offset="1" stopColor="#7638c4" />
          </linearGradient>
        </defs>
        <rect x="1" y="1" width="14" height="14" rx="4" fill={`url(#${gid})`} />
        <rect x="3.6" y="3.6" width="8.8" height="8.8" rx="2.6" fill="none" stroke="#fff" strokeWidth="1.3" />
        <circle cx="8" cy="8" r="2.1" fill="none" stroke="#fff" strokeWidth="1.3" />
        <circle cx="10.9" cy="5.1" r=".7" fill="#fff" />
      </svg>
    );
  if (net === "tiktok")
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
        <rect x="1" y="1" width="14" height="14" rx="4" fill="#111" />
        <path d="M9.3 3.6v6.1a1.9 1.9 0 1 1-1.9-1.9" fill="none" stroke="#25f4ee" strokeWidth="1.3" transform="translate(-.5 -.4)" />
        <path d="M9.3 3.6v6.1a1.9 1.9 0 1 1-1.9-1.9" fill="none" stroke="#fe2c55" strokeWidth="1.3" transform="translate(.5 .4)" />
        <path d="M9.3 3.6v6.1a1.9 1.9 0 1 1-1.9-1.9M9.3 3.6c.3 1.4 1.3 2.3 2.7 2.4" fill="none" stroke="#fff" strokeWidth="1.3" />
      </svg>
    );
  if (net === "pinterest")
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="7" fill="#e60023" />
        <path d="M7.4 9.4 6.4 13M6.8 10.6c-1.3-.5-1.8-1.6-1.6-2.8.3-1.8 2-2.9 3.7-2.6 1.6.3 2.5 1.6 2.2 3.1-.3 1.7-1.6 2.5-2.6 2.2-.7-.2-.9-.9-.7-1.6l.5-1.8" fill="none" stroke="#fff" strokeWidth="1.15" strokeLinecap="round" />
      </svg>
    );
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="7" fill="#1877f2" />
      <path d="M8.9 15V9.6h1.7l.3-2H8.9V6.4c0-.6.2-1 1-1h1V3.7a12 12 0 0 0-1.5-.1c-1.5 0-2.4.9-2.4 2.5v1.5H5.4v2H7V15" fill="#fff" />
    </svg>
  );
}
