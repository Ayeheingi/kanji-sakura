import { isPassed, testKey, type TestResults } from "./chapterTests";
import { countReviews, dayNumber, type Days } from "./days";
import type { KanjiEntry } from "./kanjiList";
import { isKanjiStudied, kanjiOf } from "./lesson";
import type { WordLevel } from "./levelWords";
import type { Mistakes } from "./mistakes";
import { openMistakes } from "./mistakes";
import { newToday, targetOn, type Plan } from "./plan";
import { isLearned, mixedModes, type Progress } from "./progress";
import { dueWords, type Reviews } from "./reviews";
import { practiceState, type Practice, type PracticeName } from "./practice";
import { type Skill, type Skills } from "./skills";
import { createStore } from "./store";
import { studiedToday, type Summary } from "./summary";
import { allLevelWords } from "./levelWords";

// quick  = a short review of what was studied before
// normal = new words, summary, exercises and reviews
// deep   = all of that, and mistakes, writing and related kanji
export const sessionKinds = ["quick", "normal", "deep"] as const;
export type SessionKind = (typeof sessionKinds)[number];

const store = createStore<SessionKind>(
  "kanji-sakura-session",
  "normal",
  (value) => sessionKinds.find((kind) => kind === value) ?? "normal",
);
export const useSessionKind = store.use;
export const saveSessionKind = store.write;

export type StepName =
  | "review"
  | "recall"
  | "lesson"
  | "summary"
  | "exercises"
  | "mistakes"
  | "writing"
  | "relations"
  | "test";

// `done` of `total` today. A step with an `explore` item opens the side panel.
export type Step = { name: StepName; done: number; total: number; href: string; explore?: string };

export const isDone = (step: Step) => step.done >= step.total;

// Reviews in one day. What is left stays for tomorrow, so a pause never ends in
// a mountain of work.
const REVIEWS: Record<SessionKind, number> = { quick: 10, normal: 20, deep: 40 };
const ROUND = 10;
const RECALL = 10;
const WRITING = 5;
const RELATED = 3;
const NEW_WITHOUT_PLAN = 10;

export type SessionData = {
  plan: Plan | null;
  level: WordLevel;
  days: Days;
  progress: Progress;
  reviews: Reviews;
  skills: Skills;
  mistakes: Mistakes;
  tests: TestResults;
  summary: Summary;
  explored: Record<string, number>;
  practice: Practice;
};

export function dailyTarget({ plan }: SessionData, today: string) {
  return plan ? targetOn(plan, today) : NEW_WITHOUT_PLAN;
}

const askedOn = (skills: Skills, item: string, day: number, skill: Skill) =>
  skills[item]?.[skill]?.[2] === day;

// Only the round of the step itself moves it on, not any quiz about the words.
// Before it begins: the questions a mixed round about these words will have.
function roundSoFar(practice: Practice, name: PracticeName, words: number) {
  const round = practice[name];
  return practiceState(round) === "NOT_STARTED"
    ? { done: 0, total: Math.min(ROUND, words * mixedModes.length) }
    : { done: round!.answered.length, total: round!.keys.length };
}

// The steps of today, worked out from what was really done, so the session can
// be left and taken up again. Practice rounds are kept in practice.ts.
export function sessionSteps(kind: SessionKind, data: SessionData, today: string): Step[] {
  const { days, progress, reviews, skills, summary } = data;
  const level = data.plan?.level ?? data.level;
  const day = dayNumber(today);
  const steps: Step[] = [];

  const due = dueWords(reviews, today).length;
  const reviewed = countReviews(days, today);
  if (due || reviewed) {
    steps.push({
      name: "review",
      done: Math.min(reviewed, REVIEWS[kind]),
      total: Math.min(reviewed + due, REVIEWS[kind]),
      href: "/quiz?mode=mixed&source=due",
    });
  }

  if (kind === "quick") {
    const known = allLevelWords.filter((word) => isLearned(progress, word));
    if (known.length && !steps.length) {
      const inLevel = known.filter((word) => word.level === data.level);
      const words = inLevel.length ? inLevel : known;
      steps.push({
        name: "recall",
        ...roundSoFar(data.practice, "recall", words.length),
        href: `/quiz?mode=mixed&level=${words[0].level}&source=studied`,
      });
    }
    return steps;
  }

  const target = dailyTarget(data, today);
  const fresh = data.plan
    ? newToday(data.plan, days, today)
    : studiedToday(days, today).words.length;
  const levelLeft = kanjiOf(level).some((item) => !isKanjiStudied(progress, item));
  if (target && (levelLeft || fresh)) {
    steps.push({
      name: "lesson",
      done: levelLeft ? Math.min(fresh, target) : target,
      total: target,
      href: `/study?level=${level}`,
    });
  }

  const studied = studiedToday(days, today);
  const words = studied.words.map(({ word }) => `word:${word}`);
  const kanji = studied.kanji.map((item) => `kanji:${item.kanji}`);
  if (words.length) {
    const rows = summary.view === "words" ? words : kanji;
    steps.push({
      name: "summary",
      done: rows.filter((item) => item in summary.marks).length,
      total: rows.length,
      href: "/today",
    });
    steps.push({
      name: "exercises",
      ...roundSoFar(data.practice, "exercises", words.length),
      href: `/quiz?mode=mixed&level=${level}&source=today`,
    });
  }

  const ready = chapterToTest(data, studied.kanji);
  if (ready) {
    steps.push({
      name: "test",
      done: 0,
      total: 1,
      href: `/chapter?level=${ready.level}&chapter=${ready.chapter}`,
    });
  }

  if (kind === "deep") {
    const open = openMistakes(data.mistakes, progress).filter(([key]) => !key.startsWith("writing:"));
    const waiting = open.filter(([, mistake]) => mistake?.day !== today).length;
    if (open.length) {
      const total = Math.min(open.length, RECALL);
      steps.push({
        name: "mistakes",
        done: Math.max(0, total - waiting),
        total,
        href: "/quiz?mode=mixed&source=notebook&kanji=mistakes",
      });
    }
    if (kanji.length) {
      steps.push({
        name: "writing",
        done: Math.min(
          WRITING,
          Object.keys(skills).filter((item) => askedOn(skills, item, day, "writing")).length,
        ),
        total: Math.min(WRITING, kanji.length),
        href: "/write?today=1",
      });
      steps.push({
        name: "relations",
        done: Math.min(
          RELATED,
          Object.values(data.explored).filter((at) => isOnDay(at, today)).length,
        ),
        total: RELATED,
        href: "/today",
        explore: kanji[0],
      });
    }
  }
  return steps;
}

const isOnDay = (at: number, today: string) => {
  const date = new Date(at);
  const [year, month, day] = today.split("-").map(Number);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
};

// The chapter that was finished today and has no passed test yet.
function chapterToTest({ progress, tests }: SessionData, kanji: KanjiEntry[]) {
  return kanji.find(
    ({ level, chapter }, index) =>
      kanji.findIndex((other) => other.level === level && other.chapter === chapter) === index &&
      kanjiOf(level, chapter).every((item) => isKanjiStudied(progress, item)) &&
      !isPassed(tests[testKey(level, chapter)] ?? { right: 0, total: 0 }),
  );
}

// So many reviews wait that fewer new words are the better plan for today.
export const MANY_DUE = 40;
