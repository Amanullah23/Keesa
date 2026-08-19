"use client";

import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faClock } from "@fortawesome/free-solid-svg-icons";

function formatKabulTime(date: Date) {
  const time = date.toLocaleTimeString("en-US", {
    timeZone: "Asia/Kabul",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  const dateStr = date.toLocaleDateString("en-US", {
    timeZone: "Asia/Kabul",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  return `${time} · ${dateStr} · Kabul`;
}

export default function LiveClock() {
  // Starts null and only fills in after mount — the server render and the
  // client's first paint can land in different seconds/minutes, so
  // rendering a live value during SSR risks a hydration mismatch warning.
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const interval = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(interval);
  }, []);

  if (!now) return null;

  return (
    <div className="hidden md:flex items-center gap-1.5 text-xs font-medium text-ink-500 dark:text-dark-textMuted bg-white dark:bg-dark-surface px-3 py-2.5 rounded-xl shadow-soft whitespace-nowrap">
      <FontAwesomeIcon icon={faClock} className="text-[10px] text-gold-500" />
      {formatKabulTime(now)}
    </div>
  );
}
