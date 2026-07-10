"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { levelThemes } from "../../data/levelThemes";
import {
  wordLevels,
  wordsByLevel,
  type LevelWord,
  type WordLevel,
} from "../../data/levelWords";

type ChapterWords = {
  chapter: number;
  label: string;
  words: LevelWord[];
};

function normalize(value: string) {
  return value.trim().toLowerCase();
}

function getSelectedLevel(level?: string | null): WordLevel {
  return wordLevels.includes(level as WordLevel) ? (level as WordLevel) : "N5";
}

function getSelectedChapter(chapter?: string | null) {
  const value = Number(chapter);
  return Number.isFinite(value) && value > 0 ? value : 1;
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

function ChapterWordsContent() {
  const searchParams = useSearchParams();
  const level = getSelectedLevel(searchParams.get("level"));
  const chapterNumber = getSelectedChapter(searchParams.get("chapter"));
  const [query, setQuery] = useState("");
  const theme = levelThemes[level];
  const chapters = getChapterWords(wordsByLevel[level]);
  const currentChapter =
    chapters.find((chapter) => chapter.chapter === chapterNumber) ?? chapters[0];
  const queryValue = normalize(query);
  const visibleWords = queryValue
    ? currentChapter.words.filter(
        (word) =>
          normalize(word.word).includes(queryValue) ||
          normalize(word.reading).includes(queryValue) ||
          normalize(word.meaning).includes(queryValue),
      )
    : currentChapter.words;

  return (
    <main className={`min-h-screen ${theme.page}`}>
      <div className="mx-auto max-w-6xl px-5 py-6 md:px-8">
        <nav className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/70 bg-white/80 px-4 py-3 shadow-sm backdrop-blur">
          <Link
            href={`/words?level=${level}`}
            className={`rounded-lg border px-3 py-2 text-sm font-black ${theme.outlineButton}`}
          >
            Back to Chapters
          </Link>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/learn/${level.toLowerCase()}/chapter/${currentChapter.chapter}`}
              className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-bold text-stone-800 transition hover:bg-stone-50"
            >
              Kanji
            </Link>
            <Link
              href={`/quiz?mode=word-reading&level=${level}`}
              className={`rounded-lg px-3 py-2 text-sm font-bold transition ${theme.primaryButton}`}
            >
              Quiz
            </Link>
          </div>
        </nav>

        <header className="py-8">
          <p className={`text-sm font-black uppercase tracking-wide ${theme.accentText}`}>
            {level} word chapter
          </p>
          <h1 className={`mt-2 text-4xl font-black md:text-6xl ${theme.text}`}>
            {currentChapter.label}
          </h1>
          <p className="mt-4 text-lg leading-8 text-stone-600">
            {currentChapter.words.length} words in this chapter.
          </p>
        </header>

        <section className={`rounded-lg border p-5 ${theme.panel}`}>
          <label
            htmlFor="word-search"
            className="block text-sm font-black text-stone-600"
          >
            Search in this chapter
          </label>
          <input
            id="word-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className={`mt-2 w-full rounded-lg border bg-white/90 px-4 py-3 text-stone-950 outline-none transition ${theme.focus}`}
            placeholder="Word, reading, English, or Myanmar meaning"
          />

          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {visibleWords.map((word) => (
              <Link
                key={word.slug}
                href={`/words/${word.slug}`}
                className="rounded-lg border border-white/80 bg-white/82 p-4 shadow-sm transition hover:border-stone-300 hover:bg-white"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-black text-stone-950">
                      {word.word}
                    </h2>
                    <p className={`mt-1 text-lg font-bold ${theme.accentText}`}>
                      {word.reading}
                    </p>
                  </div>
                  <span className={`rounded-md px-2 py-1 text-xs font-black ${theme.badge}`}>
                    ch.{currentChapter.chapter}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-6 text-stone-600">
                  {word.meaning}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

export default function ChapterWordsPage() {
  return (
    <Suspense>
      <ChapterWordsContent />
    </Suspense>
  );
}
