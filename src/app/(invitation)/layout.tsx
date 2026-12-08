import type { ReactNode } from "react";
import { Invitation } from "@/components/invitation/invitation";
import { Intro } from "@/components/invitation/intro";
import { SaveTheDate } from "@/components/invitation/save-the-date";
import { Venue } from "@/components/invitation/venue";
import { Rsvp } from "@/components/invitation/rsvp";
import { wedding } from "@/config/wedding";

export default function InvitationLayout({ children }: { children: ReactNode }) {
  const sections = wedding.enabledSections;
  const localAudio = process.env.NODE_ENV === "development" ||
    (process.env.INVITATION_LOCAL_AUDIO === "1" && process.env.VERCEL !== "1");
  const musicSource = wedding.musicEnabled
    ? (localAudio ? wedding.localMusicUrl : wedding.musicStoragePath ? "/api/music" : null)
    : null;

  return (
    <Invitation musicSource={musicSource} routeContent={children}>
      {sections.intro && <Intro />}
      {sections.date && <SaveTheDate />}
      {sections.venue && <Venue />}
      {sections.rsvp && <Rsvp />}
    </Invitation>
  );
}
