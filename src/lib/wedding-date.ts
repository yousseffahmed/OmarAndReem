import { coupleNames, wedding } from "@/config/wedding";

export function formatWeddingDate(date: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-GB", {
    ...options,
    timeZone: wedding.weddingTimezone,
  }).format(new Date(date));
}

export function calendarUrl() {
  const { weddingDate, weddingEndDate, venueName, venueAddress, previewMode } = wedding;
  if (!weddingDate || !weddingEndDate) return null;

  const utc = (date: string) => new Date(date).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const query = new URLSearchParams({
    action: "TEMPLATE",
    text: `${previewMode ? "[Sample] " : ""}${coupleNames} — Wedding`,
    dates: `${utc(weddingDate)}/${utc(weddingEndDate)}`,
    location: [venueName, venueAddress].filter(Boolean).join(", "),
  });

  return `https://calendar.google.com/calendar/render?${query}`;
}
