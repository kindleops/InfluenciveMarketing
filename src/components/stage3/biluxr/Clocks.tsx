"use client";

import { useEffect, useState } from "react";

/* The five cities along the foot of Biluxr's own home page, telling the
   visitor's real time in each. Server-rendered with the request time, then
   kept current on the client. */

export const CITIES = [
  { name: "Miami", tz: "America/New_York" },
  { name: "London", tz: "Europe/London" },
  { name: "Paris", tz: "Europe/Paris" },
  { name: "Dubai", tz: "Asia/Dubai" },
  { name: "Tokyo", tz: "Asia/Tokyo" },
] as const;

function fmt(d: Date, tz: string) {
  return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: tz }).format(d);
}

export function Clocks({ className, cityClass, timeClass, initial }: { className?: string; cityClass?: string; timeClass?: string; initial: number }) {
  const [now, setNow] = useState(initial);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, []);
  const d = new Date(now);
  return (
    <ul className={className} aria-label="Local time in five cities">
      {CITIES.map((c) => (
        <li key={c.name}>
          <span className={cityClass}>{c.name}</span>
          <time className={timeClass} suppressHydrationWarning>
            {fmt(d, c.tz)}
          </time>
        </li>
      ))}
    </ul>
  );
}
