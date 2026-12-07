"use client";

import { m, useReducedMotion } from "motion/react";
import { coupleNames, wedding } from "@/config/wedding";
import { formatWeddingDate } from "@/lib/wedding-date";
import { Rule, Sprig } from "./stationery";

export function Envelope({ opening, onOpen, onFinish }: {
  opening: boolean;
  onOpen: () => void;
  onFinish: () => void;
}) {
  const reducedMotion = useReducedMotion();
  const duration = reducedMotion ? 0.12 : 1.6;
  const delay = opening && !reducedMotion ? 0.2 : 0;
  const date = wedding.weddingDate
    ? formatWeddingDate(wedding.weddingDate, { day: "2-digit", month: "2-digit", year: "numeric" }).replaceAll("/", " · ")
    : "Date to be announced";

  return (
    <div className={`envelope-screen${opening ? " is-opening" : ""}`} aria-label="Wedding invitation envelope">
      <div className="cover-column">
        <m.div
          className="cover-backdrop"
          initial={false}
          animate={{ opacity: opening ? 0 : 1 }}
          transition={{ duration: reducedMotion ? 0.12 : 0.55, delay: opening && !reducedMotion ? 0.35 : 0 }}
        />
        {wedding.previewMode && <p className="cover-preview">Invitation preview</p>}
        <p className="cover-message">{wedding.coverMessage}</p>
        <m.div
          className="envelope"
          initial={false}
          animate={opening ? { y: reducedMotion ? 0 : "94svh", opacity: [1, 1, 0] } : { y: 0, opacity: 1 }}
          transition={{
            y: { duration, delay, ease: [0.55, 0.06, 0.7, 0.48] },
            opacity: { duration, delay, times: [0, 0.52, 1], ease: "easeIn" },
          }}
          onAnimationComplete={() => {
            if (opening) onFinish();
          }}
        >
          <div className="envelope-base" aria-hidden="true" />
          <div className="envelope-folds" aria-hidden="true" />
          <div className="envelope-flap" aria-hidden="true"><div /></div>
          <div className="envelope-lettering">
            <p className="script envelope-names">{coupleNames}</p>
            <Rule small />
            <p className="envelope-date">{date}</p>
          </div>
          <div className="envelope-ribbon" aria-hidden="true" />
          <button
            type="button"
            className="wax-seal"
            onClick={onOpen}
            aria-label="Open the wedding invitation"
            aria-disabled={opening}
            aria-describedby="open-instruction"
          >
            <span aria-hidden="true">{wedding.brideInitial}<i>&amp;</i>{wedding.groomInitial}</span>
            <Sprig />
          </button>
        </m.div>
        <div className="cover-instruction" id="open-instruction">
          <p>Tap the seal to open</p>
          <Rule small />
        </div>
      </div>
    </div>
  );
}
