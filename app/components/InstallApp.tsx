"use client";

import { useEffect, useState } from "react";
import { usePreferences, type AppLanguage } from "./PreferencesProvider";

type InstallEvent = Event & {
  prompt: () => Promise<void>;
};

const copy: Record<
  AppLanguage,
  { title: string; body: string; button: string; ios: string }
> = {
  en: {
    title: "Use it as a phone app",
    body: "Put Kanji Sakura on your home screen and study even without internet.",
    button: "Install",
    ios: "In Safari, tap the Share button, then “Add to Home Screen”.",
  },
  ja: {
    title: "アプリとして使う",
    body: "ホーム画面に追加すると、オフラインでも学習できます。",
    button: "インストール",
    ios: "Safariの共有ボタンから「ホーム画面に追加」を選んでください。",
  },
  my: {
    title: "ဖုန်း app အဖြစ် သုံးရန်",
    body: "Home screen မှာ ထည့်ထားရင် internet မရှိလည်း လေ့လာနိုင်ပါတယ်။",
    button: "ထည့်မယ်",
    ios: "Safari ရဲ့ Share ခလုတ်ကိုနှိပ်ပြီး “Add to Home Screen” ကို ရွေးပါ။",
  },
};

export default function InstallApp() {
  const { language } = usePreferences();
  const [installEvent, setInstallEvent] = useState<InstallEvent | null>(null);
  const [isIOS, setIsIOS] = useState(false);
  const text = copy[language];

  useEffect(() => {
    function handlePrompt(event: Event) {
      event.preventDefault();
      setInstallEvent(event as InstallEvent);
    }

    function handleInstalled() {
      setInstallEvent(null);
    }

    const timer = window.setTimeout(() => {
      const installed = window.matchMedia("(display-mode: standalone)").matches;
      setIsIOS(!installed && /iPad|iPhone|iPod/.test(navigator.userAgent));
    }, 0);

    window.addEventListener("beforeinstallprompt", handlePrompt);
    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", handlePrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  if (!installEvent && !isIOS) {
    return null;
  }

  return (
    <div className="mb-8 flex flex-wrap items-center gap-4 rounded-2xl border border-rose-200 bg-white p-4 shadow-sm">
      <div className="min-w-0 flex-1 basis-56">
        <p className="font-black text-stone-950">{text.title}</p>
        <p className="mt-1 text-sm leading-6 text-stone-600">
          {installEvent ? text.body : text.ios}
        </p>
      </div>
      {installEvent ? (
        <button
          type="button"
          onClick={() => {
            void installEvent.prompt();
            setInstallEvent(null);
          }}
          className="rounded-xl bg-rose-800 px-5 py-3 text-sm font-black text-white transition hover:bg-rose-700"
        >
          {text.button}
        </button>
      ) : null}
    </div>
  );
}
