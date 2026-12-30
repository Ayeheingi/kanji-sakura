"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { isSubmitKey, meaningMatches, readingMatches } from "../data/answers";
import { kanjiList, type KanjiEntry } from "../data/kanjiList";
import { kanjiOf } from "../data/lesson";
import { levelThemes } from "../data/levelThemes";
import type { WordLevel } from "../data/levelWords";
import {
  acceptResult,
  kanjiKey,
  readBefore,
  saveResult,
  type Before,
} from "../data/progress";
import type { UiKey } from "../data/uiText";
import { ChapterOptions, useText } from "./Text";
import Meaning, { MeaningIn } from "./Meaning";
import ViewSwitch from "./ViewSwitch";

type Props = {
  level: WordLevel;
  startChapter?: number;
  startKanji?: string;
};

type TestField = "meaning" | "onyomi" | "kunyomi";

const fieldLabels: Record<TestField, UiKey> = {
  meaning: "meaning",
  onyomi: "on",
  kunyomi: "kun",
};

function expectedAnswer(item: KanjiEntry, field: TestField) {
  if (field === "meaning") {
    return [item.meaning, item.meaningMM].filter(Boolean).join(" / ");
  }

  return item[field];
}

function isCorrect(answer: string, item: KanjiEntry, field: TestField) {
  return field === "meaning"
    ? meaningMatches(answer, [item.meaning, item.meaningMM])
    : readingMatches(answer, item[field]);
}

export default function PracticePanel({
  level,
  startChapter = 0,
  startKanji = "",
}: Props) {
  const text = useText();
  const theme = levelThemes[level];
  const [chapter, setChapter] = useState(startChapter); // 0 = all chapters
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      kanjiOf(level, startChapter).findIndex((item) => item.kanji === startKanji),
    ),
  );
  const [revealed, setRevealed] = useState(false);
  const [chosenField, setField] = useState<TestField>("meaning");
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [before, setBefore] = useState<Before | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  const visibleCards = useMemo(
    () =>
      kanjiList.filter(
        (card) =>
          card.level === level && (chapter === 0 || card.chapter === chapter),
      ),
    [chapter, level],
  );

  const safeIndex = visibleCards.length > 0 ? index % visibleCards.length : 0;
  const current = visibleCards[safeIndex];
  // Some kanji have no on or no kun reading, so there is nothing to type.
  const field: TestField = current?.[chosenField] ? chosenField : "meaning";
  const correct =
    accepted || (current ? isCorrect(answer, current, field) : false);

  function resetAnswer() {
    setAnswer("");
    setChecked(false);
    setAccepted(false);
  }

  function chooseChapter(value: number) {
    setChapter(value);
    setIndex(0);
    setRevealed(false);
    setScore({ correct: 0, total: 0 });
    resetAnswer();
  }

  function nextCard() {
    if (visibleCards.length === 0) {
      return;
    }

    setIndex((value) => (value + 1) % visibleCards.length);
    setRevealed(false);
    resetAnswer();
  }

  function previousCard() {
    if (visibleCards.length === 0) {
      return;
    }

    setIndex((value) => (value === 0 ? visibleCards.length - 1 : value - 1));
    setRevealed(false);
    resetAnswer();
  }

  function checkAnswer() {
    if (!current || !answer.trim() || checked) {
      return;
    }

    setChecked(true);
    setScore((value) => ({
      correct: value.correct + (correct ? 1 : 0),
      total: value.total + 1,
    }));
    if (field === "meaning") {
      setBefore(readBefore(kanjiKey(current.kanji)));
      saveResult(kanjiKey(current.kanji), correct, answer);
    }
  }

  function acceptAnswer() {
    setAccepted(true);
    setScore((value) => ({ ...value, correct: value.correct + 1 }));
    acceptResult(kanjiKey(current.kanji), before);
  }

  if (!current) {
    return null;
  }

  return (
    <section className="mx-auto max-w-4xl">
      {chapter ? (
        <div className="mb-4">
          <ViewSwitch view="cards" level={level} chapter={chapter} kanji={current.kanji} />
        </div>
      ) : null}
      <select
        value={chapter}
        onChange={(event) => chooseChapter(Number(event.target.value))}
        className="w-full rounded-xl border border-stone-200 bg-white px-5 py-4 text-xl font-black text-stone-950 shadow-sm outline-none transition focus:border-stone-400"
        aria-label={text("chooseChapter")}
      >
        <ChapterOptions level={level} />
      </select>

      {!revealed ? (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="mt-8 flex min-h-[430px] w-full flex-col items-center justify-center rounded-3xl bg-white px-6 py-10 text-center transition hover:shadow-[0_26px_80px_rgba(15,23,42,0.18)]"
        >
          <div className="text-sm font-black text-stone-500">
            {level} / {text("chapterN", { n: current.chapter })}
          </div>
          <div className="mt-10 font-sans text-9xl font-black leading-none text-stone-950 md:text-[10rem]">
            {current.kanji}
          </div>
          <div className="mt-12 text-2xl font-black text-stone-500">
            {text("tapToShow")}
          </div>
        </button>
      ) : (
        <div className="mt-8 flex min-h-[430px] w-full flex-col items-center justify-center rounded-3xl bg-white px-6 py-10 text-center">
        <div className="w-full max-w-2xl">
          <div className="text-2xl font-black leading-relaxed md:text-3xl text-stone-800">
            {text("on")}: {current.onyomi || text("none")}
          </div>
          <div className="mt-2 text-2xl font-black leading-relaxed md:text-3xl text-stone-800">
            {text("kun")}: {current.kunyomi || text("none")}
          </div>

          <h3 className="mt-8 text-3xl font-black text-stone-800">
            {text("meaning")}
          </h3>
          <MeaningIn language="en">
            <p className="mt-4 text-3xl font-semibold leading-relaxed text-rose-700">
              {current.meaning}
            </p>
          </MeaningIn>
          <MeaningIn language="my">
            <p className="text-2xl font-semibold leading-relaxed text-emerald-700">
              {current.meaningMM}
            </p>
          </MeaningIn>

          <div className="mx-auto mt-8 grid max-w-xl gap-4 text-left">
            {current.words.map((word) => (
              <Link
                key={word.slug}
                href={`/words/${word.slug}`}
                className="grid gap-x-3 rounded-xl px-4 py-2 transition hover:bg-stone-50 sm:grid-cols-[1fr_1fr]"
              >
                <div>
                  <div className="text-sm font-bold text-stone-500">
                    {word.reading}
                  </div>
                  <div className="text-3xl font-black text-stone-950">
                    {word.word}
                  </div>
                </div>
                <div className="self-end text-xl font-black leading-8 text-stone-950">
                  <Meaning of={word.meanings} />
                </div>
              </Link>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setRevealed(false)}
            className="mt-8 rounded-full bg-stone-100 px-5 py-3 text-base font-black text-stone-600"
          >
            {text("hideAnswer")}
          </button>
          </div>
        </div>
      )}

      <div className="mt-7 grid grid-cols-2 gap-5">
        <button
          type="button"
          onClick={previousCard}
          className="rounded-xl border border-rose-200 bg-white px-5 py-4 text-lg font-black text-stone-950 transition hover:bg-rose-50"
        >
          {text("previous")}
        </button>
        <button
          type="button"
          onClick={nextCard}
          className="rounded-xl border border-rose-200 bg-white px-5 py-4 text-lg font-black text-stone-950 transition hover:bg-rose-50"
        >
          {text("next")}
        </button>
      </div>

      <div className={`mt-8 rounded-2xl border p-5 ${theme.panel}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className={`mt-1 text-2xl font-black ${theme.text}`}>
              {text("typeAndCheck")}
            </h3>
          </div>
          <div className={`rounded-lg px-3 py-2 text-sm font-black ${theme.badge}`}>
            {text("score", { right: score.correct, total: score.total })}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {(Object.keys(fieldLabels) as TestField[]).map((item) => (
            <button
              key={item}
              type="button"
              disabled={!current[item]}
              aria-pressed={field === item}
              onClick={() => {
                setField(item);
                resetAnswer();
              }}
              className={`rounded-lg px-3 py-2 text-sm font-black transition disabled:cursor-not-allowed disabled:opacity-40 ${
                field === item ? theme.primaryButton : theme.outlineButton
              }`}
            >
              {text(fieldLabels[item])}
            </button>
          ))}
        </div>

        <input
          value={answer}
          readOnly={checked}
          onChange={(event) => {
            setAnswer(event.target.value);
            setChecked(false);
          }}
          onKeyDown={(event) => {
            if (isSubmitKey(event)) {
              event.preventDefault();
              if (checked) {
                nextCard();
              } else {
                checkAnswer();
              }
            }
          }}
          className={`mt-4 w-full rounded-xl border bg-white px-4 py-4 text-lg text-stone-950 outline-none read-only:bg-stone-100 ${theme.focus}`}
          aria-label={text(field === "meaning" ? "typeMeaning" : "typeReading")}
          placeholder={text(field === "meaning" ? "typeMeaning" : "typeReading")}
        />

        {checked ? (
          <div
            className={`mt-4 rounded-xl border px-4 py-3 font-black ${
              correct
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-amber-200 bg-amber-50 text-amber-900"
            }`}
          >
            {correct
              ? text("correct")
              : text("answerIs", { answer: expectedAnswer(current, field) })}
          </div>
        ) : null}

        {checked && !correct && field === "meaning" ? (
          <button
            type="button"
            onClick={acceptAnswer}
            className={`mt-3 rounded-lg border px-4 py-3 text-sm font-black ${theme.outlineButton}`}
          >
            {text("countAsRight")}
          </button>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={!answer.trim() || checked}
            onClick={checkAnswer}
            className={`rounded-xl px-5 py-3 font-black disabled:cursor-not-allowed disabled:opacity-50 ${theme.primaryButton}`}
          >
            {text("check")}
          </button>
          <button
            type="button"
            onClick={nextCard}
            className={`rounded-xl border px-5 py-3 font-black ${theme.outlineButton}`}
          >
            {text("next")}
          </button>
        </div>
      </div>
    </section>
  );
}
