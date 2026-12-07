"use client";

import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { animation } from "@/config/animations";

export const ChapterSuspended = createContext(false);

const timing = animation.chapter;
const style = {
  "--chapter-duration": `${timing.duration}ms`,
  "--chapter-stagger": `${timing.stagger}ms`,
  "--chapter-depth": `${timing.depth}px`,
  "--chapter-depth-negative": `${-timing.depth}px`,
} as CSSProperties;

function useChapterEntry<Element extends HTMLElement>() {
  const element = useRef<Element>(null);
  const [entered, setEntered] = useState(false);
  const suspended = useContext(ChapterSuspended);
  const reduced = useReducedMotion();

  useEffect(() => {
    const section = element.current;
    if (!section || entered || suspended || reduced) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setEntered(true);
      observer.disconnect();
    }, { rootMargin: timing.entryMargin });

    observer.observe(section);
    return () => observer.disconnect();
  }, [entered, suspended, reduced]);

  return { element, entry: entered ? "entered" : "waiting" } as const;
}

export function AnimatedSection({ className, labelledBy, children }: {
  className: string;
  labelledBy: string;
  children: ReactNode;
}) {
  const { element, entry } = useChapterEntry<HTMLElement>();
  const [snap, setSnap] = useState(false);
  useEffect(() => {
    const chapter = element.current;
    if (!chapter || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      setSnap(chapter.offsetHeight > 0 && chapter.offsetHeight <= window.innerHeight + 1);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(chapter);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [element]);
  return (
    <section
      ref={element}
      className={`paper-section ${className}`}
      aria-labelledby={labelledBy}
      data-entry={entry}
      data-snap={snap}
      style={style}
    >
      {children}
    </section>
  );
}

export function ChapterEnding({ children }: { children: ReactNode }) {
  const { element, entry } = useChapterEntry<HTMLDivElement>();
  return <div ref={element} className="rsvp-closing" data-ending={entry}>{children}</div>;
}
