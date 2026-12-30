"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import ChapterTitle from "../../components/ChapterTitle";
import Meaning from "../../components/Meaning";
import LearnedButton from "../../components/LearnedButton";
import RememberLevel from "../../components/RememberLevel";
import SiteHeader from "../../components/SiteHeader";
import { useText } from "../../components/Text";
import { normalize, normalizeReading } from "../../data/answers";
import { countLearned, useProgress } from "../../data/progress";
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
  const text = useText();
  const progress = useProgress();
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
          normalizeReading(word.reading).includes(normalizeReading(queryValue)) ||
          normalize(word.meaning).includes(queryValue),
      )
    : currentChapter.words;

  return (
    <main className={`min-h-screen ${theme.page}`}>
      <SiteHeader level={level} />
      <RememberLevel level={level} />
      <div className="mx-auto max-w-6xl px-5 py-6 md:px-8">
        <header className="py-8">
          <Link
            href={`/words?level=${level}`}
            className={`inline-flex rounded-lg border px-3 py-2 text-sm font-black ${theme.outlineButton}`}
          >
            {text("backToChapters")}
          </Link>
          <p className={`mt-5 text-sm font-black ${theme.accentText}`}>
            {text("levelWord", { level })}
          </p>
          <h1 className={`mt-2 text-4xl font-black md:text-6xl ${theme.text}`}>
            {text("chapterN", { n: currentChapter.chapter })}
            <ChapterTitle level={level} chapter={currentChapter.chapter} className="mt-1 block text-2xl leading-normal text-rose-700 md:text-3xl" />
          </h1>
          <p className="mt-4 text-lg leading-8 text-stone-600">
            {text("learnedShort", {
              n: countLearned(progress, currentChapter.words),
              total: currentChapter.words.length,
            })}
          </p>
        </header>

        <section className={`rounded-lg border p-5 ${theme.panel}`}>
          <label
            htmlFor="word-search"
            className="block text-sm font-black text-stone-600"
          >
            {text("searchInChapter")}
          </label>
          <input
            id="word-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className={`mt-2 w-full rounded-lg border bg-white px-4 py-3 text-stone-950 outline-none transition ${theme.focus}`}
            placeholder={text("searchHint")}
          />

          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {visibleWords.map((word) => (
              <div key={word.slug} className="relative">
              <Link
                href={`/words/${word.slug}`}
                className="block h-full rounded-lg border border-rose-100 bg-white p-4 shadow-sm transition hover:border-stone-300 hover:bg-white"
              >
                <div className="pr-14">
                  <div>
                    <h2 className="text-2xl font-black text-stone-950">
                      {word.word}
                    </h2>
                    <p className={`mt-1 text-lg font-bold ${theme.accentText}`}>
                      {word.reading}
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-6 text-stone-600">
                  <Meaning of={word.meanings} />
                </p>
              </Link>
              <LearnedButton word={word} className="absolute right-3 top-3" />
              </div>
            ))}
          </div>
          {!visibleWords.length ? (
            <p className="font-bold text-stone-600">{text("noResult")}</p>
          ) : null}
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
