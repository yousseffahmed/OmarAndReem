"use client";

import type { CSSProperties } from "react";
import { wedding } from "@/config/wedding";
import { useLanguage } from "@/i18n/language-provider";
import { AnimatedSection } from "./animation/animated-section";
import { Flowers, Rule } from "./stationery";

export function DressCode() {
  const { t } = useLanguage();
  return (
    <AnimatedSection className="dress-section" labelledBy="dress-heading">
      <Flowers kind="lower-right" className="dress-flowers" />
      <Flowers kind="breath-arc" className="dress-edge-sprig" />
      <div className="section-content">
        <h2 data-enter="heading" id="dress-heading">{t.dressHeading}</h2>
        <Rule small />
        <h3 data-enter="copy" data-step="1">{t.dressCode}</h3>
        {!!wedding.dressCodeColors.length && (
          <>
            <p data-enter="copy" data-step="1" className="palette-label">{wedding.dressCodeColors.map(({ name }) => t.colours[name]).join(" · ")}</p>
            <ul className="swatches" aria-label={t.palette}>
              {wedding.dressCodeColors.map(({ name, hex }, index) => (
                <li
                  key={name}
                  className="swatch"
                  data-enter="swatch" data-step={Math.min(index + 2, 4)}
                  style={{ "--swatch": hex } as CSSProperties}
                ><span className="sr-only">{t.colours[name]}</span></li>
              ))}
            </ul>
          </>
        )}
        <Rule small /><p data-enter="copy" data-step="4" className="reading-copy">{t.dressMessage}</p>
      </div>
    </AnimatedSection>
  );
}
