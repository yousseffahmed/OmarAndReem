"use client";

import { useEffect } from "react";

export function PwaRegistration() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;

    const workers = navigator.serviceWorker;
    let mounted = true;
    function cacheBundles() {
      const bundledResources = performance.getEntriesByType("resource")
        .map(({ name }) => name)
        .filter((name) => name.startsWith(`${location.origin}/_next/static/`));
      workers.controller?.postMessage({ type: "CACHE_BUNDLES", urls: bundledResources });
    }

    workers.addEventListener("controllerchange", cacheBundles);
    void workers.register("/sw.js").then(() => workers.ready).then(() => {
      if (mounted) cacheBundles();
    }).catch(() => {
      // The online invitation remains available when service workers are disabled.
    });
    return () => {
      mounted = false;
      workers.removeEventListener("controllerchange", cacheBundles);
    };
  }, []);

  return null;
}
