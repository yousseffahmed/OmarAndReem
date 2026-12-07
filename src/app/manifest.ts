import type { MetadataRoute } from "next";
import { coupleNames } from "@/config/wedding";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: `${coupleNames} · Wedding Invitation`,
    short_name: coupleNames,
    description: "Open your wedding invitation.",
    lang: "en",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#eae5d8",
    theme_color: "#eae5d8",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
