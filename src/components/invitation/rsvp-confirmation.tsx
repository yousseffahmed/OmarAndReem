"use client";

import Image from "next/image";
import { createContext, type RefObject } from "react";
import { weddingNames } from "@/config/wedding";
import { useLanguage } from "@/i18n/language-provider";
import type { RsvpReceipt } from "@/lib/rsvp";
import { Flowers, Rule } from "./stationery";
import "./rsvp-confirmation.css";

export const RsvpConfirmation = createContext<(receipt: RsvpReceipt, restore?: boolean) => void>(() => {});

export function ThankYouCard({ receipt, heading, onBack }: {
  receipt: RsvpReceipt;
  heading: RefObject<HTMLHeadingElement | null>;
  onBack: () => void;
}) {
  const { language, t } = useLanguage();
  const message = receipt.attending ? t.attendedCard : t.declinedCard;

  return (
    <main className="thank-you-page" aria-labelledby="thank-you-heading">
      <article className="thank-you-paper">
        <Flowers kind="upper-right" className="thank-you-flowers-top" />
        <Flowers kind="lower-left" className="thank-you-flowers-bottom" />
        <div className="thank-you-content">
          <p className="thank-you-eyebrow">{t.gratitude}</p>
          <h1 id="thank-you-heading" ref={heading} tabIndex={-1} data-long-name={receipt.name.length > 46 || undefined}>
            <span>{t.thankYou}</span>
            <bdi dir="auto">{receipt.name}!</bdi>
          </h1>
          <Rule small />
          <div className="thank-you-message">
            {message.sentences.map(sentence => <p key={sentence}>{sentence}</p>)}
            {receipt.hasMessage && <p className="thank-you-note">{t.noteReceived}</p>}
          </div>
          <div className="thank-you-signoff">
            <p>{t.loveSignOff}</p>
            <p className="script thank-you-signature">{weddingNames(language)}</p>
          </div>
          <Image className="thank-you-monogram" src="/icons/or-monogram.svg" alt="" width={31} height={31} />
          <p className="thank-you-status" role="status">{message.status}</p>
          <button type="button" className="thank-you-return" onClick={onBack}>{t.backToInvitation}</button>
        </div>
      </article>
    </main>
  );
}
