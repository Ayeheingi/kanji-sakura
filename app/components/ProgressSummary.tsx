"use client";

import Link from "next/link";
import { useState } from "react";
import { jlptLevels } from "../data/kanjiData";
import { countKanji } from "../data/kanjiList";
import { levelThemes } from "../data/levelThemes";
import { wordLevelCounts, wordsByLevel } from "../data/levelWords";
import {
  clearProgress,
  countKanjiKnown,
  countLearned,
  countMistakes,
  useProgress,
  quizModes,
} from "../data/progress";
import { useReviews } from "../data/reviews";
import { useSkills } from "../data/skills";
import { countMastered, countRemembered } from "../data/wordState";
import { useText } from "./Text";

const modes = quizModes;

export default function ProgressSummary() {
  const text = useText();
  const progress = useProgress();
  const reviews = useReviews();
  const skills = useSkills();
  const [asking, setAsking] = useState(false);

  return (
    <>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {jlptLevels.map((level) => {
          const theme = levelThemes[level];
          const learned = countLearned(progress, wordsByLevel[level]);
          const total = wordLevelCounts[level];
          const mistakes = modes.map((mode) => ({
            mode,
            count: countMistakes(progress, level, mode),
          }));
          const review = mistakes.reduce((best, item) =>
            item.count > best.count ? item : best,
          );

          return (
            <section key={level} className={`rounded-3xl border p-5 ${theme.panel}`}>
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-3xl font-black text-stone-950">{level}</h2>
                <span className={`rounded-lg px-3 py-1 text-sm font-black ${theme.badge}`}>
                  {text("nKanji", { n: countKanji(level) })}
                </span>
              </div>
              <p className="mt-3 font-bold text-stone-700">
                {text("learnedOf", { n: learned, total })}
              </p>
              <progress
                aria-label={`${level}: ${text("learnedOf", { n: learned, total })}`}
                value={learned}
                max={total}
                className="sakura-progress mt-2 block h-3 w-full"
              />
              <p className="mt-2 text-sm font-bold leading-6 text-stone-600">
                {text("kanjiKnown", {
                  n: countKanjiKnown(progress, level),
                  total: countKanji(level),
                })}
                <br />
                {text("rememberedN", {
                  n: countRemembered(progress, reviews, wordsByLevel[level]),
                })}
                {countMastered(progress, reviews, skills, wordsByLevel[level]) ? (
                  <>
                    <br />
                    {text("mastered", {
                      n: countMastered(progress, reviews, skills, wordsByLevel[level]),
                    })}
                  </>
                ) : null}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href={`/quiz?mode=word-reading&level=${level}`}
                  className={`rounded-lg border px-4 py-2 text-sm font-black ${theme.outlineButton}`}
                >
                  {text("takeQuiz")}
                </Link>
                {review.count > 0 ? (
                  <Link
                    href={`/quiz?mode=${review.mode}&level=${level}&review=1`}
                    className={`rounded-lg px-4 py-2 text-sm font-black ${theme.primaryButton}`}
                  >
                    {text("reviewMistakes", { n: review.count })}
                  </Link>
                ) : null}
              </div>
            </section>
          );
        })}
      </div>

      {Object.keys(progress).length > 0 ? (
        <div className="mt-8 flex flex-wrap items-center gap-3">
          {asking ? (
            <>
              <p className="w-full font-bold text-stone-700">{text("clearSure")}</p>
              <button
                type="button"
                onClick={() => {
                  clearProgress();
                  setAsking(false);
                }}
                className="rounded-lg bg-rose-700 px-4 py-2 text-sm font-black text-white"
              >
                {text("yesClear")}
              </button>
            </>
          ) : null}
          <button
            type="button"
            onClick={() => setAsking((value) => !value)}
            className="rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-black text-stone-950"
          >
            {text(asking ? "cancel" : "clearProgress")}
          </button>
        </div>
      ) : null}
    </>
  );
}
