import { Invitation } from "@/components/invitation/invitation";
import { Intro } from "@/components/invitation/intro";
import { SaveTheDate } from "@/components/invitation/save-the-date";
import { Venue } from "@/components/invitation/venue";
import { DressCode } from "@/components/invitation/dress-code";
import { GuestNotes } from "@/components/invitation/guest-notes";
import { Rsvp } from "@/components/invitation/rsvp";
import { wedding } from "@/config/wedding";

export default function Home() {
  const sections = wedding.enabledSections;
  const localAudio = process.env.NODE_ENV === "development" ||
    (process.env.INVITATION_LOCAL_AUDIO === "1" && process.env.VERCEL !== "1");
  const musicSource = wedding.musicEnabled
    ? (localAudio ? wedding.localMusicUrl : wedding.musicStoragePath ? "/api/music" : null)
    : null;

  return (
    <>
      <link rel="preload" as="image" href="/assets/backgrounds/anthurium-linen.webp" fetchPriority="high" />
      <link rel="preload" as="image" href="/assets/envelope/anthurium-embossed-paper.webp" />
      <link rel="preload" as="image" href="/assets/envelope/olive-ribbon.webp" />
      <Invitation musicSource={musicSource}>
        {sections.intro && <Intro />}
        {sections.date && <SaveTheDate />}
        {sections.venue && <Venue />}
        {sections.dressCode && <DressCode />}
        {sections.notes && <GuestNotes />}
        {sections.rsvp && <Rsvp />}
      </Invitation>
    </>
  );
}
