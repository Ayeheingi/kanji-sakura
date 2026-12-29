"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { canWorkOffline, saveForOffline, thisBuild } from "../data/offline";

export default function OfflineSetup() {
  const pathname = usePathname();

  useEffect(() => {
    if (!canWorkOffline()) {
      return;
    }

    saveForOffline(thisBuild).catch(() => {});
  }, []);

  useEffect(() => {
    if (!canWorkOffline()) {
      return;
    }

    const path = window.location.pathname;
    navigator.serviceWorker.ready.then((registration) =>
      registration.active?.postMessage({ savePage: path }),
    );
  }, [pathname]);

  return null;
}
