"use client";

import { weddingNames } from "@/config/wedding";
import { useLanguage } from "@/i18n/language-provider";
import { AnimatedSection } from "./animation/animated-section";
import { Flowers, Rule } from "./stationery";

export function Intro() {
  const { language, t } = useLanguage();
  return (
    <AnimatedSection className="intro" labelledBy="couple">
      <Flowers kind="upper-right" className="intro-flowers" />
      <Flowers kind="breath-arc" className="intro-sprigs" />
      <div className="section-content intro-lettering">
        <p className="paper-eyebrow" data-enter="copy" data-step="1">{t.families}</p>
        <h1 className="script couple-heading" id="couple" tabIndex={-1} data-enter="names">{weddingNames(language)}</h1>
        <p className="section-italic intro-announcement" data-enter="copy" data-step="2">{t.announcement}</p>
        <Rule />
        <p className="reading-copy" data-enter="copy" data-step="3">{t.welcomeMessage}</p>
      </div>
    </AnimatedSection>
  );
}
