"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import PracticePanel from "../components/PracticePanel";
import RememberLevel from "../components/RememberLevel";
import SiteHeader from "../components/SiteHeader";
import { useText } from "../components/Text";
import { jlptLevels, type JLPTLevel } from "../data/kanjiData";
import { kanjiOf } from "../data/lesson";
import { levelThemes } from "../data/levelThemes";
import { useCurrentLevel } from "../data/level";
import type { WordLevel } from "../data/levelWords";

function getSelectedLevel(
  level: string | null,
  current: WordLevel | "",
): WordLevel {
  if (level && jlptLevels.includes(level as JLPTLevel)) {
    return level as WordLevel;
  }

  return current || "N5";
}

function PracticeContent() {
  const searchParams = useSearchParams();
  const selectedLevel = getSelectedLevel(
    searchParams.get("level"),
    useCurrentLevel(),
  );
  const chapter = Number(searchParams.get("chapter")) || 0;
  const theme = levelThemes[selectedLevel];
  const text = useText();

  return (
    <main className={`min-h-screen ${theme.page}`}>
      <SiteHeader level={selectedLevel} />
      <RememberLevel level={selectedLevel} />
      <div className="mx-auto max-w-6xl px-5 py-6 md:px-8">
        <header className="py-8">
          <h1 className={`mt-2 text-4xl font-black md:text-6xl ${theme.text}`}>
            {text("practiceTitle", { level: selectedLevel })}
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-stone-600">
            {text("practiceIntro")}
          </p>
        </header>

        <section className={`mb-6 rounded-lg border p-4 ${theme.panel}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className={`text-xl font-black ${theme.text}`}>
                {text("chooseLevel")}
              </h2>
              <p className="mt-1 text-sm leading-6 text-stone-600">
                {text(`level${selectedLevel}`)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {jlptLevels.map((level) => (
                <Link
                  key={level}
                  href={`/practice?level=${level}`}
                  className={`rounded-lg px-4 py-2 text-sm font-black transition ${
                    selectedLevel === level
                      ? levelThemes[level].primaryButton
                      : levelThemes[level].outlineButton
                  }`}
                >
                  {level}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <PracticePanel
          key={searchParams.toString() || selectedLevel}
          level={selectedLevel}
          startChapter={kanjiOf(selectedLevel, chapter).length ? chapter : 0}
          startKanji={searchParams.get("kanji") ?? ""}
        />
      </div>
    </main>
  );
}

export default function PracticePage() {
  return (
    <Suspense>
      <PracticeContent />
    </Suspense>
  );
}
