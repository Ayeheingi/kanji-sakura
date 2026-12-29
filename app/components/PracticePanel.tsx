"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { isSubmitKey, meaningMatches, readingMatches } from "../data/answers";
import { levelThemes } from "../data/levelThemes";
import type { LevelWord, WordLevel } from "../data/levelWords";

type PracticeKanji = {
  kanji: string;
  chapter: number;
  meaning: string;
  meaningMM: string;
  onyomi: string;
  kunyomi: string;
  words: LevelWord[];
};

type Props = {
  items: LevelWord[];
  level: WordLevel;
};

type TestField = "meaning" | "onyomi" | "kunyomi";

const fieldLabels: Record<TestField, string> = {
  meaning: "Meaning",
  onyomi: "On reading",
  kunyomi: "Kun reading",
};

function getPracticeItems(words: LevelWord[]) {
  const groups = new Map<string, PracticeKanji>();
  const hasChapters = words.some((word) => word.chapter);

  words.forEach((word, index) => {
    const kanji = word.sourceKanji ?? word.word[0];
    const chapter = hasChapters ? word.chapter ?? 1 : Math.floor(index / 20) + 1;

    if (!groups.has(kanji)) {
      groups.set(kanji, {
        kanji,
        chapter,
        meaning: word.sourceKanjiMeaning ?? "",
        meaningMM: word.sourceKanjiMeaningMM ?? "",
        onyomi: word.sourceKanjiOnyomi ?? "",
        kunyomi: word.sourceKanjiKunyomi ?? "",
        words: [],
      });
    }

    const group = groups.get(kanji);
    if (group && group.words.length < 4) {
      group.words.push(word);
    }
  });

  return Array.from(groups.values());
}

function expectedAnswer(item: PracticeKanji, field: TestField) {
  if (field === "meaning") {
    return [item.meaning, item.meaningMM].filter(Boolean).join(" / ");
  }

  return item[field] || "none";
}

function isCorrect(answer: string, item: PracticeKanji, field: TestField) {
  return field === "meaning"
    ? meaningMatches(answer, [item.meaning, item.meaningMM])
    : readingMatches(answer, item[field]);
}

export default function PracticePanel({ items, level }: Props) {
  const theme = levelThemes[level];
  const cards = useMemo(() => getPracticeItems(items), [items]);
  const chapters = useMemo(
    () =>
      Array.from(new Set(cards.map((card) => card.chapter))).sort(
        (left, right) => left - right,
      ),
    [cards],
  );

  const [chapter, setChapter] = useState<number | "ALL">("ALL");
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [chosenField, setField] = useState<TestField>("meaning");
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  const visibleCards = useMemo(() => {
    if (chapter === "ALL") {
      return cards;
    }

    return cards.filter((card) => card.chapter === chapter);
  }, [cards, chapter]);

  const safeIndex = visibleCards.length > 0 ? index % visibleCards.length : 0;
  const current = visibleCards[safeIndex];
  // Some kanji have no on or no kun reading, so there is nothing to type.
  const field: TestField = current?.[chosenField] ? chosenField : "meaning";
  const correct = current ? isCorrect(answer, current, field) : false;

  function resetAnswer() {
    setAnswer("");
    setChecked(false);
  }

  function chooseChapter(value: number | "ALL") {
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
  }

  if (!current) {
    return (
      <section className={`rounded-lg border p-5 ${theme.panel}`}>
        <h2 className={`text-2xl font-black ${theme.text}`}>No practice data</h2>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-4xl">
      <select
        value={chapter}
        onChange={(event) =>
          chooseChapter(
            event.target.value === "ALL" ? "ALL" : Number(event.target.value),
          )
        }
        className="w-full rounded-xl border border-stone-200 bg-white px-5 py-4 text-xl font-black text-stone-950 shadow-sm outline-none transition focus:border-stone-400"
        aria-label="Choose chapter"
      >
        <option value="ALL">All Chapters</option>
        {chapters.map((chapterNumber) => (
          <option key={chapterNumber} value={chapterNumber}>
            Chapter {chapterNumber}
          </option>
        ))}
      </select>

      {!revealed ? (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="mt-8 flex min-h-[430px] w-full flex-col items-center justify-center rounded-3xl bg-white px-6 py-10 text-center transition hover:shadow-[0_26px_80px_rgba(15,23,42,0.18)]"
        >
          <div className="text-sm font-black text-stone-400">
            {level} / Chapter {current.chapter}
          </div>
          <div className="mt-10 font-sans text-9xl font-black leading-none text-stone-950 md:text-[10rem]">
            {current.kanji}
          </div>
          <div className="mt-12 text-2xl font-black text-stone-500">
            Tap to show
          </div>
        </button>
      ) : (
        <div className="mt-8 flex min-h-[430px] w-full flex-col items-center justify-center rounded-3xl bg-white px-6 py-10 text-center">
        <div className="w-full max-w-2xl">
          <div className="text-4xl font-black leading-relaxed text-stone-800">
            音読み: {current.onyomi || "none"}
          </div>
          <div className="mt-2 text-4xl font-black leading-relaxed text-stone-800">
            訓読み: {current.kunyomi || "none"}
          </div>

          <h3 className="mt-8 text-3xl font-black text-stone-800">
            Meaning
          </h3>
          <p className="mt-4 text-3xl font-semibold leading-relaxed text-rose-700">
            {current.meaning || "No English meaning"}
          </p>
          <p className="text-2xl font-semibold leading-relaxed text-emerald-700">
            {current.meaningMM || "No Myanmar meaning"}
          </p>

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
                  {word.meaning}
                </div>
              </Link>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setRevealed(false)}
            className="mt-8 rounded-full bg-stone-100 px-5 py-3 text-base font-black text-stone-600"
          >
            Hide answer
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
          Prev
        </button>
        <button
          type="button"
          onClick={nextCard}
          className="rounded-xl border border-rose-200 bg-white px-5 py-4 text-lg font-black text-stone-950 transition hover:bg-rose-50"
        >
          Next
        </button>
      </div>

      <div className={`mt-8 rounded-2xl border p-5 ${theme.panel}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className={`text-sm font-black ${theme.accentText}`}>
              Practice test
            </p>
            <h3 className={`mt-1 text-2xl font-black ${theme.text}`}>
              Type and check
            </h3>
          </div>
          <div className={`rounded-lg px-3 py-2 text-sm font-black ${theme.badge}`}>
            Score {score.correct}/{score.total}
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
              {fieldLabels[item]}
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
          placeholder={
            field === "meaning" ? "Type English or Myanmar meaning" : "Type reading"
          }
        />

        {checked ? (
          <div
            className={`mt-4 rounded-xl border px-4 py-3 font-black ${
              correct
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-amber-200 bg-amber-50 text-amber-900"
            }`}
          >
            {correct ? "Correct" : `Answer: ${expectedAnswer(current, field)}`}
          </div>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={!answer.trim() || checked}
            onClick={checkAnswer}
            className={`rounded-xl px-5 py-3 font-black disabled:cursor-not-allowed disabled:opacity-50 ${theme.primaryButton}`}
          >
            Check
          </button>
          <button
            type="button"
            onClick={nextCard}
            className={`rounded-xl border px-5 py-3 font-black ${theme.outlineButton}`}
          >
            Next Card
          </button>
        </div>
      </div>
    </section>
  );
}
