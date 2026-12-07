import type { Metadata, Viewport } from "next";
import "@fontsource-variable/cormorant-garamond/wght.css";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "@fontsource/great-vibes/latin-400.css";
import "./globals.css";
import { coupleNames, wedding } from "@/config/wedding";
import { PwaRegistration } from "@/components/pwa-registration";

export const metadata: Metadata = {
  title: `${coupleNames} · Wedding Invitation`,
  description: `A wedding invitation from ${coupleNames}.`,
  applicationName: coupleNames,
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icons/invitation.svg",
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    title: coupleNames,
    statusBarStyle: "default",
  },
  robots: wedding.previewMode ? { index: false, follow: false } : undefined,
};

export const viewport: Viewport = {
  themeColor: "#eae5d8",
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
        <PwaRegistration />
      </body>
    </html>
  );
}
