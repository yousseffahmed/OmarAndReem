"use client";

import { useCallback, useContext, useEffect, useRef, useState, type MouseEvent } from "react";
import { usePathname } from "next/navigation";
import { KeepsakeNavigation } from "./keepsake-navigation";
import { weddingNames } from "@/config/wedding";
import { useLanguage } from "@/i18n/language-provider";
import { AnimatedSection } from "./animation/animated-section";
import { Flowers, Rule } from "./stationery";

export function Intro() {
  const { language, t } = useLanguage();
  const path = usePathname();
  const { visit } = useContext(KeepsakeNavigation);
  const taps = useRef({ start: 0, count: 0 });
  const timer = useRef<number | undefined>(undefined);
  const [glow, setGlow] = useState(false);
  const reset = useCallback(() => {
    taps.current = { start: 0, count: 0 };
    window.clearTimeout(timer.current);
    timer.current = undefined;
  }, []);

  useEffect(() => reset, [path, language, reset]);

  function discover(event: MouseEvent<HTMLSpanElement>) {
    if (event.detail === 0 || timer.current !== undefined) return;
    const now = performance.now();
    if (taps.current.count === 0 || now - taps.current.start > 5000) taps.current = { start: now, count: 0 };
    if (++taps.current.count !== 5) return;
    setGlow(true);
    timer.current = window.setTimeout(() => {
      reset();
      setGlow(false);
      visit();
    }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 30 : 420);
  }
  return (
    <AnimatedSection chapter="announcement" className="intro" labelledBy="couple">
      <Flowers kind="upper-right" className="intro-flowers" />
      <Flowers kind="breath-arc" className="intro-sprigs" />
      <div className="section-content intro-lettering">
        <p className="paper-eyebrow" data-enter="copy" data-step="1">{t.families}</p>
        <h1 className="script couple-heading" id="couple" tabIndex={-1} data-enter="names">
          <span className="couple-name-ink" data-discovered={glow || undefined} onClick={discover}>
            {weddingNames(language)}
          </span>
        </h1>
        <p className="section-italic intro-announcement" data-enter="copy" data-step="2">{t.announcement}</p>
        <Rule />
        <p className="reading-copy" data-enter="copy" data-step="3">{t.welcomeMessage}</p>
      </div>
      <button type="button" className="chapter-cue" onClick={() => {
        const next = document.querySelector<HTMLElement>('[data-chapter="date"]');
        if (next) window.scrollTo({
          top: window.scrollY + next.getBoundingClientRect().top,
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        });
      }}>
        <span>{t.discoverMore}</span>
        <svg width="24" height="16" viewBox="0 0 24 16" fill="none" aria-hidden="true">
          <path d="m5 3 7 5 7-5m-9 10 2 1.5 2-1.5" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" />
        </svg>
      </button>
    </AnimatedSection>
  );
}
