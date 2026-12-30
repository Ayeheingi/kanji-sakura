"use client";

import Link from "next/link";
import { useDays, useToday } from "../data/days";
import { useCurrentLevel } from "../data/level";
import { newWordsOf } from "../data/plan";
import { countMistakes, useProgress, type QuizMode } from "../data/progress";
import { dueWords, useReviews } from "../data/reviews";
import type { UiKey } from "../data/uiText";
import { DueCard } from "./StudyCards";
import { useText } from "./Text";

const modes: { mode: QuizMode; label: UiKey }[] = [
  { mode: "word-reading", label: "modeReading" },
  { mode: "word-meaning", label: "modeMeaning" },
  { mode: "kanji-choice", label: "modeChoice" },
  { mode: "kanji-meaning", label: "modeKanji" },
];

const card = "rounded-3xl border border-rose-200 bg-white p-5";

export default function ReviewContent() {
  const text = useText();
  const progress = useProgress();
  const days = useDays();
  const today = useToday();
  const level = useCurrentLevel() || "N5";
  const due = dueWords(useReviews(), today).length;
  const learned = newWordsOf(level, days, today).length;
  const mistakes = modes
    .map((item) => ({ ...item, count: countMistakes(progress, level, item.mode) }))
    .filter(({ count }) => count > 0);

  if (!today) {
    return <div className="min-h-96" />;
  }

  return (
    <div className="mt-5 grid gap-4">
      {due ? <DueCard /> : (
        <section className={card}>
          <p className="font-black leading-7">{text("noDue")}</p>
          <p className="mt-1 leading-7 text-stone-600">{text("dueHow")}</p>
        </section>
      )}

      {learned ? (
        <section className={card}>
          <h2 className="text-xl font-black">{text("todayStudied", { n: learned })}</h2>
          <Link
            href={`/quiz?mode=word-reading&level=${level}&source=today`}
            className="mt-3 inline-block rounded-full bg-rose-700 px-5 py-3 text-sm font-black text-white hover:bg-rose-800"
          >
            {text("quizToday")}
          </Link>
        </section>
      ) : null}

      <section className={card}>
        <h2 className="text-xl font-black">{text("mistakesTitle", { level })}</h2>
        {mistakes.length ? (
          <ul className="mt-3 grid gap-2">
            {mistakes.map(({ mode, label, count }) => (
              <li key={mode}>
                <Link
                  href={`/quiz?mode=${mode}&level=${level}&review=1`}
                  className="flex min-h-12 items-center justify-between gap-3 rounded-2xl bg-rose-50 px-4 py-2 font-black hover:bg-rose-100"
                >
                  {text(label)}
                  <span className="rounded-lg bg-white px-3 py-1 text-rose-800">{count}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 leading-7 text-stone-600">{text("noMistakes")}</p>
        )}
      </section>
    </div>
  );
}
