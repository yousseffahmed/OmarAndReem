"use client";

import { useLanguage } from "@/i18n/language-provider";
import { AnimatedSection } from "./animation/animated-section";
import { Flowers, Rule } from "./stationery";

export function GuestNotes() {
  const { t } = useLanguage();
  return (
    <AnimatedSection className="notes-section" labelledBy="notes-heading">
      <Flowers kind="breath-branch" className="notes-sprigs" />
      <Flowers kind="lower-right" className="notes-edge-flowers" />
      <div className="section-content">
        <h2 data-enter="heading" id="notes-heading" className="multiline-heading">{t.notesHeading}</h2>
        <Rule />
        <ul className="guest-notes">
          {t.guestNotes.map((note, index) => <li key={index} data-enter="copy" data-step={Math.min(index + 1, 4)}><p>{note}</p></li>)}
        </ul>
      </div>
    </AnimatedSection>
  );
}
