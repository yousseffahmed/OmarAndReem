"use client";

import { Send } from "lucide-react";
import { useLanguage } from "@/i18n/language-provider";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { rsvpLimits, type RsvpReply } from "@/lib/rsvp";

import type { ReplyError } from "@/i18n/messages";

type SubmitState = "ready" | "sending" | "preview" | "saved";

export function RsvpForm() {
  const { language, t } = useLanguage();
  const [state, setState] = useState<SubmitState>("ready");
  const [error, setError] = useState<ReplyError | null>(null);
  const [locked, setLocked] = useState<RsvpReply | null>(null);
  const pending = useRef<RsvpReply | null>(null);
  const submitting = useRef(false);
  const confirmation = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (state === "preview" || state === "saved") confirmation.current?.focus();
  }, [state]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get("name") ?? "").trim();
    const attendance = fields.get("attendance");
    const message = String(fields.get("message") ?? "").trim();

    if (!name || !attendance) {
      setError("invalid");
      return;
    }

    if (!pending.current || pending.current.name !== name ||
        pending.current.attending !== (attendance === "yes") || pending.current.message !== message) {
      pending.current = { requestId: crypto.randomUUID(), name, attending: attendance === "yes", message, language };
    }

    submitting.current = true;
    setState("sending");
    setError(null);

    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pending.current),
        signal: AbortSignal.timeout(22000),
      });
      const result = await response.json();
      if (!response.ok) {
        if (result.code === "syncPending") setLocked(pending.current);
        setError(Object.hasOwn(t.errors, result.code) ? result.code : "network");
        setState("ready");
        return;
      }
      setState(result.preview ? "preview" : "saved");
    } catch {
      setError("network");
      setState("ready");
    } finally {
      submitting.current = false;
    }
  }

  if (state === "preview" || state === "saved") {
    return (
      <p className="rsvp-confirmation" role="status" ref={confirmation} tabIndex={-1}>
        {state === "preview" ? t.preview : t.saved}
      </p>
    );
  }

  return (
    <form className="rsvp-form" onSubmit={submit} noValidate aria-busy={state === "sending"}>
      <fieldset disabled={state === "sending"}>
        <label className="rsvp-field" htmlFor="guest-name">{t.fullName}</label>
        <input id="guest-name" name="name" type="text" dir="auto" autoComplete="name" maxLength={rsvpLimits.name} readOnly={!!locked} required />
        <fieldset className="rsvp-choices">
          <legend className="rsvp-field">{t.attendance}</legend>
          <label><input type="radio" name="attendance" value="yes" disabled={locked?.attending === false} required /> {t.accept}</label>
          <label><input type="radio" name="attendance" value="no" disabled={locked?.attending === true} required /> {t.decline}</label>
        </fieldset>
        <label className="rsvp-field" htmlFor="guest-note">{t.note} <span className="font-normal">{t.optional}</span></label>
        <textarea id="guest-note" name="message" dir="auto" rows={3} maxLength={rsvpLimits.message} placeholder={t.notePlaceholder} readOnly={!!locked} />
        {error && <p className="rsvp-feedback" role="alert">{t.errors[error]}</p>}
        <button type="submit" className="stationery-link stationery-link--filled">
          <Send size={16} aria-hidden="true" /> {state === "sending" ? t.sending : locked ? t.retry : t.send}
        </button>
      </fieldset>
    </form>
  );
}
