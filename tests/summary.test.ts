import { expect, test } from "vitest";
import { isPassed, saveTest } from "../app/data/chapterTests";
import { findKanji } from "../app/data/kanjiList";
import { studyWords } from "../app/data/progress";
import { readSaved } from "../app/data/store";
import { changeSummary, forToday, markItem, studiedToday, type Summary } from "../app/data/summary";

const today = "2026-12-30";
const saved = (name: string) => readSaved(`kanji-sakura-${name}`);

test("the summary holds what was studied today and nothing else", () => {
  studyWords(findKanji("二")!.words);
  const days = saved("days") as Record<string, string[]>;
  const { words, kanji } = studiedToday({ ...days, "2026-12-29": ["new:一人"] }, today);
  expect(words.map(({ word }) => word)).toEqual(["二つ", "二階"]);
  expect(kanji.map((item) => item.kanji)).toEqual(["二"]);
});

test("only an item marked difficult starts its reviews again", () => {
  const reviews = {
    二つ: { step: 3, due: "2027-01-05" },
    二階: { step: 3, due: "2027-01-05" },
  };
  window.localStorage.setItem("kanji-sakura-reviews", JSON.stringify(reviews));
  changeSummary(today, { shown: ["reading:word:二つ"] });
  markItem(today, "word:二階", "good");
  expect(saved("reviews")).toEqual(reviews);
  markItem(today, "word:二つ", "hard");
  expect(saved("reviews")).toEqual({ ...reviews, 二つ: { step: 0, due: "2026-12-31", miss: 1 } });
  expect(Object.keys(saved("difficult"))).toEqual(["word:二つ"]);
  markItem(today, "word:二つ", "good");
  expect(saved("difficult")).toEqual({});
  expect(saved("progress")).toEqual({});
});

test("a new day clears the marks and keeps the choices", () => {
  changeSummary(today, { hideMeanings: true });
  markItem(today, "word:二つ", "good");
  const next = forToday(saved("summary") as Summary, "2026-12-31");
  expect(next).toMatchObject({ day: "2026-12-31", hideMeanings: true, marks: {}, shown: [] });
});

test("a chapter test keeps the best result", () => {
  saveTest("N5-1", { right: 16, total: 20, day: today });
  saveTest("N5-1", { right: 3, total: 20, day: "2026-12-31" });
  expect(saved("tests")["N5-1"]).toEqual({ right: 16, total: 20, day: today });
  expect([isPassed({ right: 16, total: 20 }), isPassed({ right: 15, total: 20 })]).toEqual([true, false]);
});
