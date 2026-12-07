import type { Language } from "@/i18n/language";

export type InvitationSection = "intro" | "date" | "venue" | "dressCode" | "notes" | "rsvp";

type Localized = Record<Language, string>;

type WeddingConfig = {
  brideName: Localized;
  groomName: Localized;
  brideInitial: string;
  groomInitial: string;
  previewMode: boolean;
  weddingDate: string | null;
  weddingEndDate: string | null;
  weddingTimezone: string;
  venueName: Localized;
  country: Localized;
  mapsUrl: string;
  rsvpDeadline: string | null;
  dressCodeColors: readonly { name: "sage" | "blush" | "lavender" | "sky" | "peach"; hex: string }[];
  contactInformation: Localized | null;
  musicStoragePath: string | null;
  localMusicUrl: string;
  musicVolume: number;
  musicFadeMs: number;
  musicEnabled: boolean;
  enabledSections: Record<InvitationSection, boolean>;
};

export const wedding: WeddingConfig = {
  brideName: { en: "Reem", ar: "ريم" },
  groomName: { en: "Omar", ar: "عمر" },
  brideInitial: "R",
  groomInitial: "O",

  // The event details are confirmed. Preview mode controls RSVP storage.
  previewMode: true,
  weddingDate: "2027-01-22T16:00:00+02:00",
  weddingEndDate: null,
  weddingTimezone: "Africa/Cairo",
  venueName: { en: "Maqam, Orabi Obour", ar: "مقام، عرابي، العبور" },
  country: { en: "Egypt", ar: "مصر" },
  mapsUrl: "https://maps.google.com/maps?client=safari&fvr=1&pvq=Cg0vZy8xMXczNmY3OXI5&vet=10CAAQoqAOahcKEwiwrOfWscGYAxUAAAAAHQAAAAAQFg..i&cs=0&um=1&ie=UTF-8&fb=1&gl=eg&sa=X&ftid=0x14581b006410344d:0x9b8c7262226bf9a4",
  rsvpDeadline: null,
  dressCodeColors: [
    { name: "sage", hex: "#aab49c" },
    { name: "blush", hex: "#d9b4b1" },
    { name: "lavender", hex: "#c4b8cf" },
    { name: "sky", hex: "#b8cbd4" },
    { name: "peach", hex: "#e7cbb1" },
  ],
  contactInformation: null,
  musicStoragePath: "invitation/music/addash-kan-fi-nass-piano-solo.mp3",
  localMusicUrl: "/audio/addash-kan-fi-nass-piano-solo.mp3",
  musicVolume: 0.7,
  musicFadeMs: 1400,
  musicEnabled: true,
  enabledSections: {
    intro: true,
    date: true,
    venue: true,
    dressCode: true,
    notes: true,
    rsvp: true,
  },
};

export function weddingNames(language: Language) {
  const joiner = language === "ar" ? " و" : " & ";
  return `${wedding.groomName[language]}${joiner}${wedding.brideName[language]}`;
}
