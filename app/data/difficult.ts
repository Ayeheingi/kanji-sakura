import { allLevelWords, type LevelWord } from "./levelWords";
import { quizModes, wordKey, type Progress } from "./progress";
import { createStore, isRecord } from "./store";

// What the learner said was difficult, as "word:海外" or "kanji:海", with the
// time. It stays until the learner remembers it.
export type Difficult = Record<string, number>;

const store = createStore<Difficult>("kanji-sakura-difficult", {}, (value) =>
  isRecord(value)
    ? Object.fromEntries(
        Object.entries(value).filter(
          (entry): entry is [string, number] => typeof entry[1] === "number",
        ),
      )
    : {},
);

export const useDifficult = store.use;

export function setDifficult(item: string, hard: boolean) {
  const next = { ...store.read() };
  if (hard === item in next) {
    return;
  }
  if (hard) {
    next[item] = Date.now();
  } else {
    delete next[item];
  }
  store.write(next);
}

// Marked by the learner, or the last answer in some kind of question was wrong.
export function isDifficult(difficult: Difficult, progress: Progress, word: LevelWord) {
  return (
    `word:${word.word}` in difficult ||
    `kanji:${word.sourceKanji}` in difficult ||
    quizModes.some((mode) => mode !== "kanji-meaning" && progress[wordKey(mode, word)] === false)
  );
}

export function difficultWords(difficult: Difficult, progress: Progress, words = allLevelWords) {
  return words.filter((word) => isDifficult(difficult, progress, word));
}
