import { addDays, dayKey, newWords, parseDay, type Days } from "./days";
import { wordLevels, wordsByLevel, type LevelWord, type WordLevel } from "./levelWords";
import { isLearned, type Progress } from "./progress";
import { createStore, isRecord } from "./store";

export type Plan = {
  level: WordLevel;
  perDay: number;
  weekdays: number[]; // 0 = Sunday
  exam: string; // the day of the exam, or "" for none
  // New words for each weekday, Sunday first, 0 = rest. perDay and weekdays say
  // the same in short, so an older version of the app can still read the plan.
  targets?: number[];
  // What was changed for one day only: { "2026-12-30": 0 }
  changes?: Record<string, number>;
};

export const MOST_PER_DAY = 100;
const isTarget = (value: unknown): value is number =>
  Number.isInteger(value) && Number(value) >= 0 && Number(value) <= MOST_PER_DAY;

export const everyDay = [0, 1, 2, 3, 4, 5, 6];

export const perDayChoices = [5, 10, 20, 30];

const store = createStore<Plan | null>("kanji-sakura-plan", null, (value) => {
  if (!isRecord(value) || !wordLevels.includes(value.level as WordLevel)) {
    return null;
  }

  const weekdays = Array.isArray(value.weekdays)
    ? value.weekdays.filter((day) => everyDay.includes(day))
    : [];

  return {
    level: value.level as WordLevel,
    perDay: perDayChoices.includes(value.perDay as number)
      ? (value.perDay as number)
      : 10,
    weekdays: weekdays.length ? weekdays : everyDay,
    exam:
      typeof value.exam === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value.exam)
        ? value.exam
        : "",
    ...(Array.isArray(value.targets) &&
    value.targets.length === 7 &&
    value.targets.every(isTarget) &&
    value.targets.some(Boolean)
      ? { targets: value.targets }
      : {}),
    ...(isRecord(value.changes)
      ? {
          changes: Object.fromEntries(
            Object.entries(value.changes).filter((entry): entry is [string, number] =>
              isTarget(entry[1]),
            ),
          ),
        }
      : {}),
  };
});

export const weekTargets = (plan: Plan) =>
  plan.targets ?? everyDay.map((day) => (plan.weekdays.includes(day) ? plan.perDay : 0));

// The new words of one day: its own change first, then its weekday.
export function targetOn(plan: Plan, day: string) {
  return plan.changes?.[day] ?? weekTargets(plan)[parseDay(day).getDay()];
}

// Sets the week, and the short form of it for older versions.
export function withTargets(plan: Plan, targets: number[]): Plan {
  const most = Math.max(...targets);
  return {
    ...plan,
    targets,
    weekdays: everyDay.filter((day) => targets[day] > 0),
    perDay: [...perDayChoices].reverse().find((choice) => choice <= most) ?? perDayChoices[0],
  };
}

// null takes the change back. Changes are kept for a while, so that a day off
// still counts as one later.
export function changeDay(day: string, target: number | null) {
  const plan = store.read();
  if (plan) {
    const { [day]: _old, ...rest } = plan.changes ?? {};
    void _old;
    const next = target === null ? rest : { ...rest, [day]: target };
    store.write({
      ...plan,
      changes: Object.fromEntries(
        Object.entries(next)
          .sort(([left], [right]) => left.localeCompare(right))
          .slice(-60),
      ),
    });
  }
}

export const usePlan = store.use;
export const readPlan = store.read;
export const savePlan = store.write;

export function wordsToLearn(plan: Plan, progress: Progress) {
  return wordsByLevel[plan.level].filter((word) => !isLearned(progress, word));
}

// Only new words of the plan's own level fill the daily target.
export function newToday(plan: Plan, days: Days, today: string) {
  return newWordsOf(plan.level, days, today).length;
}

export function newWordsOf(level: WordLevel, days: Days, today: string) {
  return newWords(days, today, wordsByLevel[level]);
}

export type StudyDay = { day: string; words: LevelWord[] };

// Shares the words that are left over the coming study days. Today only gets
// what is still missing from its target.
export function makeSchedule(
  plan: Plan,
  progress: Progress,
  today: string,
  doneToday: number,
  length: number,
) {
  const left = wordsToLearn(plan, progress);
  const days: StudyDay[] = [];
  let used = 0;
  let lastDay = today;

  for (let day = today; used < left.length; day = addDays(day, 1)) {
    const target = targetOn(plan, day);
    const count = day === today ? Math.max(0, target - doneToday) : target;
    if (count > 0) {
      const words = left.slice(used, used + count);
      used += words.length;
      lastDay = day;
      if (days.length < length) {
        days.push({ day, words });
      }
    }
  }

  return { days, lastDay, left: left.length };
}

// The JLPT is normally on the first Sunday of July and of December.
export function nextExams(today: string) {
  const year = parseDay(today).getFullYear();

  return [year, year + 1]
    .flatMap((item) => [6, 11].map((month) => new Date(item, month, 1)))
    .map((first) => {
      first.setDate(1 + ((7 - first.getDay()) % 7));
      return dayKey(first);
    })
    .filter((day) => day >= today)
    .slice(0, 2);
}

export function daysUntil(today: string, day: string) {
  return Math.round(
    (parseDay(day).getTime() - parseDay(today).getTime()) / 86_400_000,
  );
}

// How many words each study day needs for all of them to fit before the exam.
export function wordsPerDayFor(plan: Plan, left: number, today: string) {
  let studyDays = 0;
  for (let day = today; day < plan.exam; day = addDays(day, 1)) {
    studyDays += targetOn(plan, day) ? 1 : 0;
  }
  return studyDays ? Math.ceil(left / studyDays) : left;
}

// New words a day, rest days included, over the last two weeks. Nothing is said
// before there is a week to look at.
const LOOK_BACK = 14;

export function realPace(level: WordLevel, days: Days, today: string) {
  const first = Object.keys(days).sort()[0];
  if (!first || daysUntil(first, today) < 7) {
    return null;
  }
  const length = Math.min(LOOK_BACK, daysUntil(first, today));
  let words = 0;
  for (let back = 1; back <= length; back += 1) {
    words += newWordsOf(level, days, addDays(today, -back)).length;
  }
  return words / length;
}
