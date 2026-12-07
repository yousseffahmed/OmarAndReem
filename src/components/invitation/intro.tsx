"use client";

import { weddingNames, wedding } from "@/config/wedding";
import { longWeddingDate } from "@/lib/wedding-date";
import { useLanguage } from "@/i18n/language-provider";
import { AnimatedSection } from "./animation/animated-section";
import { Flowers, Rule } from "./stationery";

export function Intro() {
  const { language, t } = useLanguage();
  return (
    <AnimatedSection className="intro" labelledBy="couple">
      <Flowers kind="upper-right" className="intro-flowers" />
      <Flowers kind="breath-arc" className="intro-sprigs" />
      <div className="section-content">
        <div data-enter="copy" data-step="2">
          <p className="section-italic">{t.families}</p>
          <p className="reading-copy mt-6">{t.welcomeMessage}</p>
        </div>
        <div>
          <h1 className="script couple-heading" id="couple" tabIndex={-1} data-enter="names">{weddingNames(language)}</h1>
          <div data-enter="copy" data-step="3">
            <Rule />
            <p className="section-italic">{t.announcement}</p>
            <p className="reading-copy mt-7">{t.celebrationMessage}</p>
            {wedding.weddingDate && <>
              <Rule />
              <p className="intro-date">{longWeddingDate(language, wedding.weddingDate)}</p>
            </>}
          </div>
        </div>
      </div>
    </AnimatedSection>
  );
}
