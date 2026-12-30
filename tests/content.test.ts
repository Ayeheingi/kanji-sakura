import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { chapterTitles } from "../app/data/chapterTitles";
import { kanjiList } from "../app/data/kanjiList";
import { allLevelWords, wordLevels, wordsByLevel } from "../app/data/levelWords";

test("no kanji or word is lost or repeated", () => {
  expect(kanjiList).toHaveLength(2175);
  expect(allLevelWords).toHaveLength(4336);
  expect(new Set(allLevelWords.map(({ word }) => word)).size).toBe(4336);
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

test("readings are kana only, and every kanji has a meaning in both languages", () => {
  const kana = /^[\u3040-\u30ffー]+$/;
  expect(allLevelWords.filter(({ reading }) => !kana.test(reading)).map(({ word }) => word)).toEqual([]);
  const parts = (text: string) => text.split(/[、,\s]+/).filter(Boolean);
  const broken = kanjiList.filter(
    (item) =>
      !/[a-z]/i.test(item.meaning) ||
      !/[\u1000-\u109f]/.test(item.meaningMM) ||
      (!item.onyomi && !item.kunyomi) ||
      parts(item.onyomi).some((reading) => !/^[\u30a0-\u30ff]+$/.test(reading)) ||
      parts(item.kunyomi).some((reading) => !/^[\u3040-\u309fー.-]+$/.test(reading)) ||
      !item.words.length,
  );
  expect(broken.map(({ kanji }) => kanji)).toEqual([]);
  expect(new Set(kanjiList.map(({ kanji }) => kanji)).size).toBe(kanjiList.length);
});

test("okurigana of a word is also in its reading", () => {
  const broken = allLevelWords.filter(({ word, reading }) => {
    const end = word.match(/[\u3041-\u309f]+$/)?.[0] ?? "";
    return !reading.endsWith(end);
  });
  expect(broken.map(({ word }) => word)).toEqual([]);
});
