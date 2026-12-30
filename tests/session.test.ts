import { expect, test } from "vitest";
import { achievements } from "../app/data/achievements";
import { addDays, countStreak, dayNumber } from "../app/data/days";
import { wordsByLevel } from "../app/data/levelWords";
import {
  changeDay, makeSchedule, readPlan, realPace, savePlan, targetOn, withTargets, wordsPerDayFor, type Plan,
} from "../app/data/plan";
import { isDone, sessionSteps, type SessionData } from "../app/data/session";
import { writeSaved } from "../app/data/store";
import { forToday, type Summary } from "../app/data/summary";

const today = "2026-12-30"; // a Wednesday
const old: Plan = { level: "N5", perDay: 10, weekdays: [1, 2, 3, 4, 5], exam: "" };
const words = wordsByLevel.N5;

test("a plan from before works the same", () => {
  expect(targetOn(old, today)).toBe(10);
  expect(targetOn(old, "2027-01-03")).toBe(0);
});

test("every weekday has its own target, 0 is a rest day", () => {
  const plan = withTargets(old, [10, 20, 20, 5, 5, 20, 0]);
  expect(plan).toMatchObject({ perDay: 20, weekdays: [0, 1, 2, 3, 4, 5] });
  const { days } = makeSchedule(plan, {}, today, 0, 5);
  expect(days.map(({ day, words: list }) => [day, list.length])).toEqual([
    ["2026-12-30", 5], ["2026-12-31", 5], ["2027-01-01", 20], ["2027-01-03", 10], ["2027-01-04", 20],
  ]);
});

test("a missed day moves the end, never the size of the next day", () => {
  const first = makeSchedule(old, {}, today, 0, 3);
  const later = makeSchedule(old, {}, "2027-01-06", 0, 3);
  expect(later.days[0].words).toEqual(first.days[0].words);
  expect(later.lastDay > first.lastDay).toBe(true);
});

test("a change for today leaves the week alone and keeps the streak", () => {
  savePlan({ ...old, weekdays: [0, 1, 2, 3, 4, 5, 6] });
  changeDay(today, 0);
  const plan = readPlan()!;
  expect(targetOn(plan, today)).toBe(0);
  expect(targetOn(plan, "2026-12-31")).toBe(10);
  const days = { "2026-12-29": ["new:一人"], "2026-12-31": ["new:二つ"] };
  expect(countStreak(days, "2026-12-31", (day) => targetOn(plan, day) > 0)).toBe(2);
  changeDay(today, null);
  expect(targetOn(readPlan()!, today)).toBe(10);
});

test("broken targets fall back to the plan from before", () => {
  writeSaved("kanji-sakura-plan", { ...old, targets: [0, 0, 0, 0, 0, 0, 0] });
  expect(targetOn(readPlan()!, today)).toBe(10);
});

test("the pace before an exam counts study days only", () => {
  expect(wordsPerDayFor({ ...old, exam: "2027-01-06" }, 50, today)).toBe(10);
});

test("the real pace needs a week of study days to look at", () => {
  expect(realPace("N5", { [today]: ["new:一人"] }, today)).toBeNull();
  const days = Object.fromEntries(
    Array.from({ length: 7 }, (_, index) => [addDays(today, -1 - index), [`new:${words[index].word}`, `new:${words[index + 10].word}`]]),
  );
  expect(realPace("N5", days, today)).toBe(2);
});

const empty: Summary = {
  day: today, view: "words", hideReadings: true, hideMeanings: false, onlyHard: false, shown: [], marks: {},
};
const data = (changes: Partial<SessionData> = {}): SessionData => ({
  plan: { ...old, perDay: 5 }, level: "N5", days: {}, progress: {}, reviews: {}, skills: {}, mistakes: {},
  tests: {}, summary: forToday(empty, today), explored: {}, ...changes,
});
const names = (kind: "quick" | "normal" | "deep", from: SessionData) =>
  sessionSteps(kind, from, today).filter((step) => !isDone(step)).map(({ name }) => name);

test("the day goes from review to lesson, summary and exercises", () => {
  expect(names("normal", data())).toEqual(["lesson"]);
  const due = { 一人: { step: 1, due: today } };
  expect(names("normal", data({ reviews: due }))).toEqual(["review", "lesson"]);

  const studied = words.slice(0, 5);
  const days = { [today]: studied.map(({ word }) => `new:${word}`) };
  const progress = Object.fromEntries(studied.map(({ word }) => [`studied:${word}`, true]));
  expect(names("normal", data({ days, progress }))).toEqual(["summary", "exercises"]);
  expect(names("deep", data({ days, progress }))).toEqual(["summary", "exercises", "writing", "relations"]);

  const marks = Object.fromEntries(studied.map(({ word }) => [`word:${word}`, "good" as const]));
  const skills = Object.fromEntries(
    studied.map(({ word }) => [`word:${word}`, { reading: [1, 0, dayNumber(today), 1] as [number, number, number, 1] }]),
  );
  expect(names("normal", data({ days, progress, skills, summary: { ...empty, marks } }))).toEqual([]);
});

test("many waiting reviews never become one mountain", () => {
  const reviews = Object.fromEntries(words.slice(0, 100).map(({ word }) => [word, { step: 1, due: today }]));
  const [review] = sessionSteps("normal", data({ reviews }), today);
  expect(review).toMatchObject({ name: "review", done: 0, total: 20 });
  expect(sessionSteps("quick", data({ reviews }), today)).toMatchObject([{ total: 10 }]);
});

test("a rest day asks for nothing new", () => {
  expect(names("normal", data({ plan: { ...old, changes: { [today]: 0 } } }))).toEqual([]);
});

test("flowers count what was learned, not repeated easy answers", () => {
  const base = { progress: {}, reviews: {}, tests: {}, mistakes: {} };
  const petals = (days: Record<string, string[]>) =>
    Object.fromEntries(achievements({ ...base, days }).map((item) => [item.name, item.count]));
  expect(petals({})).toEqual({ days: 0, reviews: 0, chapters: 0, tests: 0, fixed: 0, recall: 0 });
  expect(petals({ [today]: ["review:一人", "practice:二つ"], "2026-12-01": ["一人"] })).toMatchObject({ days: 2, reviews: 1 });
});
