"use client";

import { useToday } from "../data/days";
import type { LevelWord } from "../data/levelWords";
import { useProgress } from "../data/progress";
import { useSkills } from "../data/skills";
import { useReviews } from "../data/reviews";
import { wordState } from "../data/wordState";
import { useText } from "./Text";

export default function WordStateMark({ word }: { word: LevelWord }) {
  const text = useText();
  const state = wordState(useProgress(), useReviews(), useToday(), word, useSkills());

  return state === "new" ? null : (
    <span
      className={`inline-block rounded-lg px-2 py-1 text-xs font-black ${
        state === "due"
          ? "bg-amber-50 text-amber-900"
          : state === "mastered"
            ? "bg-emerald-50 text-emerald-800"
            : "bg-rose-100 text-rose-800"
      }`}
    >
      {text(`state_${state}`)}
    </span>
  );
}
