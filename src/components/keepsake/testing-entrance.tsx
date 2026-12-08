"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/i18n/language-provider";
import { keepsake } from "@/i18n/keepsake";
import { Rule } from "@/components/invitation/stationery";
import { rsvpTestingChanged } from "./testing-events";
import "./keepsake.css";

export function TestingEntrance() {
  const { language } = useLanguage();
  const copy = keepsake[language];
  const activation = useRef<Promise<{ state: "active" | "inactive" | "unavailable"; enrolled: boolean }> | null>(null);
  const [state, setState] = useState<"loading" | "active" | "inactive" | "unavailable">("loading");

  useEffect(() => {
    let mounted = true;
    if (!activation.current) {
      const url = new URL(location.href);
      const grant = new URLSearchParams(url.hash.slice(1)).get("access");
      if (grant) {
        url.hash = "";
        history.replaceState(history.state, "", url);
      }
      activation.current = fetch("/api/rsvp/testing", {
        method: grant ? "POST" : "GET",
        body: grant ? JSON.stringify({ grant }) : undefined,
        headers: grant ? { "Content-Type": "application/json" } : undefined,
        cache: "no-store",
        signal: AbortSignal.timeout(12000),
      }).then(response => ({
        state: response.ok ? "active" as const : response.status < 500 ? "inactive" as const : "unavailable" as const,
        enrolled: response.ok && Boolean(grant),
      })).catch(() => ({ state: "unavailable", enrolled: false }));
    }
    void activation.current.then(({ state, enrolled }) => {
      if (!mounted) return;
      setState(state);
      if (enrolled) window.dispatchEvent(new Event(rsvpTestingChanged));
    });
    return () => { mounted = false; };
  }, []);

  async function leave() {
    try {
      const response = await fetch("/api/rsvp/testing", { method: "DELETE", cache: "no-store" });
      if (!response.ok) throw new Error();
      setState("inactive");
      window.dispatchEvent(new Event(rsvpTestingChanged));
    } catch {
      setState("unavailable");
    }
  }

  return (
    <main className="keepsake-surface">
      <section className="keepsake-lock testing-entrance">
        <h1 className="script">{copy.tester}</h1>
        <Rule />
        <p role="status">{state === "active" ? copy.testerActive : state === "loading" ? copy.checking
          : state === "unavailable" ? copy.unavailable : copy.testerInactive}</p>
        {state === "active" && <>
          <p>{copy.testerNote}</p>
          <div className="keepsake-actions">
            <Link href="/" prefetch={false} className="keepsake-button">{copy.testerInvitation}</Link>
            <Link href="/rsvp-testing/letters" prefetch={false} className="keepsake-button">{copy.testerPreview}</Link>
          </div>
          <button className="keepsake-link" onClick={() => void leave()}>{copy.testerExit}</button>
        </>}
      </section>
    </main>
  );
}
