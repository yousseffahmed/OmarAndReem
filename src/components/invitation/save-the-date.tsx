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
    <AnimatedSection chapter="date" className="date-section" labelledBy="date-heading">
      <Flowers kind="upper-left" className="date-flowers" />
      <Flowers kind="breath-branch" className="date-edge-sprig" />
      <div className="section-content">
        <h2 className="script" data-enter="heading" id="date-heading">{t.saveDate}</h2>
        <Rule small />
        {weddingDate ? (
          <>
            <time data-enter="date" data-step="1" className="date-lockup" dateTime={weddingDate}>
              <span className="paper-eyebrow date-weekday">{formatWeddingDate(language, weddingDate, { weekday: "long" })}</span>
              <span className="date-imprint">
                <span className="date-number">{formatWeddingDate(language, weddingDate, { day: "numeric" })}</span>
                <span className="date-month-year">
                  <span className="date-month">{formatWeddingDate(language, weddingDate, { month: "long" })}</span>
                  <span className="date-year">{formatWeddingDate(language, weddingDate, { year: "numeric" })}</span>
                </span>
              </span>
            </time>
            <p data-enter="copy" data-step="2" className="event-time">{language === "ar" ? "يبدأ الحفل الساعة" : "The celebration starts at"} <bdi dir="ltr">{weddingTime("en", weddingDate)}</bdi></p>
            <Countdown date={weddingDate} />
            <details className="calendar-choice" onKeyDown={event => {
              if (event.key === "Escape" && event.currentTarget.open) {
                event.currentTarget.open = false;
                event.currentTarget.querySelector("summary")?.focus();
              }
            }}>
              <summary className="paper-link">
                <CalendarDays size={15} aria-hidden="true" /> <span>{t.addCalendar}</span>
              </summary>
              <div className="calendar-options">
                <a className="paper-link" href={`/calendar?lang=${language}`} download="omar-and-reem.ics">
                  <span>{t.calendarFile}{language === "ar" && <> <bdi lang="en">Apple</bdi></>}</span>
                </a>
                {calendar && <a className="paper-link" href={calendar} target="_blank" rel="noreferrer">
                  <span>{t.googleCalendar}{language === "ar" && <> <bdi lang="en">Google</bdi></>}</span>
                </a>}
              </div>
            </details>
          </>
        ) : <p className="reading-copy">{t.datePending}</p>}
      </div>
    </AnimatedSection>
  );
}
