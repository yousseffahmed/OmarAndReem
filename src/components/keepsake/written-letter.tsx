"use client";

import { Heart } from "lucide-react";
import { wedding } from "@/config/wedding";
import { useLanguage } from "@/i18n/language-provider";
import { keepsake } from "@/i18n/keepsake";
import type { Letter } from "@/lib/keepers/letter-data";
import { Sprig } from "@/components/invitation/stationery";
import { paperStyle } from "./envelope-artwork";

export function WrittenLetter({ letter, headingId }: { letter: Letter; headingId?: string }) {
  const { language } = useLanguage();
  const date = letter.sentAt ? new Intl.DateTimeFormat(language, {
    dateStyle: "long", timeZone: wedding.weddingTimezone, numberingSystem: language === "ar" ? "arab" : "latn",
  }).format(new Date(letter.sentAt)) : null;
  return (
    <article className="keepsake-letter-sheet" data-paper={paperStyle(letter.id)}>
      <Sprig className="keepsake-letter-sprig" />
      <p className="keepsake-eyebrow">{keepsake[language].envelopeFrom}</p>
      <h3 id={headingId} dir="auto">{letter.from}</h3>
      <p className="keepsake-handwriting" dir="auto">{letter.message}</p>
      <div className="keepsake-letter-footer">
        <Heart aria-hidden="true" size={14} />
        {date && <time dateTime={letter.sentAt ?? undefined}>{date}</time>}
      </div>
    </article>
  );
}
