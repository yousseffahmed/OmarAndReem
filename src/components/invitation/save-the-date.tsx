import { CalendarDays } from "lucide-react";
import { wedding } from "@/config/wedding";
import { calendarUrl, formatWeddingDate } from "@/lib/wedding-date";
import { Countdown } from "./countdown";
import { Reveal } from "./reveal";
import { Flowers, Rule } from "./stationery";

export function SaveTheDate() {
  const { weddingDate, weddingTime } = wedding;
  const calendar = calendarUrl();

  return (
    <section className="paper-section date-section" aria-labelledby="date-heading">
      <Flowers kind="upper-left" className="date-flowers" />
      <Reveal className="section-content">
        <h2 id="date-heading">Save the date</h2>
        <Rule small />
        {weddingDate ? (
          <>
            <time className="date-lockup" dateTime={weddingDate}>
              <span className="date-number">{formatWeddingDate(weddingDate, { day: "numeric" })}</span>
              <span className="date-month">{formatWeddingDate(weddingDate, { month: "long" })}</span>
              <span className="date-year">{formatWeddingDate(weddingDate, { year: "numeric" })}</span>
            </time>
            <p className="event-time">At {weddingTime ?? formatWeddingDate(weddingDate, {
              hour: "numeric", minute: "2-digit", hour12: true,
            }).toUpperCase()}</p>
            <Rule />
            <Countdown date={weddingDate} />
            {calendar && <a className="stationery-link" href={calendar} target="_blank" rel="noreferrer">
              <CalendarDays size={17} aria-hidden="true" /> Add to calendar
            </a>}
          </>
        ) : <p className="reading-copy">Wedding date to be announced.</p>}
      </Reveal>
    </section>
  );
}
