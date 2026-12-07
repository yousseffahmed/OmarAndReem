"use client";

import { Send } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { rsvpLimits, type RsvpReply } from "@/lib/rsvp";

type SubmitState = "ready" | "sending" | "preview" | "saved";

export function RsvpForm() {
  const [state, setState] = useState<SubmitState>("ready");
  const [error, setError] = useState("");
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
      setError("Please enter your full name and choose a reply.");
      return;
    }

    if (!pending.current || pending.current.name !== name ||
        pending.current.attending !== (attendance === "yes") || pending.current.message !== message) {
      pending.current = { requestId: crypto.randomUUID(), name, attending: attendance === "yes", message };
    }

    submitting.current = true;
    setState("sending");
    setError("");

    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pending.current),
        signal: AbortSignal.timeout(12000),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? "Your reply couldn’t be sent. Please try again.");
        setState("ready");
        return;
      }
      setState(result.preview ? "preview" : "saved");
    } catch {
      setError("Your reply couldn’t be sent. Check your connection and try again.");
      setState("ready");
    } finally {
      submitting.current = false;
    }
  }

  if (state === "preview" || state === "saved") {
    return (
      <p className="rsvp-confirmation" role="status" ref={confirmation} tabIndex={-1}>
        {state === "preview" ? "Preview reply complete. Sample replies aren’t saved." : "Your reply has been received. Thank you!"}
      </p>
    );
  }

  return (
    <form className="rsvp-form" onSubmit={submit} aria-busy={state === "sending"}>
      <fieldset disabled={state === "sending"}>
        <label className="rsvp-field" htmlFor="guest-name">Full name</label>
        <input id="guest-name" name="name" type="text" autoComplete="name" maxLength={rsvpLimits.name} required />
        <fieldset className="rsvp-choices">
          <legend className="sr-only">Attendance</legend>
          <label><input type="radio" name="attendance" value="yes" required /> Joyfully accept</label>
          <label><input type="radio" name="attendance" value="no" required /> Regretfully decline</label>
        </fieldset>
        <label className="rsvp-field" htmlFor="guest-note">A note for the couple <span className="font-normal">(optional)</span></label>
        <textarea id="guest-note" name="message" rows={3} maxLength={rsvpLimits.message} />
        {error && <p className="rsvp-feedback" role="alert">{error}</p>}
        <button type="submit" className="stationery-link stationery-link--filled">
          <Send size={16} aria-hidden="true" /> {state === "sending" ? "Sending reply…" : "Send reply"}
        </button>
      </fieldset>
    </form>
  );
}
