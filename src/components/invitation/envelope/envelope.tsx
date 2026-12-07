"use client";

import { weddingNames, wedding } from "@/config/wedding";
import { formatWeddingDate, longWeddingDate } from "@/lib/wedding-date";
import { useLanguage } from "@/i18n/language-provider";
import { RibbonWind } from "../animation/ribbon-wind";
import { Rule, Sprig } from "../stationery";
import { EnvelopeFlap } from "./envelope-flap";
import { InvitationCard } from "./invitation-card";
import { useEnvelopeOpening } from "./use-envelope-opening";

export function Envelope({ opening, covered, onOpen, onFinish }: {
  opening: boolean;
  covered: boolean;
  onOpen: () => void;
  onFinish: () => void;
}) {
  const { language, t } = useLanguage();
  const { screen, clock } = useEnvelopeOpening(opening, onFinish);
  const names = weddingNames(language);
  const shortDate = wedding.weddingDate
    ? formatWeddingDate(language, wedding.weddingDate, { day: "2-digit", month: "2-digit", year: "numeric" }).replaceAll("\u200f", "").replaceAll("/", " · ")
    : t.datePending;
  const fullDate = wedding.weddingDate ? longWeddingDate(language, wedding.weddingDate) : t.datePending;

  return (
    <div ref={screen} className={`envelope-screen${opening ? " is-opening" : ""}`} aria-label={t.envelope}>
      <div className="cover-column">
        <div className="cover-backdrop" data-envelope-layer="backdrop" />
        <div className="envelope-handoff-paper" data-envelope-layer="handoff" aria-hidden="true" />
        <p className="cover-message">{t.coverMessage}</p>
        <div className="envelope" data-envelope-layer="shell">
          <div className="envelope-back" data-envelope-layer="back" aria-hidden="true">
            <div className="envelope-base" />
            <div className="envelope-lining" data-envelope-layer="lining" />
          </div>
          <InvitationCard names={names} date={fullDate} families={t.families} />
          <div className="envelope-pocket" data-envelope-layer="pocket" aria-hidden="true">
            <div className="envelope-pocket-paper" />
            <div className="envelope-folds" />
          </div>
          <EnvelopeFlap names={names} date={shortDate} />
          <RibbonWind paused={covered} clock={clock} />
          <button
            type="button"
            className="wax-seal"
            data-envelope-layer="seal"
            onClick={onOpen}
            aria-label={t.openInvitation}
            aria-disabled={opening}
            aria-describedby="open-instruction"
          >
            <span dir="ltr" aria-hidden="true">{wedding.groomInitial}<i>&amp;</i>{wedding.brideInitial}</span>
            <Sprig />
          </button>
        </div>
        <div className="cover-instruction" id="open-instruction">
          <p>{t.tapSeal}</p>
          <Rule small />
        </div>
      </div>
    </div>
  );
}
