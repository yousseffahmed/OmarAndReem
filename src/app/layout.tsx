import type { CSSProperties } from "react";
import { paperColor } from "@/config/stationery";
import type { Metadata, Viewport } from "next";
import "@fontsource-variable/cormorant-garamond/wght.css";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "@fontsource/great-vibes/latin-400.css";
import "./globals.css";
import "./invitation-motion.css";
import "./physical-envelope.css";
import { weddingNames, wedding } from "@/config/wedding";
import { direction } from "@/i18n/language";
import { LanguageProvider } from "@/i18n/language-provider";
import { messages } from "@/i18n/messages";
import { getRequestLanguage } from "@/i18n/server-language";
import { longWeddingDate, weddingTime } from "@/lib/wedding-date";
import { PwaRegistration } from "@/components/pwa-registration";

export async function generateMetadata(): Promise<Metadata> {
  const language = await getRequestLanguage();
  const t = messages[language];
  const names = weddingNames(language);
  const date = wedding.weddingDate;
  const description = date
    ? `${longWeddingDate(language, date)} · ${t.eventTime} ${weddingTime(language, date)} · ${wedding.venueName[language]}`
    : t.openDescription;

  return {
    title: `${names} · ${t.title}`,
    description,
    applicationName: names,
    manifest: "/manifest.webmanifest",
    icons: { icon: "/icons/invitation.svg", apple: "/icons/apple-touch-icon.png" },
    appleWebApp: { capable: true, title: names, statusBarStyle: "default" },
    openGraph: {
      title: `${names} · ${t.title}`,
      description,
      images: [{ url: "https://omar-reem-invitation.vercel.app/icons/share-card.webp", width: 1200, height: 630, alt: `${names} · ${t.title}` }],
    },
    robots: { index: false, follow: false },
  };
}

export const viewport: Viewport = {
  themeColor: paperColor,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const language = await getRequestLanguage();
  return (
    <html lang={language} dir={direction(language)} style={{ "--paper-color": paperColor } as CSSProperties}>
      <body>
        <LanguageProvider initialLanguage={language}>{children}</LanguageProvider>
        <PwaRegistration />
      </body>
    </html>
  );
}
