"use client";

import type { LevelWord } from "../data/levelWords";
import { isLearned, setLearned, useProgress } from "../data/progress";
import SakuraFlower from "./SakuraFlower";
import { useText } from "./Text";

export default function LearnedButton({
  word,
  label = false,
  className = "",
}: {
  word: LevelWord;
  label?: boolean;
  className?: string;
}) {
  const text = useText();
  const progress = useProgress();
  const learned = isLearned(progress, word);
  const name = text(learned ? "learned" : "markLearned");

  return (
    <button
      type="button"
      aria-pressed={learned}
      aria-label={label ? undefined : `${word.word}: ${text("learned")}`}
      title={text(learned ? "unmarkLearned" : "markLearned")}
      onClick={() => setLearned(word, !learned)}
      className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full font-black transition ${
        learned ? "bg-rose-100 text-rose-800" : "bg-stone-50 text-stone-600"
      } ${label ? "px-4 text-sm" : ""} ${className}`}
    >
      <SakuraFlower
        petals={learned ? 5 : 0}
        className={`h-7 w-7 ${learned ? "" : "opacity-60 grayscale"}`}
      />
      {label ? name : null}
    </button>
  );
}
