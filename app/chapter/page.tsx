"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import ChapterTitle from "../components/ChapterTitle";
import RememberLevel from "../components/RememberLevel";
import SiteHeader from "../components/SiteHeader";
import { useText } from "../components/Text";
import { useBookmarks } from "../data/bookmarks";
import { chapterTitles } from "../data/chapterTitles";
import { share, testKey, useTests } from "../data/chapterTests";
import { useToday } from "../data/days";
import { difficultWords, useDifficult } from "../data/difficult";
import { kanjiItem, wordItem } from "../data/itemKeys";
import { isKanjiStudied, kanjiOf } from "../data/lesson";
import { useCurrentLevel } from "../data/level";
import { wordLevels } from "../data/levelWords";
import { isLearned, useProgress } from "../data/progress";
import { dueWords, useReviews } from "../data/reviews";

const mainButton =
  "block w-full rounded-full bg-rose-700 px-6 py-4 text-center font-black text-white hover:bg-rose-800";
const lightButton =
  "flex min-h-14 items-center justify-center rounded-2xl border border-rose-200 bg-white px-4 py-2 text-center font-black hover:bg-rose-50";

function ChapterPractice() {
  const text = useText();
  const params = useSearchParams();
  const current = useCurrentLevel();
  const today = useToday();
  const progress = useProgress();
  const difficult = useDifficult();
  const bookmarks = useBookmarks();
  const reviews = useReviews();
  const tests = useTests();
  const [picked, setPicked] = useState("");

  const level =
    wordLevels.find((item) => item === params.get("level")) ?? (current || "N5");
  const last = chapterTitles[level]?.length ?? 1;
  const chapter = Math.min(Math.max(Math.trunc(Number(params.get("chapter"))) || 1, 1), last);

  const kanji = kanjiOf(level, chapter);
  const words = kanji.flatMap((item) => item.words);
  const studiedKanji = kanji.filter((item) => isKanjiStudied(progress, item));
  const studiedWords = words.filter((word) => isLearned(progress, word));
  const hard = difficultWords(difficult, progress, words);
  const saved = kanji.flatMap((item) =>
    item.words.filter((word) => kanjiItem(item) in bookmarks || wordItem(word) in bookmarks),
  );
  const inChapter = new Set(words.map(({ word }) => word));
  const due = dueWords(reviews, today).filter(({ word }) => inChapter.has(word)).length;
  const complete = studiedKanji.length === kanji.length;
  const result = tests[testKey(level, chapter)];
  const place = `level=${level}&chapter=${chapter}`;
  const quiz = (source: string) => `/quiz?mode=mixed&${place}&source=${source}`;
  const pickedWords = kanji
    .filter((item) => picked.includes(item.kanji))
    .reduce((sum, item) => sum + item.words.length, 0);

  return (
    <main className="sakura-page min-h-screen text-stone-950">
      <SiteHeader level={level} />
      <RememberLevel level={level} />
      <div className="mx-auto max-w-3xl px-5 py-6 md:py-10">
        <p className="font-black text-rose-700">
          {level} / {text("chapterN", { n: chapter })}
        </p>
        <h1 className="mt-1 text-3xl font-black leading-snug md:text-5xl">
          {text("chapterPractice")}
        </h1>
        <ChapterTitle
          level={level}
          chapter={chapter}
          className="mt-1 block text-lg font-bold text-stone-600"
        />

        <section className="mt-5 rounded-3xl border border-rose-200 bg-white p-5">
          <p className="font-black leading-7">
            {text("chapterStudiedOf", { n: studiedKanji.length, total: kanji.length })}
          </p>
          <progress
            aria-hidden="true"
            value={studiedKanji.length}
            max={kanji.length}
            className="sakura-progress mt-2 block h-3 w-full"
          />
          <p className="mt-2 leading-7 text-stone-700">
            {text("chapterWordsOf", { n: studiedWords.length, total: words.length })}
          </p>
          {due ? <p className="leading-7 text-stone-700">{text("dueInChapter", { n: due })}</p> : null}
          {result ? (
            <p className="leading-7 text-stone-700">
              {text("testBest", { n: Math.round(share(result) * 100) })}
            </p>
          ) : null}
        </section>

        <div className="mt-4 grid gap-3">
          {complete ? (
            <>
              <p className="font-bold leading-7">{text("testReady")}</p>
              <Link href={quiz("test")} className={mainButton}>
                {text("takeTest")}
              </Link>
              <Link href={quiz("studied")} className={lightButton}>
                {text("practiceStudied", { n: studiedWords.length })}
              </Link>
            </>
          ) : (
            <>
              <Link
                href={studiedWords.length ? quiz("studied") : `/study?${place}`}
                className={mainButton}
              >
                {studiedWords.length
                  ? text("practiceStudied", { n: studiedWords.length })
                  : text("startLesson")}
              </Link>
              {studiedWords.length ? (
                <Link href={`/study?${place}`} className={lightButton}>
                  {text("keepLearning")}
                </Link>
              ) : null}
            </>
          )}
          <div className="grid gap-3 sm:grid-cols-3">
            {hard.length ? (
              <Link href={quiz("difficult")} className={lightButton}>
                {text("practiceDifficult", { n: hard.length })}
              </Link>
            ) : null}
            {saved.length ? (
              <Link href={quiz("saved")} className={lightButton}>
                {text("practiceSaved", { n: saved.length })}
              </Link>
            ) : null}
            <Link href={`/write?${place}`} className={lightButton}>
              {text("writeTitle")}
            </Link>
            <Link href={quiz("all")} className={lightButton}>
              {text("practiceAll", { n: words.length })}
            </Link>
          </div>
          {!complete ? (
            <p className="leading-7 text-stone-600">
              {text("testLater", { n: kanji.length - studiedKanji.length })}
            </p>
          ) : null}
        </div>

        <details className="mt-6 rounded-3xl border border-rose-200 bg-white p-5">
          <summary className="cursor-pointer font-black">{text("pickKanjiHere")}</summary>
          <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-8">
            {kanji.map((item) => {
              const on = picked.includes(item.kanji);
              return (
                <button
                  key={item.kanji}
                  type="button"
                  lang="ja"
                  aria-pressed={on}
                  onClick={() =>
                    setPicked(on ? picked.replace(item.kanji, "") : picked + item.kanji)
                  }
                  className={`min-h-12 rounded-xl text-2xl font-black ${
                    on ? "bg-rose-700 text-white" : "bg-rose-50 text-stone-950"
                  }`}
                >
                  {item.kanji}
                </button>
              );
            })}
          </div>
          {picked ? (
            <Link
              href={`${quiz("picked")}&kanji=${encodeURIComponent(picked)}`}
              className={`mt-4 ${mainButton}`}
            >
              {text("practicePicked", { n: pickedWords })}
            </Link>
          ) : null}
        </details>

        <nav className="mt-6 grid grid-cols-2 gap-3">
          {chapter > 1 ? (
            <Link href={`/chapter?level=${level}&chapter=${chapter - 1}`} className={lightButton}>
              {text("previousChapter")}
            </Link>
          ) : (
            <span />
          )}
          {chapter < last ? (
            <Link href={`/chapter?level=${level}&chapter=${chapter + 1}`} className={lightButton}>
              {text("nextChapter")}
            </Link>
          ) : null}
        </nav>
      </div>
    </main>
  );
}

export default function ChapterPage() {
  return (
    <Suspense>
      <ChapterPractice />
    </Suspense>
  );
}
