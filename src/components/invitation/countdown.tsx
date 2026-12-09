"use client";

import { useLanguage } from "@/i18n/language-provider";
import { useEffect, useMemo, useRef, useState } from "react";

import { locales } from "@/i18n/language";

export function Countdown({ date }: { date: string }) {
  const { language, t } = useLanguage();
  const numbers = useMemo(() => new Intl.NumberFormat(locales[language], { minimumIntegerDigits: 2, useGrouping: false }), [language]);
  const [seconds, setSeconds] = useState<number | null>(null);
  const display = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const end = new Date(date).getTime();
    let visible = true;
    let interval: number | undefined;
    const update = () => {
      const remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setSeconds(remaining);
      if (remaining === 0) window.clearInterval(interval);
      return remaining;
    };
    const schedule = () => {
      window.clearInterval(interval);
      if (!visible || document.hidden) return;
      if (update() > 0) interval = window.setInterval(update, 1000);
    };
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    if (display.current) observer?.observe(display.current);
    document.addEventListener("visibilitychange", schedule);
    schedule();
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", schedule);
      window.clearInterval(interval);
    };
  }, [date]);

  const amounts = seconds === null ? null : [
    Math.floor(seconds / 86400),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ];

  return (
    <div className="countdown" ref={display}>
      <p className="countdown-caption" data-enter="copy" data-step="2">{seconds === 0 ? t.arrived : t.countdown}</p>
      <dl className="countdown-grid" aria-label={t.countdown}>
        {t.countdownUnits.map((label, index) => {
          const amount = amounts ? numbers.format(amounts[index]) : "–";
          return (
            <div className="countdown-unit" key={index}>
              <dt>{label}</dt>
              <dd><span key={amount} className="countdown-digit">{amount}</span></dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
