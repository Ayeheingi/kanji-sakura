"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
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
  const searchParams = useSearchParams();
  const selectedLevel = getSelectedLevel(searchParams.get("level"));
  const theme = selectedLevel ? levelThemes[selectedLevel] : levelThemes.N5;
  const words = selectedLevel ? wordsByLevel[selectedLevel] : [];
  const chapters = getChapterWords(words);

  return (
    <main className={`min-h-screen ${theme.page}`}>
      <div className="mx-auto max-w-7xl px-5 py-6 md:px-8">
        <nav className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/70 bg-white/80 px-4 py-3 shadow-sm backdrop-blur">
          <Link href="/" className="text-lg font-black text-stone-950">
            Kanji Sakura
          </Link>
          <div className="flex flex-wrap gap-2">
            <Link
              href={selectedLevel ? `/learn?level=${selectedLevel}` : "/learn"}
              className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-bold text-stone-800 transition hover:bg-stone-50"
            >
              Learn
            </Link>
            <Link
              href={
                selectedLevel
                  ? `/practice?level=${selectedLevel}`
                  : "/practice?level=N5"
              }
              className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-bold text-stone-800 transition hover:bg-stone-50"
            >
              Practice
            </Link>
            <Link
              href={
                selectedLevel
                  ? `/quiz?mode=word-reading&level=${selectedLevel}`
                  : "/quiz?mode=word-reading&level=N5"
              }
              className={`rounded-lg px-3 py-2 text-sm font-bold transition ${theme.primaryButton}`}
            >
              Quiz
            </Link>
          </div>
        </nav>

        <header className="py-8">
          <p className={`text-sm font-black uppercase tracking-wide ${theme.accentText}`}>
            Word book
          </p>
          <h1 className={`mt-2 text-4xl font-black md:text-6xl ${theme.text}`}>
            {selectedLevel ? `${selectedLevel} Words` : "Choose your word book"}
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-stone-600">
            {selectedLevel
              ? "Choose one chapter. A clear chapter page will open."
              : "Select one JLPT level first. Then open one chapter like a book."}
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
                  {wordsByLevel[level].length} words
                </div>
                <div
                  className={`mt-5 rounded-lg px-3 py-2 text-sm font-black ${levelThemes[level].primaryButton}`}
                >
                  Open Book
                </div>
              </Link>
            ))}
          </section>
        ) : (
          <section className="grid gap-6 lg:grid-cols-[320px_1fr]">
            <aside className={`h-fit rounded-lg border p-4 ${theme.panel}`}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className={`text-sm font-black uppercase tracking-wide ${theme.accentText}`}>
                    Contents
                  </p>
                  <h2 className={`text-2xl font-black ${theme.text}`}>
                    {selectedLevel}
                  </h2>
                </div>
                <Link
                  href="/words"
                  className={`rounded-lg border px-3 py-2 text-xs font-black ${theme.outlineButton}`}
                >
                  Change
                </Link>
              </div>

              <div className="mt-4 grid gap-2">
                {chapters.map((chapter) => (
                  <Link
                    key={chapter.chapter}
                    href={`/words/chapter?level=${selectedLevel}&chapter=${chapter.chapter}`}
                    className="rounded-lg border border-stone-200 bg-white/85 px-4 py-3 text-stone-800 transition hover:bg-white"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-black">{chapter.label}</span>
                      <span className="text-xs font-bold opacity-80">
                        {chapter.words.length} words
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </aside>

            <section className={`rounded-lg border p-5 ${theme.panel}`}>
              <div className="flex min-h-[420px] items-center justify-center text-center">
                <div className="max-w-xl">
                  <p className={`text-sm font-black uppercase tracking-wide ${theme.accentText}`}>
                    日本のことわざ
                  </p>
                  <h2 className={`mt-2 text-4xl font-black ${theme.text}`}>
                    千里の道も一歩から
                  </h2>
                  <p className="mt-4 text-lg leading-8 text-stone-600">
                    Chapter を選んで、単語の一歩を始めよう。
                  </p>
                </div>
              </div>
            </section>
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
