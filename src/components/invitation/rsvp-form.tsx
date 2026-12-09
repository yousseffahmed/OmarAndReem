"use client";

import Link from "next/link";
import { Heart, Mail, Sprout } from "lucide-react";
import { useLanguage } from "@/i18n/language-provider";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { rsvpLimits, type RsvpReply, type RsvpStatus } from "@/lib/rsvp";
import { keepsake } from "@/i18n/keepsake";
import { rsvpTestingChanged } from "../keepsake/testing-events";
import type { ReplyError } from "@/i18n/messages";

type FormStatus = RsvpStatus | { state: "checking" | "unavailable" | "preview" };
type ApiResponse = Partial<RsvpStatus> & {
  code?: string;
  preview?: boolean;
  alreadySubmitted?: boolean;
  binding?: string;
  testBinding?: string;
  test?: boolean;
};

export function RsvpForm() {
  const { language, t } = useLanguage();
  const [status, setStatus] = useState<FormStatus>({ state: "checking" });
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const attempt = useRef<RsvpReply | null>(null);
  const invitation = useRef<string | null | undefined>(undefined);
  const binding = useRef<string | undefined>(undefined);
  const busy = useRef(false);
  const receiptHeading = useRef<HTMLHeadingElement>(null);
  const revealReceipt = useRef(false);

  useLayoutEffect(() => {
    if (status.state !== "recorded" || !revealReceipt.current) return;
    revealReceipt.current = false;
    const heading = receiptHeading.current;
    if (!heading?.getClientRects().length) return;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({
      block: "nearest",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }, [status.state]);
  const testBinding = useRef<string | undefined>(undefined);
  const [testing, setTesting] = useState(false);

  const checkStatus = useCallback(async (signal?: AbortSignal) => {
    if (invitation.current === undefined) {
      const url = new URL(location.href);
      const fragment = new URLSearchParams(url.hash.slice(1));
      invitation.current = fragment.get("invite") ?? url.searchParams.get("invite");
      if (invitation.current !== null) {
        url.searchParams.delete("invite");
        if (fragment.has("invite")) url.hash = "";
        history.replaceState(history.state, "", url);
      }
    }

    const token = invitation.current;
    try {
      const response = await fetch("/api/rsvp", {
        method: token === null ? "GET" : "PUT",
        headers: token !== null ? { "Content-Type": "application/json" }
          : binding.current ? { "X-RSVP-Session": binding.current } : undefined,
        body: token === null ? undefined : JSON.stringify({ token }),
        cache: "no-store",
        signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(12000)]) : AbortSignal.timeout(12000),
      });
      const result: ApiResponse = await response.json();
      if (signal?.aborted) return;
      if (!response.ok || !result.state) {
        setError(result.code ?? "unavailable");
        setStatus({ state: "unavailable" });
        return;
      }
      invitation.current = null;
      binding.current = result.binding;
      testBinding.current = result.testBinding;
      setTesting(Boolean(result.testBinding));
      setError(null);
      if (result.state === "recorded" && result.receipt) {
        setStatus({ state: "recorded", receipt: result.receipt });
      } else {
        setStatus({ state: result.state === "pending" ? "pending" : "available" });
      }
    } catch {
      if (signal?.aborted) return;
      setError("network");
      setStatus({ state: "unavailable" });
    }
  }, []);

  useEffect(() => {
    let controller = new AbortController();
    void checkStatus(controller.signal);
    const checkAgain = () => {
      controller.abort();
      controller = new AbortController();
      setStatus({ state: "checking" });
      void checkStatus(controller.signal);
    };
    const resume = (event: PageTransitionEvent) => {
      if (event.persisted && !busy.current) checkAgain();
    };
    const switchTesting = () => {
      if (busy.current) return;
      binding.current = undefined;
      testBinding.current = undefined;
      attempt.current = null;
      checkAgain();
    };
    window.addEventListener("pageshow", resume);
    window.addEventListener(rsvpTestingChanged, switchTesting);
    return () => {
      controller.abort();
      window.removeEventListener("pageshow", resume);
      window.removeEventListener(rsvpTestingChanged, switchTesting);
    };
  }, [checkStatus]);

  async function send(payload: RsvpReply | { retry: true }) {
    if (busy.current) return;
    busy.current = true;
    setSending(true);
    setError(null);
    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(testBinding.current ? { "X-RSVP-Test-Session": testBinding.current }
            : binding.current ? { "X-RSVP-Session": binding.current } : {}),
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(22000),
      });
      const result: ApiResponse = await response.json();
      if (!response.ok) {
        setError(result.code ?? "unavailable");
        if (result.code === "sessionRequired" || result.code === "invalidInvitation") setStatus({ state: "unavailable" });
        return;
      }
      if (result.state === "recorded" && result.receipt) {
        revealReceipt.current = true;
        setStatus({ state: "recorded", receipt: result.receipt });
      } else if (result.state === "pending" || result.state === "available") {
        setStatus({ state: result.state });
      } else if (result.preview) {
        setStatus({ state: "preview" });
      }
    } catch {
      setError("network");
    } finally {
      busy.current = false;
      setSending(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status.state !== "available" || busy.current) return;
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get("name") ?? "").trim();
    const attendance = fields.get("attendance");
    const message = String(fields.get("message") ?? "");

    if (!name || !attendance) {
      setError("invalid");
      return;
    }

    if (!attempt.current || attempt.current.name !== name ||
        attempt.current.attending !== (attendance === "yes") || attempt.current.message !== message) {
      attempt.current = { requestId: crypto.randomUUID(), name, attending: attendance === "yes", message, language };
    }
    void send(attempt.current);
  }

  const feedback = error && <p className="rsvp-feedback" role="alert">
    {error === "testingUnavailable" ? keepsake[language].testerInactive
      : Object.hasOwn(t.errors, error) ? t.errors[error as ReplyError] : t.errors.network}
  </p>;

  if (status.state === "recorded") {
    const receipt = status.receipt;
    return (
      <div className="rsvp-receipt">
        <h3 ref={receiptHeading} tabIndex={-1}>
          {t.thankYou} <bdi>{receipt.name}</bdi>{language === "en" ? "!" : ""}
        </h3>
        <p>{receipt.attending ? t.attendingThanks : t.decliningThanks}</p>
        {testing && <button type="button" className="rsvp-retry" onClick={() => {
          attempt.current = null;
          setStatus({ state: "available" });
        }}>{t.testAgain}</button>}
      </div>
    );
  }

  return (
    <>
      {(status.state === "checking" || status.state === "preview") &&
        <p className="rsvp-confirmation" role="status">{status.state === "checking" ? t.rsvpChecking : t.preview}</p>}
      {(status.state === "pending" || status.state === "unavailable") && (
        <div className="rsvp-received">
          {status.state === "pending" && <p role="status">{t.rsvpPending}</p>}
          {feedback}
          <button type="button" className="rsvp-retry" disabled={sending} onClick={() => {
            if (status.state === "pending") void send({ retry: true });
            else { setStatus({ state: "checking" }); void checkStatus(); }
          }}>{sending ? t.sending : t.retry}</button>
        </div>
      )}
      <form className="rsvp-form" hidden={status.state !== "available"} onSubmit={submit} noValidate aria-busy={sending}>
        {testing && <p className="rsvp-testing-note" role="status">
          {keepsake[language].testerBanner} · <Link href="/rsvp-testing" prefetch={false}>{keepsake[language].tester}</Link>
        </p>}
        <fieldset disabled={sending}>
          <label className="rsvp-field" htmlFor="guest-name">{t.fullName}</label>
          <input id="guest-name" name="name" type="text" dir="auto" autoComplete="name" maxLength={rsvpLimits.name} required />
          <fieldset className="rsvp-choices">
            <legend className="rsvp-field">{t.attendance}</legend>
            <div className="guestbook-options">
              {[{ value: "yes", title: t.accept, line: t.acceptDetail, Icon: Heart },
                { value: "no", title: t.decline, line: t.declineDetail, Icon: Sprout }].map(({ value, title, line, Icon }) => (
                <label className="guestbook-option" key={value}>
                  <input type="radio" name="attendance" value={value} required />
                  <Icon className="guestbook-option-icon" size={17} strokeWidth={1.3} aria-hidden="true" />
                  <span className="guestbook-option-title">{title}</span>
                  <span className="guestbook-option-detail">{line}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="rsvp-field" htmlFor="guest-note">{t.note} <span className="font-normal">{t.optional}</span></label>
          <textarea id="guest-note" name="message" dir="auto" rows={3} maxLength={rsvpLimits.message} placeholder={t.notePlaceholder} />
          {feedback}
          <button type="submit" className="guestbook-send">
            <Mail className="rsvp-send-icon" size={18} aria-hidden="true" /> {sending ? t.sending : t.send}
          </button>
        </fieldset>
      </form>
    </>
  );
}
