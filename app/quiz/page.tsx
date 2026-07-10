"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { jlptLevels, type JLPTLevel } from "../data/kanjiData";
import { levelThemes } from "../data/levelThemes";
import { wordsByLevel, type LevelWord, type WordLevel } from "../data/levelWords";

type Mode = "word-reading" | "word-meaning" | "kanji-meaning";

type KanjiQuestion = {
  kanji: string;
  chapter: number;
  meaning: string;
  meaningMM: string;
  words: LevelWord[];
};

const modes: { value: Mode; label: string; prompt: string }[] = [
  {
    value: "word-reading",
    label: "Word Reading",
    prompt: "Type the hiragana reading.",
  },
  {
    value: "word-meaning",
    label: "Word Meaning",
    prompt: "Type one English or Myanmar meaning.",
  },
  {
    value: "kanji-meaning",
    label: "Kanji Meaning",
    prompt: "Type the kanji meaning.",
  },
];

function normalize(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function splitMeanings(value: string) {
  return value
    .split(/[,\u3001/]/)
    .map(normalize)
    .filter(Boolean);
}

function getSelectedLevel(level?: string | null): WordLevel {
  if (level && jlptLevels.includes(level as JLPTLevel)) {
    return level as WordLevel;
  }

  return "N5";
}

function getInitialMode(value: string | null): Mode {
  if (value === "word-meaning" || value === "kanji-meaning") {
    return value;
  }

  return "word-reading";
}

function getKanjiQuestions(words: LevelWord[]) {
  const groups = new Map<string, KanjiQuestion>();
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

function meaningMatches(answer: string, meanings: string[]) {
  const value = normalize(answer);

  if (!value) {
    return false;
  }

  return meanings
    .flatMap((meaning) => [normalize(meaning), ...splitMeanings(meaning)])
    .filter(Boolean)
    .some((meaning) => meaning === value);
}

function QuizContent() {
  const searchParams = useSearchParams();
  const [level, setLevel] = useState<WordLevel>(
    getSelectedLevel(searchParams.get("level")),
  );
  const [mode, setMode] = useState<Mode>(getInitialMode(searchParams.get("mode")));
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  const theme = levelThemes[level];
  const wordItems = wordsByLevel[level];
  const kanjiItems = useMemo(() => getKanjiQuestions(wordItems), [wordItems]);
  const isWordMode = mode === "word-reading" || mode === "word-meaning";
  const total = isWordMode ? wordItems.length : kanjiItems.length;
  const safeIndex = total > 0 ? index % total : 0;
  const currentWord = wordItems[safeIndex];
  const currentKanji = kanjiItems[safeIndex];
  const currentMode = modes.find((item) => item.value === mode) ?? modes[0];

  const correct = useMemo(() => {
    if (!answer.trim()) {
      return false;
    }

    if (mode === "word-reading" && currentWord) {
      return normalize(answer) === normalize(currentWord.reading);
    }

    if (mode === "word-meaning" && currentWord) {
      return meaningMatches(answer, [currentWord.meaning, ...currentWord.meanings]);
    }

    if (mode === "kanji-meaning" && currentKanji) {
      return meaningMatches(answer, [currentKanji.meaning, currentKanji.meaningMM]);
    }

    return false;
  }, [answer, currentKanji, currentWord, mode]);

  function reset(nextLevel = level, nextMode = mode) {
    setLevel(nextLevel);
    setMode(nextMode);
    setIndex(0);
    setAnswer("");
    setChecked(false);
    setScore({ correct: 0, total: 0 });
  }

  function expectedAnswer() {
    if (mode === "word-reading" && currentWord) {
      return currentWord.reading;
    }

    if (mode === "word-meaning" && currentWord) {
      return currentWord.meaning;
    }

    if (mode === "kanji-meaning" && currentKanji) {
      return [currentKanji.meaning, currentKanji.meaningMM].filter(Boolean).join(" / ");
    }

    return "";
  }

  function checkAnswer() {
    if (!answer.trim() || checked || total === 0) {
      return;
    }

    setChecked(true);
    setScore((value) => ({
      correct: value.correct + (correct ? 1 : 0),
      total: value.total + 1,
    }));
  }

  function nextQuestion() {
    if (total === 0) {
      return;
    }

    setIndex((value) => (value + 1) % total);
    setAnswer("");
    setChecked(false);
  }

  const cardText = isWordMode ? currentWord?.word : currentKanji?.kanji;
  const cardSubText =
    mode === "word-reading"
      ? "Reading quiz"
      : mode === "word-meaning"
        ? "Meaning quiz"
        : `Chapter ${currentKanji?.chapter ?? 1}`;

  return (
    <main className={`min-h-screen ${theme.page}`}>
      <div className="mx-auto max-w-5xl px-5 py-6 md:px-8">
        <nav className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/70 bg-white/85 px-4 py-3 shadow-sm backdrop-blur">
          <Link href="/" className="text-lg font-black text-stone-950">
            Kanji Sakura
          </Link>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/learn?level=${level}`}
              className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-bold text-stone-800 transition hover:bg-stone-50"
            >
              Learn
            </Link>
            <Link
              href={`/practice?level=${level}`}
              className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-bold text-stone-800 transition hover:bg-stone-50"
            >
              Practice
            </Link>
            <Link
              href={`/words?level=${level}`}
              className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-bold text-stone-800 transition hover:bg-stone-50"
            >
              Words
            </Link>
          </div>
        </nav>

        <header className="py-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className={`text-sm font-black uppercase tracking-wide ${theme.accentText}`}>
                JLPT Test
              </p>
              <h1 className={`mt-2 text-4xl font-black md:text-6xl ${theme.text}`}>
                {level} Quiz
              </h1>
            </div>
            <div className={`rounded-xl px-4 py-3 text-lg font-black ${theme.badge}`}>
              Score {score.correct}/{score.total}
            </div>
          </div>
        </header>

        <section className={`rounded-2xl border p-4 ${theme.panel}`}>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm font-black uppercase text-stone-500">
                Level
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {jlptLevels.map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={level === item}
                    onClick={() => reset(item as WordLevel, mode)}
                    className={`rounded-lg px-4 py-2 text-sm font-black transition ${
                      level === item
                        ? levelThemes[item].primaryButton
                        : levelThemes[item].outlineButton
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-black uppercase text-stone-500">
                Quiz type
              </label>
              <div className="mt-2 flex flex-wrap gap-2 md:justify-end">
                {modes.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={mode === item.value}
                    onClick={() => reset(level, item.value)}
                    className={`rounded-lg px-4 py-2 text-sm font-black transition ${
                      mode === item.value
                        ? theme.primaryButton
                        : theme.outlineButton
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto mt-8 max-w-4xl">
          <div className="flex min-h-[360px] flex-col items-center justify-center rounded-3xl bg-white px-6 py-10 text-center shadow-[0_22px_70px_rgba(15,23,42,0.14)]">
            <div className="text-sm font-black uppercase tracking-wide text-stone-400">
              {level} / {cardSubText} / {safeIndex + 1} of {total}
            </div>
            <div className="mt-8 font-sans text-7xl font-black leading-tight text-black md:text-9xl">
              {cardText}
            </div>
            <div className={`mt-8 rounded-full px-4 py-2 text-sm font-black ${theme.badge}`}>
              {currentMode.prompt}
            </div>
          </div>

          <div className={`mt-6 rounded-2xl border p-5 ${theme.panel}`}>
            <label
              htmlFor="quiz-answer"
              className="block text-sm font-black uppercase text-stone-500"
            >
              Your answer
            </label>
            <input
              id="quiz-answer"
              value={answer}
              disabled={checked}
              autoComplete="off"
              onChange={(event) => {
                setAnswer(event.target.value);
                setChecked(false);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  if (checked) {
                    nextQuestion();
                  } else {
                    checkAnswer();
                  }
                }
              }}
              className={`mt-2 w-full rounded-xl border bg-white px-4 py-4 text-lg text-stone-950 outline-none disabled:bg-stone-100 ${theme.focus}`}
              placeholder={
                mode === "word-reading"
                  ? "Type hiragana"
                  : "Type English or Myanmar meaning"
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
                {correct ? "Correct" : `Answer: ${expectedAnswer()}`}
              </div>
            ) : null}

            <div className="mt-5 grid grid-cols-2 gap-4">
              {!checked ? (
                <button
                  type="button"
                  disabled={!answer.trim()}
                  onClick={checkAnswer}
                  className={`rounded-xl px-5 py-4 text-lg font-black transition disabled:cursor-not-allowed disabled:opacity-50 ${theme.primaryButton}`}
                >
                  Check
                </button>
              ) : (
                <button
                  type="button"
                  onClick={nextQuestion}
                  className={`rounded-xl px-5 py-4 text-lg font-black transition ${theme.primaryButton}`}
                >
                  Next
                </button>
              )}
              <button
                type="button"
                onClick={nextQuestion}
                className={`rounded-xl border px-5 py-4 text-lg font-black transition ${theme.outlineButton}`}
              >
                Skip
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {currentWord && isWordMode ? (
                <Link
                  href={`/words/${currentWord.slug}`}
                  className={`rounded-lg border px-3 py-2 text-sm font-black ${theme.outlineButton}`}
                >
                  Word Detail
                </Link>
              ) : null}
              {currentKanji && !isWordMode ? (
                <Link
                  href={`/learn/${level.toLowerCase()}/chapter/${currentKanji.chapter}`}
                  className={`rounded-lg border px-3 py-2 text-sm font-black ${theme.outlineButton}`}
                >
                  Chapter Detail
                </Link>
              ) : null}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function QuizPage() {
  return (
    <Suspense
      fallback={
        <main className={`min-h-screen ${levelThemes.N5.page}`}>
          <div className="mx-auto max-w-5xl px-5 py-6">
            <p className="font-bold text-stone-700">Loading quiz...</p>
          </div>
        </main>
      }
    >
      <QuizContent />
    </Suspense>
  );
}
