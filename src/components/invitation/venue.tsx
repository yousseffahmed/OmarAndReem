"use client";

import Image from "next/image";
import { ArrowUpRight, MapPin } from "lucide-react";
import { wedding } from "@/config/wedding";
import { useLanguage } from "@/i18n/language-provider";
import { AnimatedSection } from "./animation/animated-section";
import { Flowers } from "./stationery";
import "./venue.css";

export function Venue() {
  const { language, t } = useLanguage();

  return (
    <AnimatedSection chapter="venue" className="venue-section" labelledBy="venue-heading">
      <div className="venue-copy">
        <Flowers kind="breath-branch" className="venue-margin-sprig" />
        <h2 className="script" data-enter="heading" id="venue-heading">
          {t.venueHeadingLead} <span>{t.venueHeadingEnd}</span>
        </h2>
        <div className="venue-address" data-enter="copy" data-step="1">
          <h3>{wedding.venueShortName[language]}</h3>
          <p>{wedding.venueArea[language]}{language === "ar" ? "، " : " · "}{wedding.country[language]}</p>
          <a className="venue-directions" href={wedding.mapsUrl} target="_blank" rel="noreferrer">
            <MapPin size={15} strokeWidth={1.4} aria-hidden="true" />
            <span>{t.map}</span>
            <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
          </a>
        </div>
      </div>
      <figure className="venue-landscape">
        <Image
          className="venue-architecture"
          src="/assets/venue/maqam-courtyard.webp"
          alt={t.venueArt}
          width={1280}
          height={1024}
          unoptimized
        />
        <Image
          className="venue-foreground"
          src="/assets/venue/anthurium-garden.webp"
          alt=""
          width={720}
          height={540}
          unoptimized
        />
      </figure>
    </AnimatedSection>
  );
}
