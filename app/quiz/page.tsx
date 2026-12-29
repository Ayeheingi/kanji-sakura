"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import SiteHeader from "../components/SiteHeader";
import Text, { ChapterOptions, useText } from "../components/Text";
import { isSubmitKey, meaningMatches, readingMatches } from "../data/answers";
import { altReadings } from "../data/altReadings";
import { jlptLevels, type JLPTLevel } from "../data/kanjiData";
import { kanjiHref, kanjiList } from "../data/kanjiList";
import { levelThemes } from "../data/levelThemes";
import { wordsByLevel, type WordLevel } from "../data/levelWords";
import {
  countMistakes,
  kanjiKey,
  saveResult,
  useProgress,
  wordKey,
  type Progress,
  type QuizMode,
} from "../data/progress";
import type { UiKey } from "../data/uiText";

type Settings = {
  level: WordLevel;
  mode: QuizMode;
  chapter: number; // 0 = all chapters
  shuffled: boolean;
  mistakesOnly: boolean;
};

type Question = {
  key: string;
  text: string;
  chapter: number;
  answer: string;
  href: string;
  isCorrect: (answer: string) => boolean;
};

const modes: { value: QuizMode; label: UiKey }[] = [
  { value: "word-reading", label: "modeReading" },
  { value: "word-meaning", label: "modeMeaning" },
  { value: "kanji-meaning", label: "modeKanji" },
];

function getQuestions({ level, mode }: Settings): Question[] {
  if (mode === "kanji-meaning") {
    return kanjiList
      .filter((item) => item.level === level)
      .map((item) => ({
        key: kanjiKey(item.kanji),
        text: item.kanji,
        chapter: item.chapter,
        answer: [item.meaning, item.meaningMM].filter(Boolean).join(" / "),
        href: kanjiHref(item),
        isCorrect: (answer) =>
          meaningMatches(answer, [item.meaning, item.meaningMM]),
      }));
  }

  return wordsByLevel[level].map((word) => ({
    key: wordKey(mode, word),
    text: word.word,
    chapter: word.chapter ?? 1,
    answer: mode === "word-reading" ? word.reading : word.meaning,
    href: `/words/${word.slug}`,
    isCorrect: (answer) =>
      mode === "word-reading"
        ? readingMatches(
            answer,
            [word.reading, ...(altReadings[word.word] ?? [])].join("、"),
          )
        : meaningMatches(answer, word.meanings),
  }));
}

function shuffle<T>(items: T[]) {
  const result = [...items];

  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }

  return result;
}

function buildRound(settings: Settings, progress: Progress) {
  const questions = getQuestions(settings).filter((question) =>
    settings.mistakesOnly
      ? progress[question.key] === false
      : settings.chapter === 0 || question.chapter === settings.chapter,
  );

  return settings.shuffled ? shuffle(questions) : questions;
}

function getSettings(params: URLSearchParams): Settings {
  const level = params.get("level");
  const mode = params.get("mode");

  return {
    level: jlptLevels.includes(level as JLPTLevel) ? (level as WordLevel) : "N5",
    mode: modes.find((item) => item.value === mode)?.value ?? "word-reading",
    chapter: 0,
    shuffled: true,
    mistakesOnly: params.get("review") === "1",
  };
}

function Choices<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label}>
      <p className="text-sm font-black text-stone-500">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
            className={`rounded-lg px-4 py-2 text-sm font-black transition ${
              option.value === value
                ? "bg-rose-700 text-white hover:bg-rose-800"
                : "bg-rose-50 text-stone-950 hover:bg-rose-100"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function QuizContent({ initial }: { initial: Settings }) {
  const text = useText();
  const progress = useProgress();
  const [settings, setSettings] = useState(initial);
  const [round, setRound] = useState(() => buildRound(initial, progress));
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [score, setScore] = useState({ right: 0, total: 0 });

  const { level, mode } = settings;
  const theme = levelThemes[level];
  const question = round[index];
  const correct = accepted || (question?.isCorrect(answer) ?? false);
  const mistakes = countMistakes(progress, level, mode);

  function start(changes: Partial<Settings> = {}) {
    const next = { ...settings, ...changes };
    setSettings(next);
    setRound(buildRound(next, progress));
    setIndex(0);
    setAnswer("");
    setChecked(false);
    setAccepted(false);
    setScore({ right: 0, total: 0 });
  }

  function checkAnswer() {
    if (!question || !answer.trim() || checked) {
      return;
    }

    setChecked(true);
    setScore((value) => ({
      right: value.right + (correct ? 1 : 0),
      total: value.total + 1,
    }));
    saveResult(question.key, correct);
  }

  // Typed meanings can be right in many ways, so the learner has the last word.
  function acceptAnswer() {
    setAccepted(true);
    setScore((value) => ({ ...value, right: value.right + 1 }));
    saveResult(question.key, true);
  }

  function nextQuestion() {
    setAccepted(false);
    setIndex((value) => value + 1);
    setAnswer("");
    setChecked(false);
  }

  return (
    <main className={`min-h-screen ${theme.page}`}>
      <SiteHeader level={level} />
      <div className="mx-auto max-w-4xl px-5 py-6 md:px-8">
        <header className="flex flex-wrap items-center justify-between gap-3 py-4">
          <h1 className={`text-3xl font-black md:text-5xl ${theme.text}`}>
            {text("quizTitle", { level })}
          </h1>
          <div className={`rounded-xl px-4 py-2 font-black ${theme.badge}`}>
            {text("score", score)}
          </div>
        </header>

        <details className={`rounded-2xl border p-4 ${theme.panel}`}>
          <summary className="cursor-pointer font-black text-stone-950">
            {level} / {text(modes.find((item) => item.value === mode)!.label)} /{" "}
            {settings.mistakesOnly
              ? text("mistakesOnly", { n: mistakes })
              : settings.chapter
                ? text("chapterN", { n: settings.chapter })
                : text("allChapters")}
          </summary>
          <div className="mt-4 grid gap-5 md:grid-cols-2">
            <Choices
              label={text("chooseLevel")}
              options={jlptLevels.map((item) => ({ value: item, label: item }))}
              value={level}
              onChange={(value) =>
                start({ level: value, chapter: 0, mistakesOnly: false })
              }
            />
            <Choices
              label={text("quizType")}
              options={modes.map((item) => ({
                value: item.value,
                label: text(item.label),
              }))}
              value={mode}
              onChange={(value) => start({ mode: value, mistakesOnly: false })}
            />
            <Choices
              label={text("questions")}
              options={[
                { value: "all", label: text("allQuestions") },
                {
                  value: "mistakes",
                  label: text("mistakesOnly", { n: mistakes }),
                },
              ]}
              value={settings.mistakesOnly ? "mistakes" : "all"}
              onChange={(value) => start({ mistakesOnly: value === "mistakes" })}
            />
            <Choices
              label={text("order")}
              options={[
                { value: "shuffled", label: text("shuffled") },
                { value: "order", label: text("inOrder") },
              ]}
              value={settings.shuffled ? "shuffled" : "order"}
              onChange={(value) => start({ shuffled: value === "shuffled" })}
            />
            {!settings.mistakesOnly ? (
              <label className="block text-sm font-black text-stone-500 md:col-span-2">
                {text("chooseChapter")}
                <select
                  value={settings.chapter}
                  onChange={(event) =>
                    start({ chapter: Number(event.target.value) })
                  }
                  className="mt-2 w-full rounded-xl border border-rose-200 bg-white px-4 py-3 text-base font-black text-stone-950"
                >
                  <ChapterOptions level={level} />
                </select>
              </label>
            ) : null}
          </div>
        </details>

        {question ? (
          <section className="mt-6">
            <div className="flex min-h-56 flex-col items-center justify-center rounded-3xl bg-white px-6 py-8 text-center">
              <p className="text-sm font-black text-stone-500">
                {text("nOfTotal", { n: index + 1, total: round.length })}
              </p>
              <p className="mt-5 text-6xl font-black leading-tight text-stone-950 md:text-8xl">
                {question.text}
              </p>
            </div>

            <div className={`mt-4 rounded-2xl border p-5 ${theme.panel}`}>
              <label
                htmlFor="quiz-answer"
                className="block text-sm font-black text-stone-500"
              >
                {text(mode === "word-reading" ? "typeReading" : "typeMeaning")}
              </label>
              <input
                id="quiz-answer"
                value={answer}
                readOnly={checked}
                autoComplete="off"
                autoCapitalize="none"
                onChange={(event) => setAnswer(event.target.value)}
                onKeyDown={(event) => {
                  if (isSubmitKey(event)) {
                    event.preventDefault();
                    if (checked) {
                      nextQuestion();
                    } else {
                      checkAnswer();
                    }
                  }
                }}
                className={`mt-2 w-full rounded-xl border bg-white px-4 py-4 text-lg text-stone-950 outline-none read-only:bg-stone-100 ${theme.focus}`}
                placeholder={text("yourAnswer")}
              />

              <div aria-live="polite">
                {checked ? (
                  <p
                    className={`mt-4 rounded-xl border px-4 py-3 font-black leading-8 ${
                      correct
                        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                        : "border-amber-200 bg-amber-50 text-amber-900"
                    }`}
                  >
                    {correct
                      ? `${text("correct")} - ${question.answer}`
                      : text("answerIs", { answer: question.answer })}
                  </p>
                ) : null}
              </div>

              {checked && !correct && mode !== "word-reading" ? (
                <button
                  type="button"
                  onClick={acceptAnswer}
                  className={`mt-3 rounded-lg border px-4 py-3 text-sm font-black ${theme.outlineButton}`}
                >
                  {text("countAsRight")}
                </button>
              ) : null}

              <div className="mt-5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={!checked && !answer.trim()}
                  onClick={checked ? nextQuestion : checkAnswer}
                  className={`rounded-xl px-5 py-4 text-lg font-black transition disabled:cursor-not-allowed disabled:opacity-50 ${theme.primaryButton} ${checked ? "col-span-2" : ""}`}
                >
                  {text(checked ? "next" : "check")}
                </button>
                {!checked ? (
                  <button
                    type="button"
                    onClick={nextQuestion}
                    className={`rounded-xl border px-5 py-4 text-lg font-black transition ${theme.outlineButton}`}
                  >
                    {text("skip")}
                  </button>
                ) : null}
              </div>

              {checked ? (
                <Link
                  href={question.href}
                  className={`mt-4 inline-block rounded-lg border px-3 py-2 text-sm font-black ${theme.outlineButton}`}
                >
                  {text(mode === "kanji-meaning" ? "kanjiDetail" : "wordDetail")}
                </Link>
              ) : null}
            </div>
          </section>
        ) : (
          <section className="mt-6 rounded-3xl bg-white px-6 py-12 text-center">
            <h2 className="text-3xl font-black text-stone-950">
              {text(round.length ? "finished" : "noMistakes")}
            </h2>
            {round.length ? (
              <p className="mt-3 text-xl font-black text-rose-700">
                {text("score", score)}
              </p>
            ) : null}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {mistakes > 0 ? (
                <button
                  type="button"
                  onClick={() => start({ mistakesOnly: true })}
                  className={`rounded-xl px-5 py-4 font-black ${theme.primaryButton}`}
                >
                  {text("reviewMistakes", { n: mistakes })}
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => start({ mistakesOnly: false })}
                className={`rounded-xl border px-5 py-4 font-black ${theme.outlineButton}`}
              >
                {text("again")}
              </button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

function QuizFromAddress() {
  const params = useSearchParams();

  return (
    <QuizContent
      key={params.toString()}
      initial={getSettings(new URLSearchParams(params))}
    />
  );
}

export default function QuizPage() {
  return (
    <Suspense
      fallback={
        <main className={`min-h-screen ${levelThemes.N5.page}`}>
          <p className="p-6 font-bold text-stone-700">
            <Text k="loading" />
          </p>
        </main>
      }
    >
      <QuizFromAddress />
    </Suspense>
  );
}
