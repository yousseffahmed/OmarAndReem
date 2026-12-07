"use client";

import { weddingNames, wedding } from "@/config/wedding";
import { formatWeddingDate } from "@/lib/wedding-date";
import { useLanguage } from "@/i18n/language-provider";
import { AnimatedSection, ChapterEnding } from "./animation/animated-section";
import { GuestNotes } from "./guest-notes";
import { RsvpForm } from "./rsvp-form";
import { Flowers, Rule } from "./stationery";

export function Rsvp() {
  const { language, t } = useLanguage();
  const { rsvpDeadline, contactInformation } = wedding;
  return (
    <AnimatedSection chapter="guestbook" className="rsvp-section" labelledBy="rsvp-heading">
      <div className="section-content">
        {wedding.enabledSections.notes && <GuestNotes />}
        <div className="guestbook-heading">
          <h2 data-enter="heading" id="rsvp-heading" className="multiline-heading">{t.rsvpHeading}</h2>
          <Rule small />
          <p className="reading-copy" data-enter="copy" data-step="1">{rsvpDeadline
            ? `${t.rsvpBy} ${formatWeddingDate(language, rsvpDeadline, { dateStyle: "long" })}.`
            : t.rsvpPrompt}</p>
        </div>
        <div data-enter="form" data-step="1"><RsvpForm /></div>
        {contactInformation && <p className="reading-copy mt-5">{contactInformation[language]}</p>}
        <ChapterEnding>
          <Rule />
          <p className="script rsvp-signature">{weddingNames(language)}</p>
        </ChapterEnding>
      </div>
      <Flowers kind="lower-left" className="rsvp-flowers-left" />
      <Flowers kind="lower-right" className="rsvp-flowers-right" />
    </AnimatedSection>
  );
}
