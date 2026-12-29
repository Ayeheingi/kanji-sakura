"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import SiteHeader from "../components/SiteHeader";
import Text, { ChapterOptions, useText } from "../components/Text";
import { isSubmitKey, meaningMatches, readingMatches } from "../data/answers";
import { useDays, useToday, type Days } from "../data/days";
import { lookalikeWords } from "../data/lookalikes";
import { usePlan, wordsToLearn, type Plan } from "../data/plan";
import { dueWords, useReviews, type Reviews } from "../data/reviews";
import { altReadings } from "../data/altReadings";
import { jlptLevels, type JLPTLevel } from "../data/kanjiData";
import { kanjiHref, kanjiList } from "../data/kanjiList";
import { levelThemes } from "../data/levelThemes";
import { wordsByLevel, type LevelWord, type WordLevel } from "../data/levelWords";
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

// today = the words of the study plan, due = words to review again
type Source = "all" | "mistakes" | "today" | "due";

type Settings = {
  level: WordLevel;
  mode: QuizMode;
  chapter: number; // 0 = all chapters
  shuffled: boolean;
  source: Source;
};

type Question = {
  key: string;
  text: string;
  chapter: number;
  hint?: string;
  choices?: string[];
  answer: string;
  href: string;
  isCorrect: (answer: string) => boolean;
};

const modes: { value: QuizMode; label: UiKey }[] = [
  { value: "word-reading", label: "modeReading" },
  { value: "word-meaning", label: "modeMeaning" },
  { value: "kanji-choice", label: "modeChoice" },
  { value: "kanji-meaning", label: "modeKanji" },
];

type Saved = {
  progress: Progress;
  reviews: Reviews;
  plan: Plan | null;
  days: Days;
  today: string;
};

function getWords({ level, source }: Settings, saved: Saved): LevelWord[] {
  if (source === "due") {
    return dueWords(saved.reviews, saved.today);
  }

  if (source === "today" && saved.plan) {
    const done = saved.days[saved.today]?.length ?? 0;
    const missing = saved.plan.perDay - done;
    // The target is reached: offer a small extra round.
    const count = missing > 0 ? missing : 5;
    return wordsToLearn(saved.plan, saved.progress).slice(0, count);
  }

  return wordsByLevel[level];
}

function getQuestions(settings: Settings, saved: Saved): Question[] {
  const { level, mode } = settings;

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

  return getWords(settings, saved).map((word) => ({
    key: wordKey(mode, word),
    text: mode === "kanji-choice" ? word.reading : word.word,
    hint: mode === "kanji-choice" ? word.meaning : undefined,
    choices:
      mode === "kanji-choice"
        ? shuffle([
            word.word,
            ...lookalikeWords(word.word, word.sourceKanji ?? "").slice(0, 3),
          ])
        : undefined,
    chapter: word.chapter ?? 1,
    answer:
      mode === "word-reading"
        ? word.reading
        : mode === "kanji-choice"
          ? word.word
          : word.meaning,
    href: `/words/${word.slug}`,
    isCorrect: (answer) =>
      mode === "kanji-choice"
        ? answer === word.word
        : mode === "word-reading"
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

function buildRound(settings: Settings, saved: Saved) {
  const questions = getQuestions(settings, saved).filter((question) =>
    settings.source === "mistakes"
      ? saved.progress[question.key] === false
      : settings.source !== "all" ||
        settings.chapter === 0 || question.chapter === settings.chapter,
  );

  return settings.shuffled ? shuffle(questions) : questions;
}

const sources: Source[] = ["mistakes", "today", "due"];

function getSettings(params: URLSearchParams): Settings {
  const level = params.get("level");
  const mode = params.get("mode");

  return {
    level: jlptLevels.includes(level as JLPTLevel) ? (level as WordLevel) : "N5",
    mode: modes.find((item) => item.value === mode)?.value ?? "word-reading",
    chapter: 0,
    shuffled: true,
    source:
      params.get("review") === "1"
        ? "mistakes"
        : (sources.find((item) => item === params.get("source")) ?? "all"),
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
  const reviews = useReviews();
  const plan = usePlan();
  const days = useDays();
  const today = useToday();
  const saved = { progress, reviews, plan, days, today };
  const [settings, setSettings] = useState(initial);
  const [round, setRound] = useState(() => buildRound(initial, saved));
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
  const due = dueWords(reviews, today).length;

  function start(changes: Partial<Settings> = {}) {
    const next = { ...settings, ...changes };
    setSettings(next);
    setRound(buildRound(next, saved));
    setIndex(0);
    setAnswer("");
    setChecked(false);
    setAccepted(false);
    setScore({ right: 0, total: 0 });
  }

  function checkAnswer(value = answer) {
    if (!question || !value.trim() || checked) {
      return;
    }

    const correct = question.isCorrect(value);
    setAnswer(value);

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
            {settings.source === "mistakes"
              ? text("mistakesOnly", { n: mistakes })
              : settings.source === "due"
                ? text("dueToday", { n: due })
                : settings.source === "today"
                  ? text("todaysRound")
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
                start({ level: value, chapter: 0, source: "all" })
              }
            />
            <Choices
              label={text("quizType")}
              options={modes.map((item) => ({
                value: item.value,
                label: text(item.label),
              }))}
              value={mode}
              onChange={(value) =>
                start(
                  settings.source === "mistakes" || value === "kanji-meaning"
                    ? { mode: value, source: "all" }
                    : { mode: value },
                )
              }
            />
            <Choices
              label={text("questions")}
              options={[
                { value: "all", label: text("allQuestions") },
                {
                  value: "mistakes",
                  label: text("mistakesOnly", { n: mistakes }),
                },
                { value: "due", label: text("dueToday", { n: due }) },
                ...(plan
                  ? [{ value: "today" as const, label: text("todaysRound") }]
                  : []),
              ]}
              value={settings.source}
              onChange={(value: Source) =>
                start({
                  source: value,
                  mode:
                    mode === "kanji-meaning" && (value === "due" || value === "today")
                      ? "word-reading"
                      : mode,
                })
              }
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
            {settings.source === "all" ? (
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
              <p className="mt-5 text-5xl font-black leading-tight text-stone-950 md:text-8xl">
                {question.text}
              </p>
              {question.hint ? (
                <p className="mt-3 text-lg font-bold leading-8 text-stone-600">
                  {question.hint}
                </p>
              ) : null}
            </div>

            <div className={`mt-4 rounded-2xl border p-5 ${theme.panel}`}>
              {question.choices ? (
                <fieldset disabled={checked}>
                  <legend className="text-sm font-black text-stone-500">
                    {text("pickKanji")}
                  </legend>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    {question.choices.map((choice) => (
                      <button
                        key={choice}
                        type="button"
                        onClick={() => checkAnswer(choice)}
                        className={`rounded-2xl border-2 px-2 py-4 text-3xl font-black transition ${
                          checked && choice === question.answer
                            ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                            : checked && choice === answer
                              ? "border-amber-500 bg-amber-50 text-amber-900"
                              : "border-rose-200 bg-white text-stone-950 hover:bg-rose-50"
                        }`}
                      >
                        {choice}
                      </button>
                    ))}
                  </div>
                </fieldset>
              ) : (
              <>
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
              </>
              )}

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

              {checked && !correct && (mode === "word-meaning" || mode === "kanji-meaning") ? (
                <button
                  type="button"
                  onClick={acceptAnswer}
                  className={`mt-3 rounded-lg border px-4 py-3 text-sm font-black ${theme.outlineButton}`}
                >
                  {text("countAsRight")}
                </button>
              ) : null}

              <div className="mt-5 grid grid-cols-2 gap-3">
                {!question.choices || checked ? (
                <button
                  type="button"
                  disabled={!checked && !answer.trim()}
                  onClick={checked ? nextQuestion : () => checkAnswer()}
                  className={`rounded-xl px-5 py-4 text-lg font-black transition disabled:cursor-not-allowed disabled:opacity-50 ${theme.primaryButton} ${checked ? "col-span-2" : ""}`}
                >
                  {text(checked ? "next" : "check")}
                </button>
                ) : null}
                {!checked ? (
                  <button
                    type="button"
                    onClick={nextQuestion}
                    className={`rounded-xl border px-5 py-4 text-lg font-black transition ${theme.outlineButton} ${question.choices ? "col-span-2" : ""}`}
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
              {text(
                round.length
                  ? "finished"
                  : settings.source === "due"
                    ? "noDue"
                    : "noMistakes",
              )}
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
                  onClick={() => start({ source: "mistakes" })}
                  className={`rounded-xl px-5 py-4 font-black ${theme.primaryButton}`}
                >
                  {text("reviewMistakes", { n: mistakes })}
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => start({ source: "all" })}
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
