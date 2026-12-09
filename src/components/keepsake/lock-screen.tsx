"use client";

import Image from "next/image";
import { Heart, LockKeyhole } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLanguage } from "@/i18n/language-provider";
import { keepsake } from "@/i18n/keepsake";
import { normalizePin } from "@/lib/keepers/pin";
import { Flowers, Rule } from "@/components/invitation/stationery";

export type LockNotice = "incorrect" | "expired" | "unavailable" | "accessRequired" | null;

export function LockScreen({ checking, opening, busy, notice, cooldown, onUnlock, onBack, onRetryLock }: {
  checking: boolean;
  opening: boolean;
  busy: boolean;
  notice: LockNotice;
  cooldown: number;
  onUnlock: (pin: string) => Promise<boolean>;
  onBack: () => void;
  onRetryLock?: () => void;
}) {
  const { language, t } = useLanguage();
  const copy = keepsake[language];
  const [pin, setPin] = useState("");
  const [selection, setSelection] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [now, setNow] = useState(0);
  const field = useRef<HTMLInputElement>(null);
  const tail = useRef<HTMLDivElement>(null);
  const stable = useRef<HTMLSpanElement>(null);
  const blocked = now < cooldown;

  useEffect(() => {
    if (!cooldown) return;
    const update = () => setNow(Date.now());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  useEffect(() => {
    const viewport = window.visualViewport;
    const input = field.current;
    const reserve = tail.current;
    const ruler = stable.current;
    if (!viewport || !input || !reserve || !ruler) return;
    let base = 0;
    let width = viewport.width;
    const measure = () => {
      if (Math.abs(width - viewport.width) > 80) {
        base = 0;
        width = viewport.width;
      }
      const gap = Math.max(ruler.offsetHeight, base) - viewport.height;
      const keyboard = gap > 115 && viewport.scale < 1.02;
      reserve.style.setProperty("--keyboard-tail", keyboard ? `${Math.round(gap)}px` : "0px");
      if (!keyboard && document.activeElement !== input) base = 0;
    };
    const focus = () => { base = viewport.height; width = viewport.width; measure(); };
    input.addEventListener("focus", focus);
    viewport.addEventListener("resize", measure, { passive: true });
    return () => {
      input.removeEventListener("focus", focus);
      viewport.removeEventListener("resize", measure);
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pin.length !== 6 || busy || opening || blocked || checking || notice === "accessRequired" || onRetryLock) return;
    const accepted = await onUnlock(pin);
    setPin("");
    setSelection(0);
    if (!accepted) setAttempt(value => value + 1);
    else field.current?.blur();
  }

  const note = blocked
    ? copy.cooldown(new Intl.NumberFormat(language, { numberingSystem: language === "ar" ? "arab" : "latn" }).format(Math.ceil((cooldown - now) / 60000)))
    : notice === "incorrect" ? copy.incorrect
      : notice === "accessRequired" ? copy.accessRequired
      : notice === "expired" ? copy.expired
        : notice === "unavailable" ? copy.unavailable : "";

  return (
    <>
    <section className="keepsake-lock" data-unlocking={opening || undefined} aria-labelledby="keepsake-lock-heading">
      <Flowers kind="upper-right" className="keepsake-flowers-top" />
      <Flowers kind="lower-left" className="keepsake-flowers-bottom" />
      <div className="keepsake-lock-content">
        <p className="keepsake-eyebrow">{copy.secretIntro}</p>
        <h1 className="script" id="keepsake-lock-heading">{copy.secret}</h1>
        <div className="keepsake-lock-medallion" key={attempt} data-shake={attempt > 0 || undefined} aria-hidden="true">
          <Image className="keepsake-shackle" src="/assets/keepsake/lock-shackle.webp" width={520} height={245} priority alt="" />
          <span className="keepsake-lock-pivot" />
          <Image className="keepsake-lock-body" src="/assets/keepsake/lock-body.webp" width={520} height={337} priority alt="" />
          <span className="keepsake-keyhole-light" />
          <Heart className="keepsake-lock-heart" size={20} fill="currentColor" />
        </div>
        <p className="keepsake-lock-copy">{copy.secretBody}</p>
        <Rule small />
        <form className="keepsake-pin-form" onSubmit={submit} aria-busy={busy || checking || opening}>
          <p className="keepsake-pin-hint" id="keepsake-hint">{copy.hint}</p>
          <label className="keepsake-pin" dir="ltr">
            <span className="sr-only">{copy.pin}</span>
            <input
              ref={field}
              type="password"
              inputMode="numeric"
              autoComplete="off"
              spellCheck={false}
              aria-describedby="keepsake-hint keepsake-error"
              className="keepsake-pin-input"
              value={pin}
              onChange={event => {
                const { value, selectionStart } = event.currentTarget;
                setPin(normalizePin(value).replace(/\D/g, "").slice(0, 6));
                setSelection(Math.min(selectionStart ?? 0, 5));
              }}
              onSelect={event => setSelection(Math.min(event.currentTarget.selectionStart ?? 0, 5))}
            />
            <span className="keepsake-pin-slots" aria-hidden="true">
              {Array.from({ length: 6 }, (_, index) => (
                <span key={index} data-caret={selection === index || undefined} data-filled={Boolean(pin[index]) || undefined} />
              ))}
            </span>
          </label>
          <div className="keepsake-lock-feedback" id="keepsake-error" role="status">{note}</div>
          {onRetryLock ? <button type="button" className="keepsake-button" onClick={onRetryLock}>{copy.lock}</button>
            : <button className="keepsake-button" type="submit" disabled={pin.length !== 6 || blocked || checking || busy || opening || notice === "accessRequired"}>
              <LockKeyhole aria-hidden="true" size={15} />
              {busy || opening || checking ? copy.checking : copy.unlock}
            </button>}
        </form>
        <button className="keepsake-link keepsake-back" type="button" onClick={onBack}>{t.backToInvitation}</button>
      </div>
    </section>
    <span className="keepsake-viewport-ruler" ref={stable} aria-hidden="true" />
    <div className="keepsake-keyboard-tail" ref={tail} aria-hidden="true" />
    </>
  );
}
