import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { chapterTitles } from "../app/data/chapterTitles";
import { kanjiList } from "../app/data/kanjiList";
import { allLevelWords, wordLevels, wordsByLevel } from "../app/data/levelWords";

test("no kanji or word is lost or repeated", () => {
  expect(kanjiList).toHaveLength(1977);
  expect(allLevelWords).toHaveLength(3954);
  expect(new Set(allLevelWords.map(({ word }) => word)).size).toBe(3954);
});

test("every word is complete and contains its kanji", () => {
  const broken = allLevelWords.filter(
    (word) =>
      !word.reading ||
      !word.meanings.some((meaning) => /[a-z]/i.test(meaning)) ||
      !word.meanings.some((meaning) => /[\u1000-\u109f]/.test(meaning)) ||
      !word.word.includes(word.sourceKanji ?? "?"),
  );
  expect(broken).toEqual([]);
});

test("every kanji has strokes and every chapter has a title", () => {
  const missing = kanjiList.filter(
    ({ kanji }) => !existsSync(`public/strokes/${kanji.codePointAt(0)!.toString(16)}.json`),
  );
  expect(missing).toEqual([]);
  wordLevels.forEach((level) =>
    expect(new Set(wordsByLevel[level].map(({ chapter }) => chapter)).size).toBe(
      chapterTitles[level]?.length,
    ),
  );
});
