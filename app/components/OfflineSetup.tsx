"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function OfflineSetup() {
  const pathname = usePathname();

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) {
      return;
    }

    navigator.serviceWorker
      .register(`${base}/sw.js?v=${process.env.NEXT_PUBLIC_BUILD_ID}`, {
        scope: `${base}/`,
        updateViaCache: "none",
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) {
      return;
    }

    const path = window.location.pathname;
    navigator.serviceWorker.ready.then((registration) =>
      registration.active?.postMessage({ savePage: path }),
    );
  }, [pathname]);

  return null;
}
