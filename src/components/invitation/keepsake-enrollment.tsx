"use client";

import { useEffect, useRef, useState } from "react";
import { keepsake } from "@/i18n/keepsake";
import { useLanguage } from "@/i18n/language-provider";

export function KeepsakeEnrollment() {
  const { language } = useLanguage();
  const request = useRef<Promise<boolean> | null>(null);
  const [status, setStatus] = useState<"accessReady" | "accessFailed" | null>(null);
  useEffect(() => {
    if (!request.current) {
      const url = new URL(location.href);
      const hash = new URLSearchParams(url.hash.slice(1));
      const credential = hash.get("keepsake");
      if (!credential || url.pathname !== "/") return;
      hash.delete("keepsake");
      url.hash = hash.toString();
      history.replaceState(history.state, "", url);
      request.current = fetch("/api/secret/access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credential }),
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      }).then(response => response.ok).catch(() => false);
    }

    let active = true;
    let timeout: number | undefined;
    void request.current.then(ok => {
      if (!active) return;
      setStatus(ok ? "accessReady" : "accessFailed");
      if (ok) timeout = window.setTimeout(() => setStatus(null), 4500);
    });
    return () => { active = false; window.clearTimeout(timeout); };
  }, []);

  return status ? <p className="keepsake-enrollment" role="status">{keepsake[language][status]}</p> : null;
}
