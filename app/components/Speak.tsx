"use client";

import { useSyncExternalStore } from "react";
import Icon from "./Icon";
import { useText } from "./Text";

function subscribe(listener: () => void) {
  window.speechSynthesis?.addEventListener?.("voiceschanged", listener);
  return () => window.speechSynthesis?.removeEventListener?.("voiceschanged", listener);
}

const japaneseVoice = () =>
  window.speechSynthesis?.getVoices().find((voice) => /^ja/i.test(voice.lang)) ?? null;

// Reads Japanese with the voice of the device. Without a Japanese voice there
// is no button, so it can never be a button that does nothing.
export default function Speak({ say, className = "" }: { say: string; className?: string }) {
  const text = useText();
  const ready = useSyncExternalStore(subscribe, () => japaneseVoice() !== null, () => false);

  function speak() {
    const speech = new SpeechSynthesisUtterance(say);
    speech.voice = japaneseVoice();
    speech.lang = "ja-JP";
    speech.rate = 0.9;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
  }

  return ready ? (
    <button
      type="button"
      onClick={speak}
      aria-label={`${say}: ${text("listen")}`}
      title={text("listen")}
      className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-rose-50 text-rose-800 hover:bg-rose-100 ${className}`}
    >
      <Icon name="sound" className="h-6 w-6" />
    </button>
  ) : null;
}
