"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import PracticePanel from "../components/PracticePanel";
import { jlptLevels, levelDescriptions, type JLPTLevel } from "../data/kanjiData";
import { levelThemes } from "../data/levelThemes";
import { wordsByLevel, type WordLevel } from "../data/levelWords";

function getSelectedLevel(level?: string | null): WordLevel {
  if (level && jlptLevels.includes(level as JLPTLevel)) {
    return level as WordLevel;
  }

  return "N5";
}

function PracticeContent() {
  const searchParams = useSearchParams();
  const selectedLevel = getSelectedLevel(searchParams.get("level"));
  const theme = levelThemes[selectedLevel];
  const items = wordsByLevel[selectedLevel];

  return (
    <main className={`min-h-screen ${theme.page}`}>
      <div className="mx-auto max-w-6xl px-5 py-6 md:px-8">
        <nav className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/70 bg-white/85 px-4 py-3 shadow-sm backdrop-blur">
          <Link href="/" className="text-lg font-black text-stone-950">
            Kanji Sakura
          </Link>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/learn?level=${selectedLevel}`}
              className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-bold text-stone-800 transition hover:bg-stone-50"
            >
              Learn
            </Link>
            <Link
              href={`/words?level=${selectedLevel}`}
              className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-bold text-stone-800 transition hover:bg-stone-50"
            >
              Words
            </Link>
            <Link
              href={`/quiz?mode=word-reading&level=${selectedLevel}`}
              className={`rounded-lg px-3 py-2 text-sm font-bold transition ${theme.primaryButton}`}
            >
              Quiz
            </Link>
          </div>
        </nav>

        <header className="py-8">
          <p className={`text-sm font-black uppercase tracking-wide ${theme.accentText}`}>
            Practice book
          </p>
          <h1 className={`mt-2 text-4xl font-black md:text-6xl ${theme.text}`}>
            {selectedLevel} Kanji Practice
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-stone-600">
            Study kanji like cards, then practice and test yourself by chapter.
          </p>
        </header>

        <section className={`mb-6 rounded-lg border p-4 ${theme.panel}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className={`text-xl font-black ${theme.text}`}>
                Choose level
              </h2>
              <p className="mt-1 text-sm leading-6 text-stone-600">
                {levelDescriptions[selectedLevel]}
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

        <PracticePanel items={items} level={selectedLevel} />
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
