"use client";

import { useRouter } from "next/navigation";
import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLanguage } from "@/i18n/language-provider";
import { keepsake } from "@/i18n/keepsake";
import type { Letter } from "@/lib/keepers/letter-data";
import { KeepsakeNavigation } from "@/components/invitation/keepsake-navigation";
import { LettersBook } from "./letters-book";
import { LockScreen, type LockNotice } from "./lock-screen";
import "./keepsake.css";
import "./lock-motion.css";

const lockIntent = "omar-reem-keepsake-lock-pending";

function pendingIntent(value?: boolean) {
  try {
    if (value === true) sessionStorage.setItem(lockIntent, "1");
    else if (value === false) sessionStorage.removeItem(lockIntent);
    return sessionStorage.getItem(lockIntent) === "1";
  } catch {
    return false;
  }
}

export function MemoryBook({ preview = false }: { preview?: boolean }) {
  const { language } = useLanguage();
  const copy = keepsake[language];
  const router = useRouter();
  const { returnToInvitation } = useContext(KeepsakeNavigation);
  const privatePage = useRef<HTMLDivElement>(null);
  const concealed = useRef(false);
  const work = useRef<AbortController | null>(null);
  const channel = useRef<BroadcastChannel>(null);
  const curtain = useRef<HTMLDivElement>(null);
  const revealFinished = useRef(false);
  const submitting = useRef(false);
  const [checking, setChecking] = useState(true);
  const [opening, setOpening] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [expiresAt, setExpiry] = useState(0);
  const [notice, setNotice] = useState<LockNotice>(null);
  const [pendingLock, setPendingLock] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [letters, setLetters] = useState<Letter[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const clearPrivate = useCallback((nextNotice: LockNotice = null) => {
    if (privatePage.current) privatePage.current.hidden = true;
    work.current?.abort();
    revealFinished.current = false;
    setOpening(false);
    setRevealed(false);
    setExpiry(0);
    setLetters(null);
    setLoading(false);
    setFailed(false);
    setNotice(nextNotice);
  }, []);

  const statusPath = preview ? "/api/rsvp/testing" : "/api/secret/unlock";
  const dataPath = preview ? "/api/rsvp/testing/letters" : "/api/secret/messages";

  useEffect(() => {
    const controller = new AbortController();
    const recoverLock = !preview && pendingIntent();
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]);
    void fetch(recoverLock ? "/api/secret/lock" : statusPath, {
      method: recoverLock ? "POST" : "GET", cache: "no-store", signal,
    })
      .then(async response => {
        if (recoverLock) {
          if (!response.ok) throw new Error();
          pendingIntent(false);
          return;
        }
        if (response.ok) {
          const session = await response.json();
          if (!controller.signal.aborted && session.expiresAt > Date.now()) setExpiry(session.expiresAt);
        } else if (!controller.signal.aborted && response.status === 403 && !preview) setNotice("accessRequired");
        else if (!controller.signal.aborted && response.status >= 500) setNotice("unavailable");
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setNotice("unavailable");
        if (recoverLock) setPendingLock(true);
      })
      .finally(() => { if (!controller.signal.aborted) setChecking(false); });
    return () => controller.abort();
  }, [statusPath, preview]);

  const refresh = useCallback(async () => {
    work.current?.abort();
    const controller = new AbortController();
    work.current = controller;
    setLoading(true);
    setFailed(false);
    try {
      const response = await fetch(dataPath, {
        cache: "no-store",
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]),
      });
      if (controller.signal.aborted) return;
      if (response.status === 401 || response.status === 403) { clearPrivate("expired"); return; }
      if (!response.ok) throw new Error();
      const result = await response.json() as { letters: Letter[]; expiresAt: number };
      if (controller.signal.aborted) return;
      if (result.expiresAt <= Date.now()) { clearPrivate("expired"); return; }
      setLetters(result.letters);
      if (concealed.current && privatePage.current) {
        privatePage.current.hidden = false;
        concealed.current = false;
      }
    } catch {
      if (!controller.signal.aborted) {
        if (concealed.current) clearPrivate("unavailable");
        else setFailed(true);
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [dataPath, clearPrivate]);

  useEffect(() => {
    if (!expiresAt) return;
    const firstLoad = window.setTimeout(() => void refresh(), 0);
    const expiry = window.setTimeout(() => clearPrivate("expired"), Math.max(0, expiresAt - Date.now()));
    const periodic = window.setInterval(() => {
      if (!document.hidden) void refresh();
    }, 60000);
    const conceal = () => {
      concealed.current = true;
      if (privatePage.current) privatePage.current.hidden = true;
    };
    const resume = () => {
      if (Date.now() >= expiresAt) clearPrivate("expired");
      else if (!document.hidden) void refresh();
    };
    window.addEventListener("pagehide", conceal);
    window.addEventListener("pageshow", resume);
    document.addEventListener("visibilitychange", resume);
    return () => {
      work.current?.abort();
      window.clearTimeout(firstLoad);
      window.clearTimeout(expiry);
      window.clearInterval(periodic);
      window.removeEventListener("pagehide", conceal);
      window.removeEventListener("pageshow", resume);
      document.removeEventListener("visibilitychange", resume);
    };
  }, [expiresAt, clearPrivate, refresh]);

  useEffect(() => {
    if (preview || typeof BroadcastChannel === "undefined") return;
    const messages = new BroadcastChannel("omar-reem-keepsake-lock");
    channel.current = messages;
    messages.onmessage = () => clearPrivate("expired");
    return () => { messages.close(); channel.current = null; };
  }, [preview, clearPrivate]);

  useLayoutEffect(() => {
    const covers = curtain.current;
    if (!opening || !covers) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // This single viewport curtain owns the handoff into the book.
    const cue = covers.animate([{ opacity: 1 }, { opacity: 1 }], { duration: reduce ? 160 : 2280 });
    void cue.finished.then(() => {
      revealFinished.current = true;
      setOpening(false);
    }).catch(() => {});
    return () => cue.cancel();
  }, [opening]);

  useLayoutEffect(() => {
    if (opening || !revealFinished.current) return;
    revealFinished.current = false;
    window.scrollTo({ top: 0, behavior: "instant" });
    privatePage.current?.focus({ preventScroll: true });
  }, [opening]);

  async function unlock(pin: string) {
    if (submitting.current) return false;
    submitting.current = true;
    setBusy(true);
    setNotice(null);
    try {
      const response = await fetch("/api/secret/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
        cache: "no-store",
        signal: AbortSignal.timeout(12000),
      });
      const result = await response.json();
      if (response.status === 429) {
        setCooldown(Date.now() + result.retryAfter * 1000);
        return false;
      }
      if (response.status === 403 && result.code === "accessRequired") {
        setNotice("accessRequired");
        return false;
      }
      if (response.status === 401 || response.status === 400) {
        setNotice("incorrect");
        return false;
      }
      if (!response.ok || typeof result.expiresAt !== "number") throw new Error();

      setOpening(true);
      setRevealed(true);
      setExpiry(result.expiresAt);
      setCooldown(0);
      return true;
    } catch {
      setNotice("unavailable");
      return false;
    } finally {
      setBusy(false);
      submitting.current = false;
    }
  }

  async function lock() {
    if (submitting.current) return;
    submitting.current = true;
    pendingIntent(true);
    clearPrivate();
    setPendingLock(true);
    window.scrollTo({ top: 0, behavior: "instant" });
    try {
      const response = await fetch("/api/secret/lock", {
        method: "POST", cache: "no-store", signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) throw new Error();
      pendingIntent(false);
      channel.current?.postMessage("locked");
      setPendingLock(false);
    } catch {
      setNotice("unavailable");
    } finally {
      submitting.current = false;
    }
  }

  return (
    <main className="keepsake-surface">
      {!preview && (!expiresAt || opening) && (
        <LockScreen checking={checking || pendingLock} opening={opening} busy={busy} notice={notice} cooldown={cooldown}
          onUnlock={unlock} onBack={returnToInvitation} onRetryLock={pendingLock && notice === "unavailable" ? () => void lock() : undefined} />
      )}
      {preview && !expiresAt && (
        <section className="keepsake-lock testing-entrance">
          <h1 className="script">{copy.testerPreview}</h1>
          <p role="status">{checking ? copy.checking : notice === "unavailable" ? copy.unavailable : copy.previewInactive}</p>
          <button type="button" className="keepsake-link" onClick={() => router.push("/rsvp-testing")}>{copy.testerReturn}</button>
        </section>
      )}
      {expiresAt > 0 && (
        <div className="keepsake-private" ref={privatePage} tabIndex={-1} inert={opening}
          data-reveal={revealed ? opening ? "active" : "complete" : undefined}>
          <LettersBook letters={letters} failed={failed} loading={loading || (!letters && !failed)} preview={preview} onRefresh={() => void refresh()}
            onLock={() => void lock()} onBack={preview ? () => router.push("/rsvp-testing") : returnToInvitation} />
        </div>
      )}
      {opening && <div className="keepsake-book-reveal" ref={curtain} aria-hidden="true">
        <div className="keepsake-book-cover keepsake-book-cover--left"><i /><i /></div>
        <div className="keepsake-book-cover keepsake-book-cover--right"><i /><i /></div>
      </div>}
    </main>
  );
}
