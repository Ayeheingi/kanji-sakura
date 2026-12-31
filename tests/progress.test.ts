import { expect, test, vi } from "vitest";
import { countDone, countReviews, countStreak, newWords, type Days } from "../app/data/days";
import { wordsByLevel } from "../app/data/levelWords";
import { makeSchedule, newToday, type Plan } from "../app/data/plan";
import {
  acceptResult,
  countKanjiKnown,
  countLearned,
  isLearned,
  readBefore,
  saveResult,
  setLearned,
  studyWords,
  type Progress,
} from "../app/data/progress";
import type { Reviews } from "../app/data/reviews";
import { readSaved, writeSaved } from "../app/data/store";

const today = "2026-12-30";
const n5 = wordsByLevel.N5;
const n1 = wordsByLevel.N1;
const plan: Plan = { level: "N5", perDay: 10, weekdays: [0, 1, 2, 3, 4, 5, 6], exam: "" };

const days = () => readSaved("kanji-sakura-days") as Days;
const progress = () => readSaved("kanji-sakura-progress") as Progress;
const reviews = () => readSaved("kanji-sakura-reviews") as Reviews;
const toDay = (day: number) => vi.setSystemTime(new Date(2026, 11, day, 10));

test("a mark, a kanji answer and an N1 word are one new N5 word", () => {
  setLearned(n5[0], true);
  saveResult("kanji-meaning:一", true);
  saveResult(`word-reading:${n1[0].word}`, true);

  expect(newToday(plan, days(), today)).toBe(1);
  expect(countDone(days(), today)).toBe(3);
  expect(countKanjiKnown(progress(), "N5")).toBe(1);
  expect(countLearned(progress(), n5)).toBe(1);

  const schedule = makeSchedule(plan, progress(), today, newToday(plan, days(), today), 7);
  expect(schedule.days[0].words).toHaveLength(9);
});

test("removing a mark corrects today's count", () => {
  n5.slice(0, 3).forEach((word) => setLearned(word, true));
  setLearned(n5[0], false);
  expect(newToday(plan, days(), today)).toBe(2);
});

test("repeating an answer raises no unique count", () => {
  for (let time = 0; time < 5; time += 1) {
    saveResult(`word-reading:${n5[0].word}`, true, "", true);
    saveResult(`word-meaning:${n5[0].word}`, true, "", true);
  }
  expect(newToday(plan, days(), today)).toBe(1);
  expect(countDone(days(), today)).toBe(1);
  expect(reviews()[n5[0].word]).toEqual({ step: 0, due: "2026-12-31" });
});

test("a guess is practice, and becomes a new word once it is typed", () => {
  saveResult(`kanji-choice:${n5[0].word}`, true);
  expect(newToday(plan, days(), today)).toBe(0);
  saveResult(`word-reading:${n5[0].word}`, true, "", true);
  expect(newToday(plan, days(), today)).toBe(1);
  expect(countDone(days(), today)).toBe(1);
});

test("a due review is counted as a review, not as a new word", () => {
  saveResult(`word-reading:${n5[0].word}`, true);
  toDay(31);
  saveResult(`word-reading:${n5[0].word}`, true);
  expect(countReviews(days(), "2026-12-31")).toBe(1);
  expect(newToday(plan, days(), "2026-12-31")).toBe(0);
  expect(reviews()[n5[0].word]).toEqual({ step: 1, due: "2027-01-03" });
});

test("an accepted answer continues from the step the word had", () => {
  const { word } = n5[0];
  const key = `word-meaning:${word}`;
  writeSaved("kanji-sakura-reviews", { [word]: { step: 4, due: "2026-12-29" } });
  writeSaved("kanji-sakura-progress", { [key]: true });

  const before = readBefore(key);
  saveResult(key, false);
  expect(reviews()[word].step).toBe(0);
  acceptResult(key, before);
  expect(reviews()[word]).toEqual({ step: 5, due: "2027-02-28" });
  expect(progress()[key]).toBe(true);
  expect(countReviews(days(), today)).toBe(1);
});

test("a wrong answer that is not accepted starts the word again", () => {
  const { word } = n5[0];
  writeSaved("kanji-sakura-reviews", { [word]: { step: 4, due: "2026-12-29" } });
  saveResult(`word-reading:${word}`, false);
  expect(reviews()[word]).toEqual({ step: 0, due: "2026-12-31", miss: 1 });
});

test("saves from before the kinds existed still count", () => {
  const old: Days = { "2026-12-29": ["x"], [today]: [n5[0].word, n5[1].word, "一"] };
  expect(newWords(old, today, n5)).toHaveLength(2);
  expect(countDone(old, today)).toBe(3);
  expect(countStreak(old, today, () => true)).toBe(2);
});

test("a word saved by an old and a new version is counted once", () => {
  const both: Days = { [today]: [n5[0].word, `new:${n5[0].word}`] };
  expect(newWords(both, today, n5)).toHaveLength(1);
  expect(countDone(both, today)).toBe(1);
});

test("a lesson makes its words new today and due tomorrow, once", () => {
  expect(studyWords(n5.slice(0, 2))).toBe(2);
  expect(studyWords(n5.slice(0, 3))).toBe(1);
  expect(newToday(plan, days(), today)).toBe(3);
  expect(countLearned(progress(), n5)).toBe(3);
  expect(reviews()[n5[0].word]).toEqual({ step: 0, due: "2026-12-31" });
});

test("a lesson never lowers a review step the word already had", () => {
  setLearned(n5[0], true);
  studyWords([n5[0]]);
  expect(reviews()[n5[0].word].step).toBe(2);
});

test("a right answer in an ordinary quiz makes a word learned, not one of today's new words", () => {
  const word = n5[3];
  saveResult(`word-reading:${word.word}`, true);
  expect(isLearned(progress(), word)).toBe(true);
  expect(newToday(plan, days(), today)).toBe(0);
  expect(days()[today]).toEqual([`practice:${word.word}`]);
});

test("a forgotten word stays learned and is never new again", () => {
  const word = n5[4];
  saveResult(`word-reading:${word.word}`, true, "", true);
  vi.setSystemTime(new Date(2026, 11, 31, 10));
  saveResult(`word-reading:${word.word}`, false);
  expect(isLearned(progress(), word)).toBe(true);
  saveResult(`word-reading:${word.word}`, true, "", true);
  expect(newToday(plan, days(), "2026-12-31")).toBe(0);
});

test("a word forgotten before this version does not count as new again", () => {
  const word = n5[5];
  writeSaved("kanji-sakura-progress", { [`word-reading:${word.word}`]: false });
  writeSaved("kanji-sakura-days", { "2026-12-01": [`new:${word.word}`] });
  saveResult(`word-reading:${word.word}`, true, "", true);
  expect(newToday(plan, days(), today)).toBe(0);
});

test("a right guess on an earlier day leaves the word new for its lesson", () => {
  const word = n5[6];
  writeSaved("kanji-sakura-days", { "2026-12-01": [`practice:${word.word}`] });
  expect(studyWords([word])).toBe(1);
  expect(newToday(plan, days(), today)).toBe(1);
});
