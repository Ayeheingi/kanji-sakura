"use client";

import type { LevelWord } from "../data/levelWords";
import { isLearned, useProgress } from "../data/progress";
import SakuraFlower from "./SakuraFlower";
import { useText } from "./Text";

// The small flower beside a word that is already learned.
export default function LearnedMark({ word }: { word: LevelWord }) {
  const text = useText();
  const progress = useProgress();

  return isLearned(progress, word) ? (
    <span role="img" aria-label={text("learned")} className="ml-1.5 inline-block align-middle">
      <SakuraFlower className="h-5 w-5" />
    </span>
  ) : null;
}
