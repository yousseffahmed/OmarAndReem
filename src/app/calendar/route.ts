import { wedding, weddingNames } from "@/config/wedding";
import { readLanguage } from "@/i18n/language";
import { messages } from "@/i18n/messages";

function escapeText(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([,;])/g, "\\$1");
}

function foldLine(line: string) {
  let output = "";
  let bytes = 0;
  for (const character of line) {
    const width = Buffer.byteLength(character);
    if (bytes + width > 75) {
      output += "\r\n ";
      bytes = 1;
    }
    output += character;
    bytes += width;
  }
  return output;
}

const utc = (date: string) => new Date(date).toISOString().replace(/[-:]|\.\d{3}/g, "");

export function GET(request: Request) {
  const { mapsUrl, venueName, country, weddingDate, weddingEndDate, weddingTimezone } = wedding;
  if (!weddingDate) return new Response(null, { status: 404 });
  const language = readLanguage(new URL(request.url).searchParams.get("lang") ?? undefined);
  const summary = language === "en" ? "Omar & Reem's Wedding" : `${messages[language].wedding} ${weddingNames(language)}`;
  const location = [venueName[language], country[language]].join(language === "ar" ? "، " : ", ");
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Omar and Reem//Invitation//EN", "CALSCALE:GREGORIAN",
    `X-WR-TIMEZONE:${weddingTimezone}`, "BEGIN:VEVENT",
    "UID:omar-and-reem-20270122@omar-reem-invitation.vercel.app",
    `DTSTAMP:${utc(new Date().toISOString())}`, `DTSTART:${utc(weddingDate)}`,
    ...(weddingEndDate ? [`DTEND:${utc(weddingEndDate)}`] : []),
    `SUMMARY:${escapeText(summary)}`,
    `LOCATION:${escapeText(location)}`,
    `URL:${mapsUrl}`, "END:VEVENT", "END:VCALENDAR",
  ];
  return new Response(lines.map(foldLine).join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="omar-and-reem.ics"',
    },
  });
}
