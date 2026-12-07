"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { animation } from "@/config/animations";
import type { Language } from "@/i18n/language";
import { useLanguage } from "@/i18n/language-provider";

export type DoorStage = "closing" | "covered" | "opening";

type ScrollAnchor = {
  section: HTMLElement | undefined;
  fraction: number;
  y: number;
  atRest: boolean;
};

const timing = animation.language;
const wait = (milliseconds: number) => new Promise<void>((resolve) => window.setTimeout(resolve, milliseconds));

function captureAnchor(): ScrollAnchor {
  const y = window.scrollY;
  const guide = (window.visualViewport?.height ?? window.innerHeight) * timing.viewportAnchor;
  const section = y > 1 ? Array.from(document.querySelectorAll<HTMLElement>("main > section"))
    .find((chapter) => {
      const rect = chapter.getBoundingClientRect();
      return rect.top <= guide && rect.bottom > guide;
    }) : undefined;

  const rect = section?.getBoundingClientRect();
  return { section, fraction: rect ? (guide - rect.top) / rect.height : 0, y, atRest: Boolean(rect && Math.abs(rect.top) <= 8) };
}

function restoreAnchor({ section, fraction, y, atRest }: ScrollAnchor) {
  const rect = section?.getBoundingClientRect();
  const top = rect
    ? window.scrollY + rect.top + (atRest ? 0 : fraction * rect.height -
      (window.visualViewport?.height ?? window.innerHeight) * timing.viewportAnchor)
    : y;
  window.scrollTo({ top: Math.max(0, top), behavior: "instant" });
}

type Transition = { stage: DoorStage; target: Language; reduced: boolean };

export function useLanguageTransition() {
  const { language, setLanguage } = useLanguage();
  const reducedMotion = useReducedMotion();
  const [transition, setTransition] = useState<Transition | null>(null);
  const active = useRef<Transition | null>(null);
  const anchor = useRef<ScrollAnchor | null>(null);
  const fonts = useRef<Promise<unknown> | null>(null);

  const update = useCallback((next: Transition | null) => {
    active.current = next;
    setTransition(next);
  }, []);

  function begin() {
    if (active.current) return;
    const target = language === "en" ? "ar" : "en";
    anchor.current = captureAnchor();
    fonts.current = document.fonts?.load(timing.loadingFonts[target], target === "ar" ? "عمر وريم" : "Omar & Reem").catch(() => undefined) ?? null;
    update({ stage: "closing", target, reduced: Boolean(reducedMotion) });
  }

  // A stale event or a fallback timer from the previous stage must not advance the new stage.
  const completeStage = useCallback((stage: DoorStage) => {
    const current = active.current;
    if (!current || current.stage !== stage) return;
    if (stage === "closing") {
      update({ ...current, stage: "covered" });
      setLanguage(current.target);
    }
    if (stage === "opening") {
      anchor.current = null;
      fonts.current = null;
      update(null);
    }
  }, [setLanguage, update]);

  useEffect(() => {
    if (!transition) return;
    const { stage, target, reduced } = transition;

    if (stage === "covered") {
      if (language !== target) return;
      let cancelled = false;
      let frame = 0;
      void Promise.all([
        wait(reduced ? 35 : timing.hold),
        fonts.current ? Promise.race([fonts.current, wait(timing.fontWait)]) : undefined,
      ]).then(() => {
        if (cancelled) return;
        frame = requestAnimationFrame(() => {
          if (anchor.current) restoreAnchor(anchor.current);
          update({ ...transition, stage: "opening" });
        });
      });
      return () => {
        cancelled = true;
        cancelAnimationFrame(frame);
      };
    }

    // CSS animationend normally drives the transition. This also recovers if an
    // engine stops dispatching animation events while the tab is in the background.
    const duration = reduced ? timing.reducedFade : timing[stage === "closing" ? "close" : "open"];
    const fallback = window.setTimeout(() => completeStage(stage), duration + 130);
    return () => window.clearTimeout(fallback);
  }, [transition, language, completeStage, update]);

  return { transition, begin, completeStage };
}
