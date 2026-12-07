"use client";

import { CalendarDays } from "lucide-react";
import { wedding } from "@/config/wedding";
import { calendarUrl, formatWeddingDate, weddingTime } from "@/lib/wedding-date";
import { Countdown } from "./countdown";
import { useLanguage } from "@/i18n/language-provider";
import { AnimatedSection } from "./animation/animated-section";
import { Flowers, Rule } from "./stationery";

export function SaveTheDate() {
  const { language, t } = useLanguage();
  const { weddingDate } = wedding;
  const calendar = calendarUrl(language);

  return (
    <AnimatedSection className="date-section" labelledBy="date-heading">
      <Flowers kind="upper-left" className="date-flowers" />
      <Flowers kind="breath-branch" className="date-edge-sprig" />
      <div className="section-content">
        <h2 data-enter="heading" id="date-heading">{t.saveDate}</h2>
        <Rule small />
        {weddingDate ? (
          <>
            <time data-enter="date" data-step="1" className="date-lockup" dateTime={weddingDate}>
              <span className="date-number">{formatWeddingDate(language, weddingDate, { day: "numeric" })}</span>
              <span className="date-month">{formatWeddingDate(language, weddingDate, { month: "long" })}</span>
              <span className="date-year">{formatWeddingDate(language, weddingDate, { year: "numeric" })}</span>
            </time>
            <p data-enter="copy" data-step="2" className="event-time">{t.eventTime} {weddingTime(language, weddingDate)}</p>
            <Rule />
            <Countdown date={weddingDate} />
            {calendar && <a data-enter="copy" data-step="4" className="stationery-link" href={calendar} target="_blank" rel="noreferrer">
              <CalendarDays size={17} aria-hidden="true" /> {t.addCalendar}
            </a>}
          </>
        ) : <p className="reading-copy">{t.datePending}</p>}
      </div>
    </AnimatedSection>
  );
}
