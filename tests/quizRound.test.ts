import { expect, test } from "vitest";
import {
  newRound,
  openRound,
  questionsAfter,
  roundLength,
  saveRound,
  type Settings,
} from "../app/data/quizRound";
import { writeSaved } from "../app/data/store";

const settings: Settings = {
  level: "N1",
  mode: "word-reading",
  chapter: 0,
  shuffled: true,
  source: "all",
  size: 10,
  kanji: "",
};
const keys = Array.from({ length: 23 }, (_, index) => `word-reading:${index}`);

test("a long list is shared into rounds", () => {
  const first = newRound(settings, keys);
  expect([roundLength(first), questionsAfter(first)]).toEqual([10, 13]);
  const last = newRound(settings, keys, 20);
  expect([roundLength(last), questionsAfter(last)]).toEqual([3, 0]);
  expect(roundLength(newRound({ ...settings, size: 0 }, keys))).toBe(23);
});

test("only today's unfinished round from the same link is opened again", () => {
  const round = { ...newRound(settings, keys), index: 3 };
  saveRound({ address: "a", day: "2026-12-30", round });
  expect(openRound("a", "2026-12-30")).toEqual(round);
  expect(openRound("b", "2026-12-30")).toBeNull();
  expect(openRound("a", "2026-12-31")).toBeNull();
  saveRound({ address: "a", day: "2026-12-30", round: { ...round, index: 10 } });
  expect(openRound("a", "2026-12-30")).toBeNull();
});

test("a damaged save is ignored", () => {
  writeSaved("kanji-sakura-quiz", {
    address: "a",
    day: "2026-12-30",
    round: { settings, keys: "broken" },
  });
  expect(openRound("a", "2026-12-30")).toBeNull();
});
