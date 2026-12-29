import { clearDays, recordToday } from "./days";
import { kanjiList, type KanjiEntry } from "./kanjiList";
import { wordsByLevel, type LevelWord, type WordLevel } from "./levelWords";
import { clearReviews, markReview, recordReview } from "./reviews";
import { createStore, isRecord } from "./store";

export type QuizMode =
  | "word-reading"
  | "word-meaning"
  | "kanji-choice"
  | "kanji-meaning";

// The latest result of each question: true = right, false = wrong.
export type Progress = Record<string, boolean>;

const store = createStore<Progress>("kanji-sakura-progress", {}, (value) =>
  isRecord(value) ? (value as Progress) : {},
);

export const useProgress = store.use;

export function saveResult(key: string, correct: boolean) {
  const next = { ...store.read(), [key]: correct };
  const item = key.slice(key.indexOf(":") + 1);

  if (key.startsWith("word-")) {
    if (correct) {
      delete next[`known:${item}`];
    }
    recordReview(item, correct);
  }

  store.write(next);
  if (correct) {
    recordToday(item);
  }
}

export function clearProgress() {
  store.write({});
  clearDays();
  clearReviews();
}

// Keys use the text itself, so they stay right when chapters are reordered.
export function wordKey(mode: QuizMode, word: LevelWord) {
  return `${mode}:${word.word}`;
}

export function kanjiKey(kanji: string) {
  return `kanji-meaning:${kanji}`;
}

export function questionKeys(level: WordLevel, mode: QuizMode) {
  return mode === "kanji-meaning"
    ? kanjiList
        .filter((item) => item.level === level)
        .map((item: KanjiEntry) => kanjiKey(item.kanji))
    : wordsByLevel[level].map((word) => wordKey(mode, word));
}

export function countMistakes(
  progress: Progress,
  level: WordLevel,
  mode: QuizMode,
) {
  return questionKeys(level, mode).filter((key) => progress[key] === false)
    .length;
}

// A word is learned after one right answer, or when the learner marks it.
// Taking the mark off also counts, until the next right answer.
export function isLearned(progress: Progress, word: LevelWord) {
  return (
    progress[`known:${word.word}`] ??
    Boolean(
      progress[wordKey("word-reading", word)] ||
        progress[wordKey("word-meaning", word)],
    )
  );
}

export function setLearned(word: LevelWord, learned: boolean) {
  saveResult(`known:${word.word}`, learned);
  markReview(word.word, learned);
}

export function countLearned(progress: Progress, words: LevelWord[]) {
  return words.filter((word) => isLearned(progress, word)).length;
}
