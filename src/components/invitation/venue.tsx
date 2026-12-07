"use client";

import { MapPin } from "lucide-react";
import { wedding } from "@/config/wedding";
import { useLanguage } from "@/i18n/language-provider";
import { AnimatedSection } from "./animation/animated-section";
import { Flowers, Rule } from "./stationery";

export function Venue() {
  const { language, t } = useLanguage();
  return (
    <AnimatedSection className="venue-section" labelledBy="venue-heading">
      <Flowers kind="cascade" className="venue-flowers" />
      <Flowers kind="breath-arc" className="venue-edge-sprig" />
      <div className="section-content">
        <h2 data-enter="heading" id="venue-heading">{t.venueHeading}</h2>
        <Rule small />
        <div data-enter="arch" data-step="1" className="venue-arch">
          <div className="venue-mark" aria-hidden="true">
            <MapPin size={116} strokeWidth={0.7} />
            <Flowers kind="breath-arc" className="venue-pin-sprigs" />
          </div>
          <h3>{wedding.venueName[language] || t.venuePending}</h3>
          <p>{wedding.country[language]}</p>
          {wedding.mapsUrl && <a data-enter="copy" data-step="3" href={wedding.mapsUrl} target="_blank" rel="noreferrer" className="stationery-link stationery-link--filled">
            <MapPin size={17} aria-hidden="true" /> {t.map}
          </a>}
        </div>
        <Rule small />
        <p data-enter="copy" data-step="3" className="section-italic">{t.venueWelcome}</p>
      </div>
    </AnimatedSection>
  );
}
