"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import ChapterTitle from "../components/ChapterTitle";
import RememberLevel from "../components/RememberLevel";
import SiteHeader from "../components/SiteHeader";
import { useText } from "../components/Text";
import { countLearned, useProgress } from "../data/progress";
import { levelThemes } from "../data/levelThemes";
import {
  wordLevels,
  wordsByLevel,
  type LevelWord,
  type WordLevel,
} from "../data/levelWords";

type ChapterWords = {
  chapter: number;
  label: string;
  words: LevelWord[];
};

function getSelectedLevel(level?: string | null): WordLevel | null {
  return wordLevels.includes(level as WordLevel) ? (level as WordLevel) : null;
}

function getChapterWords(words: LevelWord[]): ChapterWords[] {
  const hasOriginalChapters = words.some((word) => word.chapter);
  const chapterGroups = new Map<number, ChapterWords>();

  words.forEach((word, index) => {
    const chapter = hasOriginalChapters
      ? word.chapter ?? 1
      : Math.floor(index / 20) + 1;

    if (!chapterGroups.has(chapter)) {
      chapterGroups.set(chapter, {
        chapter,
        label: `Chapter ${chapter}`,
        words: [],
      });
    }

    chapterGroups.get(chapter)?.words.push(word);
  });

  return Array.from(chapterGroups.values()).sort(
    (left, right) => left.chapter - right.chapter,
  );
}

function WordsContent() {
  const text = useText();
  const progress = useProgress();
  const searchParams = useSearchParams();
  const selectedLevel = getSelectedLevel(searchParams.get("level"));
  const theme = selectedLevel ? levelThemes[selectedLevel] : levelThemes.N5;
  const words = selectedLevel ? wordsByLevel[selectedLevel] : [];
  const chapters = getChapterWords(words);

  return (
    <main className={`min-h-screen ${theme.page}`}>
      <SiteHeader level={selectedLevel ?? undefined} />
      {selectedLevel ? <RememberLevel level={selectedLevel} /> : null}
      <div className="mx-auto max-w-6xl px-5 py-6 md:px-8">
        <header className="py-8">
          <p className={`text-sm font-black ${theme.accentText}`}>
            {text("wordBook")}
          </p>
          <h1 className={`mt-2 text-4xl font-black md:text-6xl ${theme.text}`}>
            {selectedLevel ? text("levelWord", { level: selectedLevel }) : text("chooseWordBook")}
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-stone-600">
            {selectedLevel
              ? text("pickChapter")
              : text("pickLevelFirst")}
          </p>
        </header>

        {!selectedLevel ? (
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {wordLevels.map((level) => (
              <Link
                key={level}
                href={`/words?level=${level}`}
                className={`rounded-lg border p-5 text-center transition hover:-translate-y-1 hover:shadow-md ${levelThemes[level].panel} ${levelThemes[level].hoverBorder}`}
              >
                <div className={`text-4xl font-black ${levelThemes[level].text}`}>
                  {level}
                </div>
                <div className={`mt-2 text-sm font-bold ${levelThemes[level].accentText}`}>
                  {text("nWords", { n: wordsByLevel[level].length })}
                </div>
                <div
                  className={`mt-5 rounded-lg px-3 py-2 text-sm font-black ${levelThemes[level].primaryButton}`}
                >
                  {text("open")}
                </div>
              </Link>
            ))}
          </section>
        ) : (
          <section className={`rounded-lg border p-5 shadow-sm ${theme.panel}`}>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className={`mt-1 text-3xl font-black ${theme.text}`}>
                  {text("contents")}
                </h2>
              </div>
              <Link
                href="/words"
                className={`rounded-lg border px-4 py-2 text-sm font-black ${theme.outlineButton}`}
              >
                {text("changeLevel")}
              </Link>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-5">
              {chapters.map((chapter) => (
                <Link
                  key={chapter.chapter}
                  href={`/words/chapter?level=${selectedLevel}&chapter=${chapter.chapter}`}
                  className="group rounded-lg border border-stone-200 bg-white p-4 text-stone-900 shadow-sm transition hover:-translate-y-1 hover:border-stone-400 hover:bg-white hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-black text-stone-500">
                        {text("chapterN", { n: chapter.chapter })}
                      </div>
                      <ChapterTitle level={selectedLevel} chapter={chapter.chapter} className="mt-1 block font-bold leading-7 text-stone-700" />
                    </div>
                  </div>
                  <div className="mt-4 border-t border-stone-200 pt-3">
                    <div className="text-sm font-black">
                      {text("learnedShort", {
                        n: countLearned(progress, chapter.words),
                        total: chapter.words.length,
                      })}
                    </div>
                    <progress
                      aria-hidden="true"
                      value={countLearned(progress, chapter.words)}
                      max={chapter.words.length}
                      className="sakura-progress mt-2 block h-2 w-full"
                    />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default function WordsPage() {
  return (
    <Suspense>
      <WordsContent />
    </Suspense>
  );
}
