"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { newestBuild, openNewBuild, thisBuild } from "../data/offline";
import { useText } from "./Text";

const CHECK_EVERY = 5 * 60_000;
const TRIED_KEY = "kanji-sakura-update-tried";

// A reload here would lose an unfinished round or form.
const busyPages = /\/(quiz|practice|account|plan|profile|summary)\/?$/;

// An installed app can stay open for days, so it looks for a new release each
// time it comes back to the screen.
export default function AppUpdate() {
  const text = useText();
  const pathname = usePathname();
  const [newBuild, setNewBuild] = useState("");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      return;
    }

    let lastCheck = 0;
    async function check() {
      if (
        document.visibilityState === "hidden" ||
        Date.now() - lastCheck < CHECK_EVERY
      ) {
        return;
      }
      lastCheck = Date.now();
      const build = await newestBuild();
      if (build && build !== thisBuild) {
        setNewBuild(build);
      } else if (!build) {
        lastCheck = 0;
      }
    }

    check();
    const timer = window.setInterval(check, CHECK_EVERY);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("online", check);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("online", check);
    };
  }, []);

  useEffect(() => {
    if (!newBuild || busyPages.test(pathname)) {
      return;
    }
    try {
      // Only once by itself, so a failed update can never reload in a loop.
      if (window.sessionStorage.getItem(TRIED_KEY) === newBuild) {
        return;
      }
      window.sessionStorage.setItem(TRIED_KEY, newBuild);
    } catch {
      return;
    }
    openNewBuild(newBuild);
  }, [newBuild, pathname]);

  return newBuild ? (
    <div
      role="status"
      className="fixed inset-x-4 bottom-24 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-white p-3 shadow-lg md:bottom-6"
    >
      <span className="font-black leading-7 text-stone-950">{text("newVersion")}</span>
      <button
        type="button"
        disabled={updating}
        onClick={() => {
          setUpdating(true);
          openNewBuild(newBuild);
        }}
        className="shrink-0 rounded-full bg-rose-700 px-4 py-2 text-sm font-black text-white disabled:opacity-60"
      >
        {text(updating ? "pleaseWait" : "updateNow")}
      </button>
    </div>
  ) : null;
}
