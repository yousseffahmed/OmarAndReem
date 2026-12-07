"use client";

import { useEffect } from "react";

export function PwaRegistration() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;

    async function register() {
      await navigator.serviceWorker.register("/sw.js");
      const registration = await navigator.serviceWorker.ready;
      const bundledResources = performance.getEntriesByType("resource")
        .map(({ name }) => name)
        .filter((name) => name.startsWith(`${location.origin}/_next/static/`));
      registration.active?.postMessage({ type: "CACHE_BUNDLES", urls: bundledResources });
    }

    void register().catch(() => {
      // The online invitation remains available when service workers are disabled.
    });
  }, []);

  return null;
}
