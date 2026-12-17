"use client";

import { useEffect, useState } from "react";

/*
 * A zone name that gains the time there once the page is running. The server
 * cannot know the reader's "now", so the first frame is the zone alone:
 * complete as it stands, with no placeholder digits.
 */
export function ZoneClock({ tz, zone, className }: { tz: string; zone: string; className?: string }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 15_000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);
  return (
    <>
      {zone}
      {now && (
        <>
          {" · "}
          <time className={className} dateTime={now.toISOString()}>
            {new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" }).format(now)}
          </time>
        </>
      )}
    </>
  );
}

/* The time in a zone, shown once the page is running; nothing before. */
export function Clock({ tz, className }: { tz: string; className?: string }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 15_000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);
  if (!now) return null;
  const time = new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" }).format(now);
  const zone = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "short" }).formatToParts(now).find((p) => p.type === "timeZoneName")?.value;
  return (
    <time className={className} dateTime={now.toISOString()}>
      {time}
      {zone ? ` ${zone}` : ""}
    </time>
  );
}
