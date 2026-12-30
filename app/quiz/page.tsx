"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import RememberLevel from "../components/RememberLevel";
import SiteHeader from "../components/SiteHeader";
import Text, { ChapterOptions, useText } from "../components/Text";
import { isSubmitKey, meaningMatches, readingMatches } from "../data/answers";
import { useDays, useToday, type Days } from "../data/days";
import { useCurrentLevel } from "../data/level";
import { lookalikeWords } from "../data/lookalikes";
import { newToday, newWordsOf, usePlan, wordsToLearn, type Plan } from "../data/plan";
import { dueWords, useReviews, type Reviews } from "../data/reviews";
import { altReadings } from "../data/altReadings";
import { jlptLevels, type JLPTLevel } from "../data/kanjiData";
import { findKanji, kanjiHref, kanjiList } from "../data/kanjiList";
import { levelThemes } from "../data/levelThemes";
import {
  allLevelWords,
  wordsByLevel,
  type LevelWord,
  type WordLevel,
} from "../data/levelWords";
import {
  acceptResult,
  countMistakes,
  kanjiKey,
  readBefore,
  saveResult,
  useProgress,
  wordKey,
  type Progress,
  type QuizMode,
} from "../data/progress";
import {
  DEFAULT_SIZE,
  newRound,
  openRound,
  questionsAfter,
  roundLength,
  saveRound,
  sizes,
  sources,
  type Round,
  type Settings,
  type Source,
} from "../data/quizRound";
import { pickMeaning, useSettings, type MeaningChoice } from "../data/settings";
import type { UiKey } from "../data/uiText";

type Question = {
  key: string;
  text: string;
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

// Picking from four can be a guess, so only typed answers move a review on.
const typedWordModes: QuizMode[] = ["word-reading", "word-meaning"];

type Saved = {
  progress: Progress;
  reviews: Reviews;
  plan: Plan | null;
  days: Days;
  today: string;
};

const wordsByText = new Map(allLevelWords.map((word) => [word.word, word]));

function getWords({ level, source }: Settings, saved: Saved): LevelWord[] {
  if (source === "due") {
    return dueWords(saved.reviews, saved.today);
  }

  if (source === "today") {
    // First the words of today's lesson that were not answered right yet.
    const studied = newWordsOf(level, saved.days, saved.today).filter(
      (word) => !saved.progress[wordKey("word-reading", word)],
    );
    if (studied.length) {
      return studied;
    }
    if (!saved.plan) {
      return newWordsOf(level, saved.days, saved.today);
    }
    const missing = saved.plan.perDay - newToday(saved.plan, saved.days, saved.today);
    // The target is reached: offer a small extra round.
    const count = missing > 0 ? missing : 5;
    return wordsToLearn(saved.plan, saved.progress).slice(0, count);
  }

  return wordsByLevel[level];
}

// Every question that fits the settings, in the order it will be asked.
function getKeys(settings: Settings, saved: Saved): string[] {
  const { level, mode, source, chapter } = settings;
  const inChapter = (item: { chapter?: number }) =>
    source !== "all" || chapter === 0 || (item.chapter ?? 1) === chapter;
  const keys =
    mode === "kanji-meaning"
      ? kanjiList
          .filter((item) => item.level === level && inChapter(item))
          .map((item) => kanjiKey(item.kanji))
      : getWords(settings, saved)
          .filter(inChapter)
          .map((word) => wordKey(mode, word));
  const asked =
    source === "mistakes" ? keys.filter((key) => saved.progress[key] === false) : keys;

  return settings.shuffled ? shuffle(asked) : asked;
}

function getQuestion(key: string | undefined, language: MeaningChoice): Question | null {
  const [mode, item] = (key ?? "").split(":") as [QuizMode, string | undefined];
  if (!key || !item) {
    return null;
  }

  if (mode === "kanji-meaning") {
    const kanji = findKanji(item);
    return kanji
      ? {
          key,
          text: kanji.kanji,
          answer: pickMeaning([kanji.meaning, kanji.meaningMM], language).join(" / "),
          href: kanjiHref(kanji),
          isCorrect: (answer) =>
            meaningMatches(answer, [kanji.meaning, kanji.meaningMM]),
        }
      : null;
  }

  const word = wordsByText.get(item);
  if (!word) {
    return null;
  }

  const meaning = pickMeaning(word.meanings, language).join("; ");
  const base = { key, href: `/words/${word.slug}` };

  if (mode === "kanji-choice") {
    return {
      ...base,
      text: word.reading,
      hint: meaning,
      choices: shuffle([
        word.word,
        ...lookalikeWords(word.word, word.sourceKanji ?? "").slice(0, 3),
      ]),
      answer: word.word,
      isCorrect: (answer) => answer === word.word,
    };
  }

  return mode === "word-reading"
    ? {
        ...base,
        text: word.word,
        answer: word.reading,
        isCorrect: (answer) =>
          readingMatches(
            answer,
            [word.reading, ...(altReadings[word.word] ?? [])].join("、"),
          ),
      }
    : {
        ...base,
        text: word.word,
        answer: meaning,
        isCorrect: (answer) => meaningMatches(answer, word.meanings),
      };
}

function shuffle<T>(items: T[]) {
  const result = [...items];

  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }

  return result;
}

function getSettings(params: URLSearchParams, current: WordLevel | ""): Settings {
  const level = params.get("level");
  const mode = modes.find((item) => item.value === params.get("mode"))?.value;
  const source =
    params.get("review") === "1"
      ? "mistakes"
      : (sources.find((item) => item === params.get("source")) ?? "all");

  return {
    level: jlptLevels.includes(level as JLPTLevel)
      ? (level as WordLevel)
      : current || "N5",
    mode:
      !mode || (source === "due" && !typedWordModes.includes(mode))
        ? "word-reading"
        : mode,
    chapter: 0,
    shuffled: true,
    source,
    size: DEFAULT_SIZE,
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

function QuizContent({ initial, address }: { initial: Settings; address: string }) {
  const text = useText();
  const progress = useProgress();
  const reviews = useReviews();
  const plan = usePlan();
  const days = useDays();
  const today = useToday();
  const saved = { progress, reviews, plan, days, today };
  const [round, setRound] = useState<Round>(
    () => openRound(address, today) ?? newRound(initial, getKeys(initial, saved)),
  );

  // Leaving or reloading the page must not lose the place.
  useEffect(() => {
    if (today) {
      saveRound({ address, day: today, round });
    }
  }, [address, today, round]);

  const { settings, index, answer, checked, accepted, score } = round;
  const { level, mode } = settings;
  const theme = levelThemes[level];
  const length = roundLength(round);
  const key = index < length ? round.keys[round.from + index] : undefined;
  const { meaning: language } = useSettings();
  const question = useMemo(() => getQuestion(key, language), [key, language]);
  const correct = accepted || (question?.isCorrect(answer) ?? false);
  const mistakes = countMistakes(progress, level, mode);
  const due = dueWords(reviews, today).length;
  const left = questionsAfter(round);
  const nextLength = settings.size ? Math.min(settings.size, left) : left;
  const modeChoices = modes.filter(
    (item) => settings.source !== "due" || typedWordModes.includes(item.value),
  );

  function start(changes: Partial<Settings> = {}) {
    const next = { ...settings, ...changes };
    setRound(newRound(next, getKeys(next, saved)));
  }

  function checkAnswer(value = answer) {
    if (!question || !value.trim() || checked) {
      return;
    }

    const right = question.isCorrect(value);
    setRound({
      ...round,
      answer: value,
      checked: true,
      before: readBefore(question.key),
      score: { right: score.right + (right ? 1 : 0), total: score.total + 1 },
    });
    saveResult(question.key, right);
  }

  // Typed meanings can be right in many ways, so the learner has the last word.
  function acceptAnswer() {
    if (!question) {
      return;
    }
    setRound({
      ...round,
      accepted: true,
      score: { ...score, right: score.right + 1 },
    });
    acceptResult(question.key, round.before);
  }

  function nextQuestion() {
    setRound({
      ...round,
      index: index + 1,
      answer: "",
      checked: false,
      accepted: false,
      before: null,
    });
  }

  return (
    <main className={`min-h-screen ${theme.page}`}>
      <SiteHeader level={level} />
      {settings.source !== "due" ? <RememberLevel level={level} /> : null}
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
                : text("allChapters")}{" "}
            / {settings.size || text("allQuestions")}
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
              options={modeChoices.map((item) => ({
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
                    (value === "due" && !typedWordModes.includes(mode)) ||
                    (value === "today" && mode === "kanji-meaning")
                      ? "word-reading"
                      : mode,
                })
              }
            />
            <Choices
              label={text("roundSize")}
              options={sizes.map((item) => ({
                value: String(item),
                label: item ? String(item) : text("allQuestions"),
              }))}
              value={String(settings.size)}
              onChange={(value) => start({ size: Number(value) })}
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
                {text("nOfTotal", { n: index + 1, total: length })}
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
                onChange={(event) => setRound({ ...round, answer: event.target.value })}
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
                length
                  ? "finished"
                  : settings.source === "due"
                    ? "noDue"
                    : "noMistakes",
              )}
            </h2>
            {length ? (
              <p className="mt-3 text-xl font-black text-rose-700">
                {text("score", score)}
              </p>
            ) : null}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {nextLength > 0 ? (
                <button
                  type="button"
                  onClick={() =>
                    setRound(newRound(settings, round.keys, round.from + length))
                  }
                  className={`rounded-xl px-5 py-4 font-black ${theme.primaryButton}`}
                >
                  {text("nextRound", { n: nextLength })}
                </button>
              ) : null}
              {mistakes > 0 ? (
                <button
                  type="button"
                  onClick={() => start({ source: "mistakes" })}
                  className={`rounded-xl px-5 py-4 font-black ${nextLength > 0 ? `border ${theme.outlineButton}` : theme.primaryButton}`}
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
  const current = useCurrentLevel();
  const address = params.toString();

  return (
    <QuizContent
      key={address}
      address={address}
      initial={getSettings(new URLSearchParams(params), current)}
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
