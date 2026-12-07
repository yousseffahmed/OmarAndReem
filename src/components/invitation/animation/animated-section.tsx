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
    if (!section || entered || suspended || reduced || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setEntered(true);
      observer.disconnect();
    }, { rootMargin: timing.entryMargin, threshold: 0 });

    observer.observe(section);
    return () => observer.disconnect();
  }, [entered, suspended, reduced]);

  return { element, entry: entered ? "entered" : "waiting" } as const;
}

export function AnimatedSection({ className, labelledBy, chapter, children }: {
  className: string;
  labelledBy: string;
  chapter: "announcement" | "date" | "venue" | "guestbook";
  children: ReactNode;
}) {
  const { element, entry } = useChapterEntry<HTMLElement>();
  return (
    <section
      ref={element}
      className={`paper-section ${className}`}
      aria-labelledby={labelledBy}
      data-chapter={chapter}
      data-entry={entry}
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
