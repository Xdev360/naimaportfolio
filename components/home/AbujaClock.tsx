"use client";

import { useEffect, useState } from "react";

const fmt = new Intl.DateTimeFormat("en-US", {
  timeZone: "Africa/Lagos",
  hour: "numeric",
  minute: "2-digit",
});

/** Current time in Abuja (WAT), ticking every few seconds. Empty until mounted so SSR and the client agree. */
export default function AbujaClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 5000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <time dateTime={now?.toISOString()} className="inline-block min-w-[8ch] text-left tabular-nums">
      {now ? fmt.format(now) : " "}
    </time>
  );
}
