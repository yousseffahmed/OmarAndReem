"use client";

import { useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { useLanguage } from "@/i18n/language-provider";
import { keepsake } from "@/i18n/keepsake";
import type { Letter } from "@/lib/keepers/letter-data";
import { EnvelopeArtwork, paperStyle } from "./envelope-artwork";
import { WrittenLetter } from "./written-letter";

type Phase = "opening" | "reading" | "turn-out" | "turn-in" | "closing";
type Frame = { phase: Phase; id: string; next?: string; direction?: number };
export type EnvelopeSelection = {
  letter: Letter;
  source: HTMLElement;
  bounds: DOMRect;
  scroll: number;
};

const ease = "cubic-bezier(.22,.72,.25,1)";
const arriving = [{ transform: "translateY(16px) scale(.92)", opacity: 0 }, { transform: "none", opacity: 1 }];
const leaving = [{ transform: "none", opacity: 1 }, { transform: "translateY(16px) scale(.92)", opacity: 0 }];
const folded = "rotateX(0deg)";
const unfolded = "rotateX(172deg)";
const pocket = "translateY(44%)";
const extracted = "translateY(-92%)";

function flip(from: DOMRect, to: DOMRect) {
  return `translate(${from.left - to.left}px,${from.top - to.top}px) scale(${from.width / to.width},${from.height / to.height})`;
}

function canLand(rect: DOMRect) {
  return rect.width >= 10 && rect.height >= 10 && rect.bottom > 0 && rect.top < window.innerHeight;
}

export function LetterReader({ selection, letters, markRead, onClose }: {
  selection: EnvelopeSelection;
  letters: Letter[];
  markRead: (id: string) => void;
  onClose: () => void;
}) {
  const { language } = useLanguage();
  const copy = keepsake[language];
  const letterHeading = useId();
  const [frame, setFrame] = useState<Frame>({ phase: "opening", id: selection.letter.id });
  const current = useRef(frame);
  const closingRequested = useRef(false);
  const dialog = useRef<HTMLDivElement>(null);
  const flight = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const paperScroll = useRef<HTMLDivElement>(null);
  const start = useRef<{ id: number; x: number; y: number } | null>(null);
  const index = letters.findIndex(letter => letter.id === frame.id);
  const letter = letters[index];

  function advance(next: Frame) {
    current.current = next;
    setFrame(next);
  }

  function close() {
    if (current.current.phase === "closing") return;
    if (current.current.phase !== "reading") {
      closingRequested.current = true;
      return;
    }
    advance({ ...current.current, phase: "closing" });
  }

  function turn(step: -1 | 1) {
    if (current.current.phase !== "reading") return;
    const active = letters.findIndex(item => item.id === current.current.id);
    const next = active < 0 ? undefined : letters[active + step];
    if (!next) return;
    advance({ phase: "turn-out", id: current.current.id, next: next.id, direction: step * (language === "ar" ? -1 : 1) });
  }

  const completed = useEffectEvent((finished: Frame) => {
    if (finished !== current.current) return;
    if (finished.phase === "closing") { onClose(); return; }
    if (finished.phase === "turn-out" && finished.next && letters.some(item => item.id === finished.next)) {
      if (paperScroll.current) paperScroll.current.scrollTop = 0;
      advance({ phase: "turn-in", id: finished.next, direction: finished.direction });
      return;
    }
    if (!letters.some(item => item.id === finished.id)) { onClose(); return; }
    markRead(finished.id);
    advance({ phase: closingRequested.current ? "closing" : "reading", id: finished.id });
  });

  const dismissMissing = useEffectEvent(() => onClose());
  useEffect(() => {
    if (!letter) dismissMissing();
  }, [letter]);

  useLayoutEffect(() => {
    dialog.current?.focus({ preventScroll: true });
  }, []);

  useLayoutEffect(() => {
    if (frame.phase === "reading") return;
    const carrier = flight.current;
    const reader = panel.current;
    if (!carrier || !reader) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const effects: Animation[] = [];
    let stopped = false;
    function part(element: Element | null, keys: Keyframe[], duration: number, delay = 0, easing = ease) {
      if (!element) return;
      effects.push(element.animate(keys, { duration, delay, easing, fill: "both" }));
    }

    if (reduce) {
      const out = frame.phase === "closing" || frame.phase === "turn-out";
      part(frame.phase.startsWith("turn") ? paperScroll.current : reader, [{ opacity: out ? 1 : 0 }, { opacity: out ? 0 : 1 }], 105);
    } else if (frame.phase === "opening" || frame.phase === "closing") {
      const bounds = carrier.getBoundingClientRect();
      const flap = carrier.querySelector(".envelope-hinge");
      const seal = carrier.querySelector(".keepsake-seal");
      const slip = carrier.querySelector(".envelope-extract");
      const address = carrier.querySelector(".envelope-address");
      const source = frame.phase === "opening" ? selection.bounds : selection.source.getBoundingClientRect();
      const land = selection.source.isConnected && canLand(source);
      if (frame.phase === "opening") {
        part(carrier, [
          { transform: land ? flip(source, bounds) : "translateY(18px) scale(.9)", opacity: land ? 1 : 0, offset: 0, easing: ease },
          { transform: "none", opacity: 1, offset: .29 },
          { transform: "none", opacity: 1, offset: .79, easing: ease },
          { transform: "translateY(23px) scale(.94)", opacity: 0, offset: 1 },
        ], 1220, 0, "linear");
        part(address, [{ opacity: 1 }, { opacity: 0 }], 130, 365);
        part(seal, [{ transform: "none", opacity: 1 }, { transform: "translate(12px,-14px) rotate(-14deg)", opacity: 0 }], 180, 335);
        part(flap, [
          { transform: folded, zIndex: 4 },
          { transform: "rotateX(91deg)", zIndex: 4, offset: .58 },
          { transform: unfolded, zIndex: 1 },
        ], 270, 475);
        part(slip, [{ transform: pocket }, { transform: extracted }], 355, 630);
        part(reader, arriving, 290, 915);
      } else {
        part(reader, leaving, 245);
        part(carrier, [
          { opacity: 0, transform: "translateY(20px) scale(.94)", offset: 0 },
          { opacity: 1, transform: "none", offset: .28 },
          { opacity: 1, transform: "none", offset: .71, easing: ease },
          { opacity: land ? 1 : 0, transform: land ? flip(source, bounds) : "translateY(18px) scale(.9)", offset: 1 },
        ], 890, 0, "linear");
        part(slip, [{ transform: extracted }, { transform: pocket }], 325, 45);
        part(flap, [
          { transform: unfolded, zIndex: 1 },
          { transform: "rotateX(91deg)", zIndex: 1, offset: .42 },
          { transform: folded, zIndex: 4 },
        ], 265, 345);
        part(address, [{ opacity: 0 }, { opacity: 1 }], 130, 500);
        part(seal, [{ transform: "translate(10px,-10px) rotate(-10deg)", opacity: 0 }, { transform: "none", opacity: 1 }], 180, 462);
      }
    } else {
      const direction = frame.direction ?? 1;
      const position = `translateX(${direction * (frame.phase === "turn-out" ? -36 : 36)}px) rotate(${direction * (frame.phase === "turn-out" ? -2 : 2)}deg)`;
      part(paperScroll.current, frame.phase === "turn-out"
        ? [{ transform: "none", opacity: 1 }, { transform: position, opacity: 0 }]
        : [{ transform: position, opacity: 0 }, { transform: "none", opacity: 1 }], frame.phase === "turn-out" ? 180 : 230);
    }

    void Promise.allSettled(effects.map(effect => effect.finished)).then(() => {
      if (!stopped) completed(frame);
    });
    return () => {
      stopped = true;
      for (const effect of effects) effect.cancel();
    };
  }, [frame, selection]);

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Escape") { event.preventDefault(); close(); return; }
    if (!dialog.current?.contains(event.target as Node)) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      turn(event.key === (language === "ar" ? "ArrowLeft" : "ArrowRight") ? 1 : -1);
    }
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKey(event);
    document.addEventListener("keydown", listener);
    return () => document.removeEventListener("keydown", listener);
  }, []);

  function finishSwipe(event: PointerEvent<HTMLDivElement>) {
    const initial = start.current;
    start.current = null;
    if (!initial || initial.id !== event.pointerId) return;
    const dx = event.clientX - initial.x;
    const dy = event.clientY - initial.y;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.35) return;
    turn((dx < 0) === (language !== "ar") ? 1 : -1);
  }

  if (!letter) return null;
  const reading = frame.phase === "reading";
  return (
    <div className="keepsake-overlay" data-phase={frame.phase} role="dialog" aria-labelledby={letterHeading}
      ref={dialog} tabIndex={-1}>
      <button className="keepsake-reader-backdrop" aria-label={copy.close} tabIndex={-1} onClick={close} />
      <div className="keepsake-flight-stage" aria-hidden="true">
        <div ref={flight} className="keepsake-envelope keepsake-flight" data-paper={paperStyle(selection.letter.id)}>
          <EnvelopeArtwork letter={selection.letter} from={copy.envelopeFrom} flight />
        </div>
      </div>
      <div className="keepsake-reader-panel" ref={panel}>
        <div className="keepsake-paper-scroll" ref={paperScroll}
          onPointerDown={event => {
            if (event.pointerType !== "mouse") start.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
          }}
          onPointerCancel={() => { start.current = null; }}
          onPointerUp={finishSwipe}>
          <WrittenLetter letter={letter} headingId={letterHeading} />
        </div>
        <div className="keepsake-reader-nav">
          <button type="button" className="keepsake-link" aria-disabled={!reading || index <= 0} onClick={() => turn(-1)}>{copy.previous}</button>
          <button type="button" className="keepsake-link" onClick={close}>{copy.close}</button>
          <button type="button" className="keepsake-link" aria-disabled={!reading || index >= letters.length - 1} onClick={() => turn(1)}>{copy.next}</button>
        </div>
      </div>
    </div>
  );
}
