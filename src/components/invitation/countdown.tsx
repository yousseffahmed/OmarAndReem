"use client";

import { useLanguage } from "@/i18n/language-provider";
import { useEffect, useState } from "react";

import { locales } from "@/i18n/language";

export function Countdown({ date }: { date: string }) {
  const { language, t } = useLanguage();
  const numbers = new Intl.NumberFormat(locales[language], { minimumIntegerDigits: 2, useGrouping: false });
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
      <p className="countdown-caption" data-enter="copy" data-step="2">{seconds === 0 ? t.arrived : t.countdown}</p>
      <dl className="countdown-grid">
        {t.countdownUnits.map((label, index) => {
          const amount = amounts ? numbers.format(amounts[index]) : "–";
          return <div className="countdown-unit" data-enter="tile" data-step={Math.min(index + 2, 4)} key={index}><dt>{label}</dt><dd>{amount}</dd></div>;
        })}
      </dl>
    </div>
  );
}
