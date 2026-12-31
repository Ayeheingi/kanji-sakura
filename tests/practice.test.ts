import { expect, test } from "vitest";
import { practiceState, readPractice, recordPractice } from "../app/data/practice";
import { isDone, sessionSteps, type SessionData } from "../app/data/session";
import { forToday, type Summary } from "../app/data/summary";
import { wordsByLevel } from "../app/data/levelWords";
import { writeSaved } from "../app/data/store";

const today = "2026-12-30";
const five = wordsByLevel.N1.slice(0, 5).map(({ word }) => `word-reading:${word}`);
const answer = (keys: string[], key: string, retry = false) =>
  recordPractice("exercises", today, keys, key, retry);
const state = () => practiceState(readPractice(today).exercises);

test("a round is completed only when every question is answered", () => {
  expect(state()).toBe("NOT_STARTED");
  five.slice(0, 4).forEach((key) => {
    answer(five, key);
    answer(five, key); // twice counts once
    expect(state()).toBe("IN_PROGRESS");
  });
  answer(five, five[4]);
  expect(state()).toBe("COMPLETED");
});

test("asking one wrong word again does not complete the round, skipped ones do count when asked", () => {
  answer(five, five[0]);
  answer([five[0]], five[0], true);
  expect(readPractice(today).exercises?.answered).toEqual([five[0]]);
  answer(["word-reading:other"], "word-reading:other", true);
  expect(state()).toBe("IN_PROGRESS");
  answer(five.slice(1), five[1], true);
  expect(readPractice(today).exercises).toEqual({ keys: five, answered: five.slice(0, 2) });
});

test("a completed round stays completed, and a new day starts with nothing", () => {
  answer(five.slice(0, 1), five[0]);
  answer(["word-reading:a", "word-reading:b"], "word-reading:a");
  expect(state()).toBe("COMPLETED");
  expect(readPractice("2026-12-31").exercises).toBeUndefined();
});

test("a damaged save is no practice", () => {
  writeSaved("kanji-sakura-practice", { day: today, exercises: { keys: [], answered: [1] } });
  expect(state()).toBe("NOT_STARTED");
});

test("the step of the day follows its own round, not other quizzes", () => {
  const words = wordsByLevel.N5.slice(0, 2);
  const summary: Summary = {
    day: today, view: "words", hideReadings: true, hideMeanings: false, onlyHard: false, shown: [], marks: {},
  };
  const step = () =>
    sessionSteps("normal", {
      plan: null, level: "N5", reviews: {}, mistakes: {}, tests: {}, explored: {},
      days: { [today]: words.map(({ word }) => `new:${word}`) },
      progress: Object.fromEntries(words.map(({ word }) => [`studied:${word}`, true])),
      // Both words were asked today in an ordinary quiz.
      skills: Object.fromEntries(words.map(({ word }) => [`word:${word}`, { reading: [0, 1, 20817, 0] }])),
      summary: forToday(summary, today), practice: readPractice(today),
    } as SessionData, today).find(({ name }) => name === "exercises")!;

  expect(step()).toMatchObject({ done: 0, total: 8 });
  answer(five, five[0]);
  expect(step()).toMatchObject({ done: 1, total: 5 });
  expect(isDone(step())).toBe(false);
});
