import { isPassed, type TestResults } from "./chapterTests";
import { chapterTitles } from "./chapterTitles";
import { countDone, type Days } from "./days";
import { isKanjiStudied, kanjiOf } from "./lesson";
import { wordLevels, allLevelWords } from "./levelWords";
import { isFixed, type Mistakes } from "./mistakes";
import type { Progress } from "./progress";
import type { Reviews } from "./reviews";
import { countRemembered } from "./wordState";

// Counted from what was learned, never from pages opened or the same easy
// answer given again. Nothing can be lost by resting.
export const achievementNames = [
  "days", "reviews", "chapters", "tests", "fixed", "recall",
] as const;
export type AchievementName = (typeof achievementNames)[number];

const goals: Record<AchievementName, number[]> = {
  days: [1, 7, 30, 100, 300],
  reviews: [10, 100, 500, 2000, 5000],
  chapters: [1, 5, 15, 40, 80],
  tests: [1, 5, 15, 40, 80],
  fixed: [1, 10, 50, 150, 300],
  recall: [1, 50, 300, 1000, 3000],
};

export type Achievement = {
  name: AchievementName;
  count: number;
  petals: number; // goals reached, up to five
  next: number | null;
};

export function studiedChapters(progress: Progress) {
  return wordLevels.flatMap((level) =>
    (chapterTitles[level] ?? []).flatMap((_, index) => {
      const kanji = kanjiOf(level, index + 1);
      return kanji.length && kanji.every((item) => isKanjiStudied(progress, item))
        ? [`${level}-${index + 1}`]
        : [];
    }),
  ).length;
}

export const countAllReviews = (days: Days) =>
  Object.values(days).reduce(
    (sum, items) => sum + items.filter((entry) => entry.startsWith("review:")).length,
    0,
  );

export function achievements(data: {
  days: Days;
  progress: Progress;
  reviews: Reviews;
  tests: TestResults;
  mistakes: Mistakes;
}): Achievement[] {
  const { days, progress, reviews, tests, mistakes } = data;
  const counts: Record<AchievementName, number> = {
    days: Object.keys(days).filter((day) => countDone(days, day) > 0).length,
    reviews: countAllReviews(days),
    chapters: studiedChapters(progress),
    tests: Object.values(tests).filter(isPassed).length,
    fixed: Object.values(mistakes).filter(isFixed).length,
    recall: countRemembered(progress, reviews, allLevelWords),
  };
  return achievementNames.map((name) => ({
    name,
    count: counts[name],
    petals: goals[name].filter((goal) => counts[name] >= goal).length,
    next: goals[name].find((goal) => counts[name] < goal) ?? null,
  }));
}
