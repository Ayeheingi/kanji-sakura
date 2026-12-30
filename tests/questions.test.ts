import { expect, test } from "vitest";
import { allLevelWords, wordsByLevel } from "../app/data/levelWords";
import type { QuizMode } from "../app/data/progress";
import { getQuestion, mixedKeys } from "../app/data/questions";
import { sentences } from "../app/data/sentences";

const modes: QuizMode[] = ["reading-choice", "meaning-choice", "sentence-fill"];

test("every question to pick from has four different answers and one is right", () => {
  const broken: string[] = [];
  for (const word of allLevelWords) {
    for (const mode of modes) {
      if (mode === "sentence-fill" && !sentences[word.word]) {
        continue;
      }
      for (const language of ["my", "en"] as const) {
        const question = getQuestion(`${mode}:${word.word}`, language)!;
        const choices = question.choices!;
        if (
          new Set(choices).size !== 4 ||
          choices.filter((choice) => question.isCorrect(choice)).length !== 1
        ) {
          broken.push(`${mode}:${word.word}`);
        }
      }
    }
  }
  expect(broken).toEqual([]);
}, 60_000); // about 17,000 questions

test("a sentence with a gap does not show the word", () => {
  for (const word of Object.keys(sentences)) {
    const { text } = getQuestion(`sentence-fill:${word}`, "en")!;
    expect(text).toContain("＿");
    expect(text).not.toContain(word);
  }
});

test("a question keeps the same answers after a reload", () => {
  const key = "reading-choice:一人";
  expect(getQuestion(key, "en")!.choices).toEqual(getQuestion(key, "en")!.choices);
});

test("mixed questions ask each word once before any word again", () => {
  const words = wordsByLevel.N5.slice(0, 7);
  const keys = mixedKeys(words);
  const texts = keys.map((key) => key.slice(key.indexOf(":") + 1));
  expect(new Set(keys).size).toBe(28);
  expect(new Set(texts.slice(0, 7)).size).toBe(7);
  // No sentence yet: typed instead, and never an empty question.
  expect(mixedKeys(wordsByLevel.N1.slice(0, 9)).every((key) => getQuestion(key, "my"))).toBe(true);
});
