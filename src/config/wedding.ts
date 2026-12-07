export type InvitationSection = "intro" | "date" | "schedule" | "venue" | "dressCode" | "notes" | "rsvp";
export type ScheduleIcon = "arrival" | "entrance" | "celebration" | "dinner";

type ScheduleEntry = {
  time: string;
  label: string;
  icon: ScheduleIcon;
};

type WeddingConfig = {
  brideName: string;
  groomName: string;
  brideInitial: string;
  groomInitial: string;
  previewMode: boolean;
  weddingDate: string | null;
  weddingEndDate: string | null;
  weddingTimezone: string;
  weddingTime: string | null;
  venueName: string | null;
  venueAddress: string | null;
  mapsUrl: string | null;
  rsvpDeadline: string | null;
  schedule: readonly ScheduleEntry[];
  dressCode: string | null;
  dressCodeColors: readonly { name: string; hex: string }[];
  dressCodeMessage: string | null;
  coverMessage: string;
  welcomeMessage: string;
  celebrationMessage: string;
  guestNotes: readonly string[];
  closingMessage: string;
  contactInformation: string | null;
  musicStoragePath: string | null;
  previewMusicUrl: string | null;
  musicEnabled: boolean;
  enabledSections: Record<InvitationSection, boolean>;
};

export const wedding: WeddingConfig = {
  brideName: "Reem",
  groomName: "Omar",
  brideInitial: "R",
  groomInitial: "O",

  // The dates, venue, schedule, dress code, and copy below are temporary.
  // Keep preview mode active until all guest-facing details are confirmed.
  previewMode: true,
  weddingDate: "2027-11-06T18:00:00+02:00",
  weddingEndDate: "2027-11-06T23:00:00+02:00",
  weddingTimezone: "Africa/Cairo",
  weddingTime: null, // Optional display override. Otherwise derived from weddingDate.
  venueName: "The Garden Pavilion",
  venueAddress: "New Cairo, Egypt",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=New%20Cairo%2C%20Egypt",
  rsvpDeadline: null,
  schedule: [
    { time: "6:00 PM", label: "Guest arrival", icon: "arrival" },
    { time: "6:30 PM", label: "Grand entrance", icon: "entrance" },
    { time: "7:00 PM", label: "Celebration & dancing", icon: "celebration" },
    { time: "8:00 PM", label: "Dinner", icon: "dinner" },
  ],
  dressCode: "Soft pastels",
  dressCodeColors: [
    { name: "Sage", hex: "#aab49c" },
    { name: "Blush", hex: "#d9b4b1" },
    { name: "Lavender", hex: "#c4b8cf" },
    { name: "Sky", hex: "#b8cbd4" },
    { name: "Peach", hex: "#e7cbb1" },
  ],
  dressCodeMessage: "We’d love to see you in soft pastel tones.",
  coverMessage: "With love,\nwe invite you to celebrate with us.",
  welcomeMessage: "With grateful hearts and the blessing of our families, we invite you to share in the joy of our wedding.",
  celebrationMessage: "We look forward to beginning this chapter surrounded by the people we love. It would mean so much to have you there.",
  guestNotes: [
    "We’re so glad to share this day with you.",
    "Please arrive in time to enjoy the ceremony with us.",
    "Kindly check the names on your invitation before replying.",
    "Your presence and good wishes are the loveliest gifts.",
  ],
  closingMessage: "Thank you for sharing in our joy.\nWith love,",
  contactInformation: null,

  musicStoragePath: null, // Example: "invitation/music/wedding.mp3".
  previewMusicUrl: "/assets/music/preview-piano.mp3",
  musicEnabled: true,
  enabledSections: {
    intro: true,
    date: true,
    schedule: true,
    venue: true,
    dressCode: true,
    notes: true,
    rsvp: true,
  },
};

export const coupleNames = `${wedding.brideName} & ${wedding.groomName}`;
