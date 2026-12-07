import { Invitation } from "@/components/invitation/invitation";
import { Intro } from "@/components/invitation/intro";
import { SaveTheDate } from "@/components/invitation/save-the-date";
import { Schedule } from "@/components/invitation/schedule";
import { Venue } from "@/components/invitation/venue";
import { DressCode } from "@/components/invitation/dress-code";
import { GuestNotes } from "@/components/invitation/guest-notes";
import { Rsvp } from "@/components/invitation/rsvp";
import { wedding } from "@/config/wedding";

export default function Home() {
  const sections = wedding.enabledSections;

  return (
    <>
      <link rel="preload" as="image" href="/assets/backgrounds/anthurium-linen.webp" fetchPriority="high" />
      <link rel="preload" as="image" href="/assets/envelope/anthurium-embossed-paper.webp" />
      <link rel="preload" as="image" href="/assets/envelope/sage-ribbon.webp" />
      <Invitation>
        {sections.intro && <Intro />}
        {sections.date && <SaveTheDate />}
        {sections.schedule && <Schedule />}
        {sections.venue && <Venue />}
        {sections.dressCode && <DressCode />}
        {sections.notes && <GuestNotes />}
        {sections.rsvp && <Rsvp />}
      </Invitation>
    </>
  );
}
