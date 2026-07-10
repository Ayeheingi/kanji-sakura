"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { levelThemes } from "../data/levelThemes";
import type { WordLevel } from "../data/levelWords";

export type KanjiFlashcardItem = {
  kanji: string;
  onyomi: string;
  kunyomi: string;
  meaning: string;
  meaningMM: string;
  chapter?: number;
  examples: {
    word: string;
    reading: string;
    meaning: string;
  }[];
};

type Props = {
  items: KanjiFlashcardItem[];
  level: WordLevel;
};

export default function KanjiFlashcardPanel({ items, level }: Props) {
  const theme = levelThemes[level];

  const chapters = useMemo(() => {
    const chapterNumbers = items
      .map((item) => item.chapter)
      .filter((chapter): chapter is number => typeof chapter === "number");

    return Array.from(new Set(chapterNumbers)).sort(
      (first, second) => first - second,
    );
  }, [items]);

  const [chapter, setChapter] = useState<number | "ALL">("ALL");
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const visibleItems = useMemo(() => {
    if (chapter === "ALL") {
      return items;
    }

    return items.filter((item) => item.chapter === chapter);
  }, [chapter, items]);

  const safeIndex = visibleItems.length > 0 ? index % visibleItems.length : 0;
  const current = visibleItems[safeIndex];

  function chooseChapter(nextChapter: number | "ALL") {
    setChapter(nextChapter);
    setIndex(0);
    setFlipped(false);
  }

  const previous = useCallback(() => {
    if (visibleItems.length === 0) {
      return;
    }

    setIndex((currentIndex) =>
      currentIndex === 0 ? visibleItems.length - 1 : currentIndex - 1,
    );
    setFlipped(false);
  }, [visibleItems.length]);

  const next = useCallback(() => {
    if (visibleItems.length === 0) {
      return;
    }

    setIndex((currentIndex) => (currentIndex + 1) % visibleItems.length);
    setFlipped(false);
  }, [visibleItems.length]);

  function toggleCard() {
    setFlipped((currentValue) => !currentValue);
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement;

      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT"
      ) {
        return;
      }

      if (event.key === "ArrowLeft") {
        previous();
      }

      if (event.key === "ArrowRight") {
        next();
      }

      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        toggleCard();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [next, previous]);

  if (!current) {
    return (
      <section className={`rounded-2xl border p-6 ${theme.panel}`}>
        <p
          className={`text-sm font-black uppercase tracking-wider ${theme.accentText}`}
        >
          Kanji Flashcards
        </p>
        <h2 className={`mt-2 text-2xl font-black ${theme.text}`}>
          No flashcards available
        </h2>
        <p className="mt-3 text-stone-600">
          Flashcard data has not been added for {level} yet.
        </p>
      </section>
    );
  }

  const progress = ((safeIndex + 1) / visibleItems.length) * 100;

  return (
    <section
      className={`rounded-3xl border p-5 shadow-sm sm:p-7 ${theme.panel}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p
            className={`text-sm font-black uppercase tracking-wider ${theme.accentText}`}
          >
            Kanji Flashcards
          </p>
          <h2 className={`mt-2 text-2xl font-black sm:text-3xl ${theme.text}`}>
            {level} flashcard mode
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600">
            Flip each card to review readings, English and Myanmar meanings,
            and example vocabulary.
          </p>
        </div>

        <div
          aria-live="polite"
          className={`rounded-xl px-4 py-2 text-sm font-black ${theme.badge}`}
        >
          {safeIndex + 1} / {visibleItems.length}
        </div>
      </div>

      <div
        className="mt-5 h-2 overflow-hidden rounded-full bg-stone-200"
        aria-label={`Flashcard progress: ${safeIndex + 1} of ${visibleItems.length}`}
      >
        <div
          className="h-full rounded-full bg-rose-700 transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {chapters.length > 0 ? (
        <div className="mt-6">
          <p className="mb-3 text-xs font-black uppercase tracking-wider text-stone-500">
            Select chapter
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={chapter === "ALL"}
              onClick={() => chooseChapter("ALL")}
              className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                chapter === "ALL" ? theme.primaryButton : theme.outlineButton
              }`}
            >
              All Chapters
            </button>

            {chapters.map((chapterNumber) => (
              <button
                key={chapterNumber}
                type="button"
                aria-pressed={chapter === chapterNumber}
                onClick={() => chooseChapter(chapterNumber)}
                className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                  chapter === chapterNumber
                    ? theme.primaryButton
                    : theme.outlineButton
                }`}
              >
                Chapter {chapterNumber}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <button
        type="button"
        aria-pressed={flipped}
        aria-label={
          flipped
            ? `Hide the answer for ${current.kanji}`
            : `Show the answer for ${current.kanji}`
        }
        onClick={toggleCard}
        className={`mt-6 flex min-h-96 w-full flex-col items-center justify-center rounded-2xl border p-5 text-center transition duration-200 hover:shadow-md sm:p-7 ${theme.soft} ${theme.hoverBorder}`}
      >
        {!flipped ? (
          <>
            <div className="text-xs font-black uppercase tracking-wider text-stone-500">
              {current.chapter
                ? `${level} / Chapter ${current.chapter}`
                : `${level} Kanji`}
            </div>
            <div className="mt-7 font-sans text-8xl font-black leading-none text-stone-950 sm:text-9xl">
              {current.kanji}
            </div>
            <div className="mt-8 rounded-full bg-white/80 px-4 py-2 text-sm font-bold text-stone-500">
              Click to reveal the answer
            </div>
          </>
        ) : (
          <div className="w-full max-w-2xl text-left">
            <div className="text-center">
              <div className="font-sans text-7xl font-black text-stone-950">
                {current.kanji}
              </div>
              {current.chapter ? (
                <div className="mt-2 text-sm font-bold text-stone-500">
                  Chapter {current.chapter}
                </div>
              ) : null}
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-white/70 bg-white/80 p-4">
                <div className="text-xs font-black uppercase tracking-wider text-stone-500">
                  On reading
                </div>
                <div className="mt-2 font-bold leading-6 text-stone-950">
                  {current.onyomi || "none"}
                </div>
              </div>

              <div className="rounded-xl border border-white/70 bg-white/80 p-4">
                <div className="text-xs font-black uppercase tracking-wider text-stone-500">
                  Kun reading
                </div>
                <div className="mt-2 font-bold leading-6 text-stone-950">
                  {current.kunyomi || "none"}
                </div>
              </div>

              <div className="rounded-xl border border-white/70 bg-white/80 p-4">
                <div className="text-xs font-black uppercase tracking-wider text-stone-500">
                  English meaning
                </div>
                <div className="mt-2 font-bold leading-6 text-stone-950">
                  {current.meaning || "No meaning added"}
                </div>
              </div>

              <div className="rounded-xl border border-white/70 bg-white/80 p-4">
                <div className="text-xs font-black uppercase tracking-wider text-stone-500">
                  Myanmar meaning
                </div>
                <div className="mt-2 font-bold leading-7 text-stone-950">
                  {current.meaningMM || "No Myanmar meaning added"}
                </div>
              </div>
            </div>

            {current.examples.length > 0 ? (
              <div className="mt-5">
                <h3 className="text-sm font-black text-stone-950">
                  Example Words
                </h3>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {current.examples.map((example, exampleIndex) => (
                    <div
                      key={`${example.word}-${example.reading}-${exampleIndex}`}
                      className="rounded-xl border border-white/70 bg-white/80 p-4"
                    >
                      <div className="text-lg font-black text-stone-950">
                        {example.word}
                      </div>
                      <div
                        className={`mt-1 text-sm font-bold ${theme.accentText}`}
                      >
                        {example.reading}
                      </div>
                      <div className="mt-2 text-sm leading-6 text-stone-600">
                        {example.meaning}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-5 rounded-xl bg-white/70 p-4 text-sm text-stone-500">
                No example words have been added yet.
              </div>
            )}

            <div className="mt-5 text-center text-sm font-bold text-stone-500">
              Click again to show the kanji only
            </div>
          </div>
        )}
      </button>

      <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
        <button
          type="button"
          onClick={previous}
          className={`rounded-xl border px-3 py-3 text-sm font-bold transition sm:px-5 ${theme.outlineButton}`}
        >
          Previous
        </button>

        <button
          type="button"
          onClick={toggleCard}
          className={`rounded-xl px-3 py-3 text-sm font-bold transition sm:px-5 ${theme.primaryButton}`}
        >
          {flipped ? "Show Kanji" : "Show Answer"}
        </button>

        <button
          type="button"
          onClick={next}
          className={`rounded-xl border px-3 py-3 text-sm font-bold transition sm:px-5 ${theme.outlineButton}`}
        >
          Next
        </button>
      </div>

      <p className="mt-4 text-center text-xs leading-5 text-stone-500">
        Keyboard: left arrow previous / Space flip / right arrow next
      </p>
    </section>
  );
}
