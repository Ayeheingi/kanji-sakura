import { expect, test } from "vitest";
import { findKanji } from "../app/data/kanjiList";
import { isKanjiStudied, kanjiOf, lessonStart } from "../app/data/lesson";
import { allLevelWords, wordsByLevel } from "../app/data/levelWords";
import { studyWords, type Progress } from "../app/data/progress";
import { sentenceLevels } from "../app/data/sentences";
import { sentences } from "./sentences";
import { readSaved } from "../app/data/store";

test("a lesson opens where it was left", () => {
  expect(lessonStart("N5", {}, {}, {}).kanji).toBe("一");
  expect(lessonStart("N5", {}, { N5: { kanji: "三", at: 1 } }, {}).kanji).toBe("三");
  expect(lessonStart("N5", { kanji: "五" }, { N5: { kanji: "三", at: 1 } }, {}).kanji).toBe("五");
  expect(lessonStart("N5", { chapter: 2 }, { N5: { kanji: "三", at: 1 } }, {})).toBe(kanjiOf("N5", 2)[0]);
  expect(lessonStart("N5", { chapter: 99 }, {}, {}).kanji).toBe("一");
});

test("without a saved place it opens the first kanji not studied yet", () => {
  studyWords(findKanji("一")!.words);
  const progress = readSaved("kanji-sakura-progress") as Progress;
  expect(isKanjiStudied(progress, findKanji("一")!)).toBe(true);
  expect(lessonStart("N5", {}, {}, progress).kanji).toBe("二");
});

test("every sentence belongs to a word and uses it", () => {
  const words = new Set(allLevelWords.map(({ word }) => word));
  for (const { word } of sentenceLevels.flatMap((level) => wordsByLevel[level])) {
    expect(sentences[word], word).toBeTruthy();
  }
  for (const [word, sentence] of Object.entries(sentences)) {
    expect(words.has(word), word).toBe(true);
    expect(sentence.ja).toContain(word);
    expect(sentence.reading).not.toMatch(/[\u4e00-\u9fff]/);
    expect(sentence.my).toMatch(/[\u1000-\u109f]/);
    expect(sentence.en).toBeTruthy();
  }
});
