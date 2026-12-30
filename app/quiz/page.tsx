"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import BookmarkButton from "../components/BookmarkButton";
import NoteEditor from "../components/NoteEditor";
import Meaning from "../components/Meaning";
import RememberLevel from "../components/RememberLevel";
import SiteHeader from "../components/SiteHeader";
import WordFacts from "../components/WordFacts";
import Text, { ChapterOptions, useText } from "../components/Text";
import { useBookmarks } from "../data/bookmarks";
import { useCollections } from "../data/collections";
import { isSubmitKey } from "../data/answers";
import { isPassed, saveTest, share, testKey, TEST_SIZE, useTests } from "../data/chapterTests";
import { newWords, useDays, useToday, type Days } from "../data/days";
import { useCurrentLevel } from "../data/level";
import { difficultWords, useDifficult } from "../data/difficult";
import { wordItem } from "../data/itemKeys";
import { openMistakes, useMistakes } from "../data/mistakes";
import { itemOfQuestion, notebookItems, wordsOfItems, type NotebookData } from "../data/notebook";
import { useNotes } from "../data/notes";
import { newToday, newWordsOf, targetOn, usePlan, wordsToLearn, type Plan } from "../data/plan";
import { dueWords, useReviews, type Reviews } from "../data/reviews";
import { canAsk, findWord, getQuestion, mixedKeys } from "../data/questions";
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
  isLearned,
  kanjiKey,
  questionKeys,
  quizModes,
  readBefore,
  saveResult,
  useProgress,
  wordKey,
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
  type RoundMode,
  type Settings,
  type Source,
} from "../data/quizRound";
import { weakerSkill, useSkills } from "../data/skills";
import { useSentences } from "../data/sentences";
import { useSettings } from "../data/settings";
import type { UiKey } from "../data/uiText";

const modes: { value: RoundMode; label: UiKey }[] = [
  { value: "mixed", label: "modeMixed" },
  { value: "word-reading", label: "modeReading" },
  { value: "word-meaning", label: "modeMeaning" },
  { value: "reading-choice", label: "modeReadingChoice" },
  { value: "meaning-choice", label: "modeMeaningChoice" },
  { value: "kanji-choice", label: "modeChoice" },
  { value: "sentence-fill", label: "modeSentence" },
  { value: "kanji-meaning", label: "modeKanji" },
];

// Picking from four can be a guess, so only typed answers move a review on.
// "mixed" asks the reading or the meaning, whichever the learner knows less.
const dueModes: RoundMode[] = ["mixed", "word-reading", "word-meaning"];

const choiceTitles: Partial<Record<QuizMode, UiKey>> = {
  "reading-choice": "pickReading",
  "meaning-choice": "pickMeaning",
  "kanji-choice": "pickKanji",
  "sentence-fill": "pickWord",
};

type Saved = NotebookData & {
  reviews: Reviews;
  plan: Plan | null;
  days: Days;
  today: string;
};

function getWords({ level, mode, source, kanji }: Settings, saved: Saved): LevelWord[] {
  const words = wordsByLevel[level];

  switch (source) {
    case "studied":
      return words.filter((word) => isLearned(saved.progress, word));
    case "difficult":
      return difficultWords(saved.difficult, saved.progress, words);
    case "saved":
      return words.filter(
        (word) =>
          wordItem(word) in saved.bookmarks || `kanji:${word.sourceKanji}` in saved.bookmarks,
      );
    case "picked":
      return words.filter((word) => kanji.includes(word.sourceKanji ?? "-"));
  }

  if (source === "notebook") {
    return wordsOfItems(notebookItems(kanji, saved));
  }

  if (source === "due") {
    return dueWords(saved.reviews, saved.today);
  }

  // The daily exercises ask only what was studied today, at any level.
  if (source === "today" && mode === "mixed") {
    return newWords(saved.days, saved.today, allLevelWords);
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
    const missing = targetOn(saved.plan, saved.today) - newToday(saved.plan, saved.days, saved.today);
    // The target is reached: offer a small extra round.
    const count = missing > 0 ? missing : 5;
    return wordsToLearn(saved.plan, saved.progress).slice(0, count);
  }

  return words;
}

// Every question that fits the settings, in the order it will be asked.
function getKeys(settings: Settings, saved: Saved): string[] {
  const { level, mode, source, chapter } = settings;
  const inChapter = (item: { chapter?: number }) =>
    source === "today" || source === "due" || source === "notebook" || chapter === 0 || (item.chapter ?? 1) === chapter;

  // The most urgent words come first, so these are never shuffled.
  if (source === "due") {
    return getWords(settings, saved).map((word, index) =>
      wordKey(
        mode !== "mixed"
          ? mode
          : weakerSkill(saved.skills[wordItem(word)], ["reading", "meaning"], index) === "reading"
            ? "word-reading"
            : "word-meaning",
        word,
      ),
    );
  }

  // Mistakes are asked again in the same way. Writing has its own page.
  if (source === "notebook" && mode === "mixed" && settings.kanji === "mistakes") {
    const wrong = openMistakes(saved.mistakes, saved.progress)
      .map(([key]) => key)
      .filter((key) => !key.startsWith("writing:") && getQuestion(key, "both"));
    return settings.shuffled ? shuffle(wrong) : wrong;
  }

  if (source === "mistakes") {
    const wrong = (mode === "mixed" ? quizModes : [mode])
      .flatMap((item) => questionKeys(level, item))
      .filter((key) => saved.progress[key] === false);
    return settings.shuffled ? shuffle(wrong) : wrong;
  }

  if (mode === "mixed") {
    const words = getWords(settings, saved).filter(inChapter);
    const keys = mixedKeys(settings.shuffled ? shuffle(words) : words);
    // A test asks each word once.
    return source === "test" ? keys.slice(0, Math.min(words.length, TEST_SIZE)) : keys;
  }

  const asked =
    mode === "kanji-meaning"
      ? kanjiList
          .filter((item) => item.level === level && inChapter(item))
          .map((item) => kanjiKey(item.kanji))
      : getWords(settings, saved)
          .filter((word) => inChapter(word) && canAsk(mode, word))
          .map((word) => wordKey(mode, word));

  return settings.shuffled ? shuffle(asked) : asked;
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
      source === "test"
        ? "mixed"
        : !mode || (source === "due" && !dueModes.includes(mode))
          ? "word-reading"
          : mode,
    chapter: Number(params.get("chapter")) || 0,
    shuffled: true,
    source,
    size: source === "test" ? TEST_SIZE : DEFAULT_SIZE,
    kanji: params.get("kanji") ?? "",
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
  const difficult = useDifficult();
  const bookmarks = useBookmarks();
  const tests = useTests();
  const mistakeList = useMistakes();
  const collections = useCollections();
  const notes = useNotes();
  const skills = useSkills();
  const saved = {
    mistakes: mistakeList,
    collections,
    notes,
    skills,
    progress, reviews, plan, days, today, difficult, bookmarks };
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
  const { level, mode, source, chapter } = settings;
  const isTest = source === "test";
  const readySource = source === "due" || source === "today" || source === "picked" || source === "notebook" || isTest;
  const theme = levelThemes[level];
  const length = roundLength(round);
  const key = index < length ? round.keys[round.from + index] : undefined;
  const { meaning: language } = useSettings();
  const askedWord = findWord(key?.slice(key.indexOf(":") + 1) ?? "");
  const sentences = useSentences(askedWord?.level ?? level);
  const sentence = askedWord && sentences?.[askedWord.word];
  const isWaiting = !sentences && Boolean(key?.startsWith("sentence-fill:"));
  const question = useMemo(
    () => (isWaiting ? null : getQuestion(key, language, sentence)),
    [isWaiting, key, language, sentence],
  );
  const correct = accepted || (question?.isCorrect(answer) ?? false);
  const mistakes = countMistakes(progress, level, mode);
  const due = dueWords(reviews, today).length;
  const left = questionsAfter(round);
  const nextLength = settings.size ? Math.min(settings.size, left) : left;
  const modeChoices = modes.filter(
    (item) => source !== "due" || dueModes.includes(item.value),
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
      wrong: right ? round.wrong : [...round.wrong, question.key],
    });
    saveResult(question.key, right, value);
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
      wrong: round.wrong.filter((item) => item !== question.key),
    });
    acceptResult(question.key, round.before);
  }

  function nextQuestion() {
    // In a test, a question left out was not known.
    const missed = isTest && !checked && question;
    const total = missed ? score.total + 1 : score.total;

    if (isTest && index + 1 === length) {
      saveTest(testKey(level, chapter), { right: score.right, total, day: today });
    }
    setRound({
      ...round,
      score: { ...score, total },
      wrong: missed ? [...round.wrong, question.key] : round.wrong,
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
      {source !== "due" && source !== "notebook" ? <RememberLevel level={level} /> : null}
      <div className="mx-auto max-w-4xl px-5 py-6 md:px-8">
        <header className="flex flex-wrap items-center justify-between gap-3 py-4">
          <h1 className={`text-3xl font-black md:text-5xl ${theme.text}`}>
            {text("quizTitle", { level })}
          </h1>
          <div className={`rounded-xl px-4 py-2 font-black ${theme.badge}`}>
            {text("score", score)}
          </div>
        </header>

        {isTest ? (
          <p className={`rounded-2xl border p-4 font-bold leading-7 ${theme.panel}`}>
            {text("chapterN", { n: chapter })}: {text("testRules")}
          </p>
        ) : (
        <details className={`rounded-2xl border p-4 ${theme.panel}`}>
          <summary className="cursor-pointer font-black text-stone-950">
            {level} / {text(modes.find((item) => item.value === mode)!.label)} /{" "}
            {source === "mistakes"
              ? text("mistakesOnly", { n: mistakes })
              : source === "due"
                ? text("dueToday", { n: due })
                : source === "today"
                  ? text("todaysRound")
                  : source === "notebook"
                    ? text("source_notebook")
                  : [
                      source === "all" ? "" : text(`source_${source}`),
                      chapter ? text("chapterN", { n: chapter }) : text("allChapters"),
                    ]
                      .filter(Boolean)
                      .join(" / ")}{" "}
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
                  source === "mistakes" || value === "kanji-meaning"
                    ? { mode: value, source: "all" }
                    : { mode: value },
                )
              }
            />
            <Choices
              label={text("questions")}
              options={[
                { value: "all", label: text("allQuestions") },
                { value: "studied", label: text("source_studied") },
                { value: "difficult", label: text("source_difficult") },
                { value: "saved", label: text("source_saved") },
                {
                  value: "mistakes",
                  label: text("mistakesOnly", { n: mistakes }),
                },
                { value: "due", label: text("dueToday", { n: due }) },
                ...(source === "notebook"
                  ? [{ value: "notebook" as const, label: text("source_notebook") }]
                  : []),
                ...(plan || source === "today"
                  ? [{ value: "today" as const, label: text("todaysRound") }]
                  : []),
              ]}
              value={source}
              onChange={(value: Source) =>
                start({
                  source: value,
                  mode:
                    (value === "due" && !dueModes.includes(mode)) ||
                    (value !== "all" && value !== "mistakes" && mode === "kanji-meaning")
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
            {source !== "due" ? (
            <Choices
              label={text("order")}
              options={[
                { value: "shuffled", label: text("shuffled") },
                { value: "order", label: text("inOrder") },
              ]}
              value={settings.shuffled ? "shuffled" : "order"}
              onChange={(value) => start({ shuffled: value === "shuffled" })}
            />
            ) : null}
            {!readySource && source !== "mistakes" ? (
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
        )}

        {question ? (
          <section className="mt-6">
            <div className="flex min-h-56 flex-col items-center justify-center rounded-3xl bg-white px-6 py-8 text-center">
              <p className="text-sm font-black text-stone-500">
                {text("nOfTotal", { n: index + 1, total: length })}
              </p>
              <p
                lang="ja"
                className={`mt-5 font-black text-stone-950 ${
                  question.mode === "sentence-fill"
                    ? "text-2xl leading-relaxed md:text-4xl"
                    : "text-5xl leading-tight md:text-8xl"
                }`}
              >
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
                    {text(choiceTitles[question.mode] ?? "pickKanji")}
                  </legend>
                  <div
                    className={`mt-3 grid gap-3 ${question.mode === "meaning-choice" ? "" : "grid-cols-2"}`}
                  >
                    {question.choices.map((choice) => (
                      <button
                        key={choice}
                        type="button"
                        onClick={() => checkAnswer(choice)}
                        className={`min-h-16 rounded-2xl border-2 px-3 py-3 font-black transition ${
                          question.mode === "meaning-choice"
                            ? "text-base leading-7"
                            : question.mode === "reading-choice"
                              ? "text-xl"
                              : "text-3xl"
                        } ${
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
                {text(question.mode === "word-reading" ? "typeReading" : "typeMeaning")}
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

              {checked && !correct && (question.mode === "word-meaning" || question.mode === "kanji-meaning") ? (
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
                <>
                <div className="mt-4 flex items-start justify-between gap-3 border-t border-rose-100 pt-4">
                  <div className="min-w-0">
                    {question.word ? <WordFacts word={question.word} /> : null}
                    <Link
                      href={question.href}
                      className={`mt-3 inline-block rounded-lg border px-3 py-2 text-sm font-black ${theme.outlineButton}`}
                    >
                      {text(question.word ? "wordDetail" : "kanjiDetail")}
                    </Link>
                  </div>
                  <BookmarkButton item={question.item} className="shrink-0" />
                </div>
                <div className="mt-3">
                  <NoteEditor key={question.key} item={question.item} />
                </div>
                </>
              ) : null}
            </div>
          </section>
        ) : isWaiting ? (
          <p role="status" className="mt-6 rounded-3xl bg-white px-6 py-12 text-center font-bold text-stone-600">
            {text("loading")}
          </p>
        ) : (
          <section className="mt-6 rounded-3xl bg-white px-6 py-12 text-center">
            <h2 className="text-3xl font-black leading-relaxed text-stone-950">
              {text(
                !length
                  ? source === "due"
                    ? "noDue"
                    : source === "mistakes"
                      ? "noMistakes"
                      : "nothingToAsk"
                  : !isTest
                    ? "finished"
                    : isPassed(score)
                      ? "testPassed"
                      : "testAgain",
              )}
            </h2>
            {length ? (
              <p className="mt-3 text-xl font-black text-rose-700">
                {text("score", score)}
              </p>
            ) : null}
            {isTest && length ? (
              <p className="mx-auto mt-3 max-w-md leading-7 text-stone-700">
                {text("testNote", {
                  n: Math.round(share(tests[testKey(level, chapter)] ?? score) * 100),
                })}
              </p>
            ) : null}
            {!length && source !== "due" && source !== "mistakes" ? (
              <Link
                href={`/study?level=${level}${chapter ? `&chapter=${chapter}` : ""}`}
                className={`mt-6 inline-block rounded-xl px-5 py-4 font-black ${theme.primaryButton}`}
              >
                {text("startLesson")}
              </Link>
            ) : null}
            {round.wrong.length ? (
              <div className="mt-6 text-left">
                <h3 className="font-black text-stone-950">
                  {text("wrongList", { n: round.wrong.length })}
                </h3>
                <ul className="mt-3 grid gap-2">
                  {[...new Set(round.wrong.map(itemOfQuestion))].map(
                    (question) => {
                      const item = question.slice(question.indexOf(":") + 1);
                      const word = findWord(item);
                      const kanji = question.startsWith("kanji:") ? findKanji(item) : undefined;
                      const href = kanji ? kanjiHref(kanji) : word ? `/words/${word.slug}` : "/search";
                      return (
                        <li key={question}>
                          <Link
                            href={href}
                            className="block rounded-2xl bg-rose-50 px-4 py-3 leading-7 hover:bg-rose-100"
                          >
                            <span className="text-xl font-black">{item}</span>{" "}
                            {!kanji && word ? (
                              <span className="font-bold text-rose-700">{word.reading}</span>
                            ) : null}
                            <span className="block text-stone-700">
                              <Meaning
                                of={kanji ? [kanji.meaningMM, kanji.meaning] : (word?.meanings ?? [])}
                              />
                            </span>
                          </Link>
                        </li>
                      );
                    },
                  )}
                </ul>
                <button
                  type="button"
                  onClick={() =>
                    setRound(
                      newRound(
                        { ...settings, source: isTest ? "studied" : source },
                        shuffle(round.wrong),
                      ),
                    )
                  }
                  className={`mt-4 w-full rounded-xl px-5 py-4 font-black ${theme.primaryButton}`}
                >
                  {text("retryWrong")}
                </button>
              </div>
            ) : null}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {nextLength > 0 ? (
                <button
                  type="button"
                  onClick={() =>
                    setRound(newRound(settings, round.keys, round.from + length))
                  }
                  className={`rounded-xl px-5 py-4 font-black ${round.wrong.length ? `border ${theme.outlineButton}` : theme.primaryButton}`}
                >
                  {text("nextRound", { n: nextLength })}
                </button>
              ) : null}
              {mistakes > 0 && !round.wrong.length && !isTest ? (
                <button
                  type="button"
                  onClick={() => start({ source: "mistakes" })}
                  className={`rounded-xl px-5 py-4 font-black ${nextLength > 0 ? `border ${theme.outlineButton}` : theme.primaryButton}`}
                >
                  {text("reviewMistakes", { n: mistakes })}
                </button>
              ) : null}
              {chapter ? (
                <Link
                  href={`/chapter?level=${level}&chapter=${chapter}`}
                  className={`rounded-xl border px-5 py-4 font-black ${theme.outlineButton}`}
                >
                  {text("chapterPractice")}
                </Link>
              ) : null}
              {length || source === "due" || source === "mistakes" ? (
                <button
                  type="button"
                  onClick={() => start(source === "due" || source === "mistakes" ? { source: "all" } : {})}
                  className={`rounded-xl border px-5 py-4 font-black ${theme.outlineButton}`}
                >
                  {text("again")}
                </button>
              ) : null}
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
