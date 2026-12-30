import { expect, test } from "vitest";
import { savedOf, toggleBookmark } from "../app/data/bookmarks";
import { wordsByLevel } from "../app/data/levelWords";
import { studyWords, type Progress } from "../app/data/progress";
import type { Reviews } from "../app/data/reviews";
import { pickMeaning } from "../app/data/settings";
import { readSaved } from "../app/data/store";
import { countRemembered, wordState } from "../app/data/wordState";

const word = wordsByLevel.N5[0];
const saved = (name: string) => readSaved(`kanji-sakura-${name}`);

test("a bookmark never counts as studied", () => {
  toggleBookmark(`word:${word.word}`);
  toggleBookmark("kanji:一");
  expect(savedOf(saved("bookmarks") as Record<string, number>, "word")).toEqual([word.word]);
  expect([saved("progress"), saved("days"), saved("reviews")]).toEqual([{}, {}, {}]);
  toggleBookmark("kanji:一");
  expect(Object.keys(saved("bookmarks"))).toEqual([`word:${word.word}`]);
});

test("meanings follow the chosen language and are never empty", () => {
  const both = ["နှစ်ခု", "two things", "a pair"];
  expect(pickMeaning(both, "both")).toEqual(both);
  expect(pickMeaning(both, "my")).toEqual(["နှစ်ခု"]);
  expect(pickMeaning(both, "en")).toEqual(["two things", "a pair"]);
  expect(pickMeaning(["two"], "my")).toEqual(["two"]);
});

test("a word is remembered only after its long rests", () => {
  const state = (reviews: Reviews, today = "2026-12-30") =>
    wordState(saved("progress") as Progress, reviews, today, word);
  expect(state({})).toBe("new");
  studyWords([word]);
  expect(state(saved("reviews") as Reviews)).toBe("studied");
  expect(state({ [word.word]: { step: 4, due: "2027-01-20" } })).toBe("remembered");
  expect(state({ [word.word]: { step: 4, due: "2026-12-30" } })).toBe("due");
  expect(
    countRemembered(
      saved("progress") as Progress,
      { [word.word]: { step: 4, due: "2026-12-30" } },
      [word],
    ),
  ).toBe(1);
});
