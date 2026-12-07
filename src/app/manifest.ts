import { paperColor } from "@/config/stationery";
import type { MetadataRoute } from "next";
import { weddingNames } from "@/config/wedding";

import { getRequestLanguage } from "@/i18n/server-language";
import { messages } from "@/i18n/messages";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const language = await getRequestLanguage();
  const names = weddingNames(language);
  const t = messages[language];
  return {
    id: "/",
    name: `${names} · ${t.title}`,
    short_name: names,
    description: t.openDescription,
    lang: language,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: paperColor,
    theme_color: paperColor,
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
