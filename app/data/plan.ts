import { addDays, dayKey, newWords, parseDay, type Days } from "./days";
import { wordLevels, wordsByLevel, type LevelWord, type WordLevel } from "./levelWords";
import { isLearned, type Progress } from "./progress";
import { createStore, isRecord } from "./store";

export type Plan = {
  level: WordLevel;
  perDay: number;
  weekdays: number[]; // 0 = Sunday
  exam: string; // the day of the exam, or "" for none
};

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
  };
});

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
    if (!plan.weekdays.includes(parseDay(day).getDay())) {
      continue;
    }

    const count = day === today ? Math.max(0, plan.perDay - doneToday) : plan.perDay;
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
    studyDays += plan.weekdays.includes(parseDay(day).getDay()) ? 1 : 0;
  }
  return studyDays ? Math.ceil(left / studyDays) : left;
}
