"use client";

import { useLanguage } from "@/i18n/language-provider";
import { Flowers, Sprig } from "./stationery";

export function GuestNotes() {
  const { t } = useLanguage();
  return (
    <aside className="guest-letter" aria-labelledby="notes-heading" data-enter="copy">
      <Flowers kind="breath-arc" className="guest-letter-flower" />
      <Sprig className="guest-letter-sprig" />
      <h3 className="script" id="notes-heading">{t.notesHeading}</h3>
      {t.guestNotes.map(note => <p key={note}>{note}</p>)}
      <p className="guest-letter-signature">{t.noteSignature}</p>
    </aside>
  );
}
