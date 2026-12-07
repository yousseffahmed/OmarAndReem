import { weddingNames, wedding } from "@/config/wedding";
import { locales, type Language } from "@/i18n/language";
import { messages } from "@/i18n/messages";

export function formatWeddingDate(language: Language, date: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(locales[language], {
    ...options,
    calendar: "gregory",
    timeZone: wedding.weddingTimezone,
  }).format(new Date(date));
}

export function longWeddingDate(language: Language, date: string) {
  const parts = new Intl.DateTimeFormat(locales[language], {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
    calendar: "gregory", timeZone: wedding.weddingTimezone,
  }).formatToParts(new Date(date));
  const field = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value;
  const comma = language === "ar" ? "،" : ",";
  return `${field("weekday")}${comma} ${field("day")} ${field("month")} ${field("year")}`;
}

export function weddingTime(language: Language, date: string) {
  const formatter = new Intl.DateTimeFormat(locales[language], {
    hour: "numeric", minute: "2-digit", hour12: true, timeZone: wedding.weddingTimezone,
  });
  const parts = formatter.formatToParts(new Date(date));
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
  const hour = value("hour");
  const minute = value("minute");
  const isPm = Number(new Intl.DateTimeFormat("en-GB", {
    hour: "numeric", hourCycle: "h23", timeZone: wedding.weddingTimezone,
  }).format(new Date(date))) >= 12;

  if (language === "ar") {
    const time = minute === "٠٠" ? hour : `${hour}:${minute}`;
    return `${time} ${isPm ? "مساءً" : "صباحًا"}`;
  }

  return `${hour}:${minute} ${isPm ? "PM" : "AM"}`;
}

export function calendarUrl(language: Language) {
  const { weddingDate, weddingEndDate, venueName, country, mapsUrl } = wedding;
  if (!weddingDate) return null;

  const utc = (date: string) => new Date(date).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const query = new URLSearchParams({
    action: "TEMPLATE",
    text: `${weddingNames(language)} — ${messages[language].wedding}`,
    dates: `${utc(weddingDate)}/${utc(weddingEndDate ?? weddingDate)}`,
    location: [venueName[language], country[language]].join(language === "ar" ? "، " : ", "),
    details: mapsUrl,
    ctz: wedding.weddingTimezone,
    hl: language,
  });

  return `https://calendar.google.com/calendar/render?${query}`;
}
