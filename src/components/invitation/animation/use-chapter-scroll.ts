"use client";

import { useEffect, type RefObject } from "react";

type Stop = { section: HTMLElement; top: number; height: number };
const waitingForIdle = 150;

export function scrollToChapter(section: Element | null | undefined) {
  if (!section) return;
  window.scrollTo({
    top: window.scrollY + section.getBoundingClientRect().top,
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
  });
}

function editing() {
  return document.activeElement?.matches(".rsvp-form :is(input, textarea, select)") ?? false;
}

export function useChapterScroll(
  frameRef: RefObject<HTMLDivElement | null>,
  paperRef: RefObject<HTMLElement | null>,
  enabled: boolean,
) {
  useEffect(() => {
    const frame = frameRef.current;
    const paper = paperRef.current;
    const ruler = frame?.querySelector<HTMLElement>(".chapter-ruler");
    if (!enabled || !frame || !paper || !ruler) return;

    const shell = frame;
    const chapters = Array.from(paper.querySelectorAll<HTMLElement>(":scope > [data-chapter]"));
    const markers = Array.from(frame.querySelectorAll<HTMLButtonElement>("[data-marker]"));
    let stops: Stop[] = [];
    let stableHeight = ruler.offsetHeight;
    let active = -1;
    let queued = 0;
    let idle = 0;
    let geometryFrame = 0;

    const keyboard = () => {
      const viewport = window.visualViewport;
      const shortened = editing() && viewport && stableHeight - viewport.height > 100;
      shell.toggleAttribute("data-keyboard", Boolean(shortened));
    };

    const renderPosition = () => {
      queued = 0;
      keyboard();
      if (shell.hasAttribute("data-language-transition") || editing()) return;
      const y = window.scrollY;
      const readingEdge = y + stableHeight * .4;
      const index = stops.findIndex(stop => readingEdge >= stop.top && readingEdge < stop.top + stop.height);
      const next = index < 0 ? Math.max(0, stops.length - 1) : index;
      const prior = stops[active];
      const band = Math.min(42, stableHeight * .06);
      if (prior && next !== active && readingEdge > prior.top - band && readingEdge < prior.top + prior.height + band) return;

      if (next !== active) {
        if (prior) prior.section.dataset.chapterState = next > active ? "passed" : "ahead";
        const chapter = stops[next]?.section;
        if (chapter) {
          chapter.dataset.chapterState = "current";
          shell.dataset.activeChapter = chapter.dataset.chapter;
          for (const marker of markers) {
            if (marker.dataset.marker === chapter.dataset.chapter) marker.setAttribute("aria-current", "step");
            else marker.removeAttribute("aria-current");
          }
        }
        active = next;
      }
      shell.toggleAttribute("data-cue-passed", y > 52);
    };

    const queuePosition = () => {
      if (!queued) queued = requestAnimationFrame(renderPosition);
    };

    const settle = () => {
      window.clearTimeout(idle);
      shell.removeAttribute("data-scrolling");
      if (!shell.hasAttribute("data-language-transition") && !editing()) queuePosition();
    };

    const scrolled = () => {
      shell.setAttribute("data-scrolling", "");
      queuePosition();
      window.clearTimeout(idle);
      idle = window.setTimeout(settle, waitingForIdle);
    };

    const measure = () => {
      geometryFrame = 0;
      stableHeight = ruler!.offsetHeight;
      const y = window.scrollY;
      stops = chapters.map(section => {
        const { top, height } = section.getBoundingClientRect();
        // A long form or a chapter enlarged by text zoom remains a free-reading region.
        const canSnap = section.dataset.chapter !== "guestbook" && height > 0 && height <= stableHeight + 2;
        section.toggleAttribute("data-chapter-stop", canSnap);
        return { section, top: top + y, height };
      });
      shell.setAttribute("data-deck-ready", "");
      keyboard();
      queuePosition();
    };

    const queueGeometry = () => {
      if (!geometryFrame) geometryFrame = requestAnimationFrame(measure);
    };
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(queueGeometry);
    observer?.observe(ruler);
    for (const chapter of chapters) observer?.observe(chapter);
    const adapted = new MutationObserver(queueGeometry);
    adapted.observe(shell, { attributes: true, attributeFilter: ["data-language-transition"] });
    measure();

    window.addEventListener("scroll", scrolled, { passive: true });
    window.addEventListener("scrollend", settle, { passive: true });
    window.addEventListener("resize", queueGeometry, { passive: true });
    window.addEventListener("pageshow", queueGeometry);
    document.addEventListener("focusin", keyboard);
    document.addEventListener("focusout", queuePosition);
    window.visualViewport?.addEventListener("resize", keyboard, { passive: true });
    return () => {
      observer?.disconnect();
      adapted.disconnect();
      cancelAnimationFrame(queued);
      cancelAnimationFrame(geometryFrame);
      window.clearTimeout(idle);
      window.removeEventListener("scroll", scrolled);
      window.removeEventListener("scrollend", settle);
      window.removeEventListener("resize", queueGeometry);
      window.removeEventListener("pageshow", queueGeometry);
      document.removeEventListener("focusin", keyboard);
      document.removeEventListener("focusout", queuePosition);
      window.visualViewport?.removeEventListener("resize", keyboard);
      shell.removeAttribute("data-deck-ready");
      shell.removeAttribute("data-keyboard");
      shell.removeAttribute("data-scrolling");
      shell.removeAttribute("data-active-chapter");
      for (const chapter of chapters) {
        chapter.removeAttribute("data-chapter-stop");
        delete chapter.dataset.chapterState;
      }
    };
  }, [enabled, frameRef, paperRef]);
}
