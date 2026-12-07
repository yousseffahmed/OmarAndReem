"use client";

import { useEffect, useState } from "react";

const labels = ["Days", "Hours", "Minutes", "Seconds"] as const;

export function Countdown({ date }: { date: string }) {
  const [seconds, setSeconds] = useState<number | null>(null);

  useEffect(() => {
    const end = new Date(date).getTime();
    const update = () => setSeconds(Math.max(0, Math.floor((end - Date.now()) / 1000)));
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, [date]);

  const amounts = seconds === null ? null : [
    Math.floor(seconds / 86400),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ];

  return (
    <div className="countdown">
      <p className="countdown-caption">{seconds === 0 ? "The day has arrived" : "Counting down to our day"}</p>
      <dl className="countdown-grid">
        {labels.map((label, index) => {
          const amount = amounts ? String(amounts[index]).padStart(2, "0") : "–";
          return <div className="countdown-unit" key={label}><dt>{label}</dt><dd>{amount}</dd></div>;
        })}
      </dl>
    </div>
  );
}
